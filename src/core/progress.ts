/**
 * Spaced repetition, stamps, streaks and saving. Every function takes a UserProgress and returns a
 * new one; nothing here reads the clock unless told the time.
 */
import type { ProgressStore } from './ports.js';
import {
  SCENARIO_IDS,
  type ChunkId,
  type LocalDate,
  type MasteryStats,
  type PracticeDay,
  type PracticeMode,
  type ScenarioId,
  type SpeechEvaluation,
  type Timestamp,
  type UserProgress,
  type UserSettings,
} from './types.js';

const DAY = 86_400_000;
const START_EASE = 2.5;
const MIN_EASE = 1.3;
const MAX_INTERVAL = 180;
export const MAX_HESITATION = 20_000;

export const DEFAULT_SETTINGS: UserSettings = {
  furigana: 'always',
  romaji: false,
  speechRate: 1,
  quietMode: false,
  dailyGoalSentences: 10,
  partner: 'scripted',
};

export function newProgress(now: Timestamp): UserProgress {
  // Anyone new is shown what to say first. Not a default in DEFAULT_SETTINGS: older saves are asked.
  return { schemaVersion: 2, createdAt: now, settings: { ...DEFAULT_SETTINGS, romaji: true, support: 'full' }, scenarios: {}, mastery: {}, days: [], unprompted: {} };
}

export interface Attempt {
  chunkIds: ChunkId[];
  mode: PracticeMode;
  outcome: SpeechEvaluation['outcome'];
  /** How many hints were open, or the partner had to help. */
  hintsUsed?: number;
  /** Some or all of the answer was on screen: no failure, and no proof either. It comes back soon. */
  assisted?: boolean;
  at: Timestamp;
}

/**
 * Whether a chunk's time has come. Days are the learner's own: practised last night and due in a day,
 * it is there this morning. A miss, due within the visit, goes by the clock.
 */
function isUp({ intervalDays, dueAt }: MasteryStats, now: Timestamp): boolean {
  return intervalDays > 0 ? localDate(dueAt) <= localDate(now) : dueAt <= now;
}

/** One answer's effect on one chunk's schedule. */
export function schedule(before: MasteryStats | undefined, attempt: Omit<Attempt, 'chunkIds' | 'mode'>): MasteryStats {
  const stats = before ?? {
    attempts: 0,
    successes: 0,
    streak: 0,
    intervalDays: 0,
    ease: START_EASE,
    lastPractisedAt: attempt.at,
    dueAt: attempt.at,
  };
  const right = attempt.outcome === 'natural' || attempt.outcome === 'understood';
  const unaided = right && !attempt.hintsUsed && !attempt.assisted;
  let { ease, intervalDays, streak } = stats;

  if (unaided) {
    streak += 1;
    ease += attempt.outcome === 'natural' ? 0.05 : -0.1;
    // Practising again before it is due proves less, so it doesn't stretch the interval.
    const early = stats.attempts > 0 && !isUp(stats, attempt.at);
    if (!early) intervalDays = streak === 1 || intervalDays === 0 ? 1 : streak === 2 ? 3 : intervalDays * ease;
  } else if (right && attempt.assisted) {
    intervalDays = 1;
  } else if (right || attempt.outcome === 'close') {
    // Got there with help or a slip: see it again soon.
    streak = 0;
    ease -= 0.15;
    intervalDays = 1;
  } else {
    streak = 0;
    ease -= 0.2;
    intervalDays = 0;
  }
  ease = Math.min(3, Math.max(MIN_EASE, Math.round(ease * 100) / 100));
  intervalDays = Math.min(MAX_INTERVAL, Math.round(intervalDays));

  return {
    attempts: stats.attempts + 1,
    successes: stats.successes + (right ? 1 : 0),
    streak,
    ease,
    intervalDays,
    lastPractisedAt: attempt.at,
    // A miss comes back in the same visit.
    dueAt: attempt.at + (intervalDays === 0 ? 10 * 60_000 : intervalDays * DAY),
  };
}

/** `unheard` changes nothing: the microphone's trouble is never the learner's. */
export function recordAttempt(progress: UserProgress, attempt: Attempt): UserProgress {
  if (attempt.outcome === 'unheard') return progress;
  const mastery = { ...progress.mastery };
  const unprompted = { ...progress.unprompted };
  const alone = attempt.mode === 'speak' && !attempt.hintsUsed && !attempt.assisted && (attempt.outcome === 'natural' || attempt.outcome === 'understood');
  for (const id of new Set(attempt.chunkIds)) {
    // What is brought back goes by the furthest skill, so a helped answer has to move that one.
    const further = attempt.assisted ? (['speak', 'form'] as const).find((mode) => mastery[id]?.[mode]) : undefined;
    const mode = further && attempt.mode !== 'speak' ? further : attempt.mode;
    mastery[id] = { ...mastery[id], [mode]: schedule(mastery[id]?.[mode], attempt) };
    if (alone) unprompted[id] ??= attempt.at;
  }
  return { ...progress, mastery, unprompted };
}

export interface Due {
  chunkId: ChunkId;
  mode: PracticeMode;
  dueAt: Timestamp;
}

/** What to bring back, most overdue first. */
export function dueReviews(progress: UserProgress, now: Timestamp): Due[] {
  return Object.entries(progress.mastery)
    .flatMap(([chunkId, modes]) =>
      Object.entries(modes).map(([mode, stats]) => ({ chunkId, mode: mode as PracticeMode, dueAt: stats.dueAt })),
    )
    .filter((due) => due.dueAt <= now)
    .sort((a, b) => a.dueAt - b.dueAt);
}

/**
 * Chunks to bring back, most overdue first, each once. Only the furthest skill reached counts: being
 * able to say it takes in having heard and built it, so those don't pile up behind it.
 */
export function dueChunks(progress: UserProgress, now: Timestamp): ChunkId[] {
  return Object.entries(progress.mastery)
    .flatMap(([id, { speak, form, listen }]) => {
      const furthest = speak ?? form ?? listen;
      return furthest && isUp(furthest, now) ? [{ id, dueAt: furthest.dueAt }] : [];
    })
    .sort((a, b) => a.dueAt - b.dueAt)
    .map(({ id }) => id);
}

/** 0 to 1 for one skill with one chunk. Three weeks apart is mastered. */
export function skillMastery(progress: UserProgress, chunkId: ChunkId, mode: PracticeMode): number {
  return Math.min(1, Math.log1p(progress.mastery[chunkId]?.[mode]?.intervalDays ?? 0) / Math.log1p(21));
}

/** 0 to 1 for a ring: hearing, building and saying each count a third. */
export function chunkMastery(progress: UserProgress, chunkId: ChunkId): number {
  return (['listen', 'form', 'speak'] as const).reduce((sum, mode) => sum + skillMastery(progress, chunkId, mode), 0) / 3;
}

export function sceneMastery(progress: UserProgress, chunkIds: ChunkId[]): number {
  return chunkIds.length ? chunkIds.reduce((sum, id) => sum + chunkMastery(progress, id), 0) / chunkIds.length : 0;
}

export function localDate(at: Timestamp): LocalDate {
  const date = new Date(at);
  const two = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${two(date.getMonth() + 1)}-${two(date.getDate())}`;
}

export function recordPractice(
  progress: UserProgress,
  practice: { at: Timestamp; sentencesSpoken?: number; practiceMs?: number; hesitationMs?: number; session?: boolean },
): UserProgress {
  const date = localDate(practice.at);
  const days = [...progress.days];
  const index = days.findIndex((day) => day.date === date);
  const day = days[index] ?? { date, sentencesSpoken: 0, practiceMs: 0 };
  // Longer than this and she was doing something else, not looking for words.
  const timed = practice.hesitationMs !== undefined && practice.hesitationMs <= MAX_HESITATION;
  days[index === -1 ? days.length : index] = {
    ...day,
    sentencesSpoken: day.sentencesSpoken + (practice.sentencesSpoken ?? 0),
    practiceMs: day.practiceMs + (practice.practiceMs ?? 0),
    ...(timed ? { hesitationMs: (day.hesitationMs ?? 0) + (practice.hesitationMs ?? 0), hesitations: (day.hesitations ?? 0) + 1 } : {}),
    ...(practice.session ? { sessions: (day.sessions ?? 0) + 1 } : {}),
  };
  days.sort((a, b) => a.date.localeCompare(b.date));
  return { ...progress, days };
}

const dayNumber = (date: LocalDate) => Date.parse(`${date}T00:00:00Z`) / DAY;

export interface Streak {
  /** Days practised in the run that is still going. Rest days don't add to it. */
  current: number;
  longest: number;
  practisedToday: boolean;
}

/** A single day off keeps the run going; two in a row start a new one. Nothing else is lost. */
export function streak(progress: UserProgress, now: Timestamp): Streak {
  const today = dayNumber(localDate(now));
  let run = 0;
  let longest = 0;
  let previous: number | null = null;
  for (const day of progress.days) {
    const number = dayNumber(day.date);
    run = previous !== null && number - previous <= 2 ? run + 1 : 1;
    longest = Math.max(longest, run);
    previous = number;
  }
  const alive = previous !== null && today - previous <= 2;
  return { current: alive ? run : 0, longest, practisedToday: previous === today };
}

export function sentencesSpoken(progress: UserProgress): number {
  return progress.days.reduce((sum, day) => sum + day.sentencesSpoken, 0);
}

export interface Stretch {
  /** Average milliseconds before starting to speak. Null when nothing was timed. */
  hesitationMs: number | null;
  /** Sentences said on a day practised. */
  perDay: number;
  /** Chunks said with no help. */
  phrases: number;
}

export interface Growth {
  first: Stretch;
  now: Stretch;
  /** The day the first week is over and the two can be compared. */
  comparableFrom: LocalDate;
  comparable: boolean;
}

function stretch(days: PracticeDay[], phrases: number): Stretch {
  const timed = days.reduce((sum, day) => sum + (day.hesitations ?? 0), 0);
  const waited = days.reduce((sum, day) => sum + (day.hesitationMs ?? 0), 0);
  const said = days.reduce((sum, day) => sum + day.sentencesSpoken, 0);
  return { hesitationMs: timed ? waited / timed : null, perDay: days.length ? Math.round(said / days.length) : 0, phrases };
}

/**
 * Her first week beside the last seven days. Time to speak was not kept before version 2, so for
 * older progress that one number starts from the first week it was measured.
 */
export function growth(progress: UserProgress, now: Timestamp): Growth {
  const today = dayNumber(localDate(now));
  const start = progress.days[0] ? dayNumber(progress.days[0].date) : today;
  const timedFrom = progress.days.find((day) => day.hesitations);
  const from = timedFrom ? dayNumber(timedFrom.date) : start;
  const within = (first: number) => progress.days.filter((day) => dayNumber(day.date) >= first && dayNumber(day.date) < first + 7);
  const early = Object.values(progress.unprompted).filter((at) => dayNumber(localDate(at)) < start + 7).length;
  // What has slipped since is not claimed: the last try has to have come out unaided.
  const can = Object.keys(progress.unprompted).filter((id) => (progress.mastery[id]?.speak?.streak ?? 0) > 0).length;
  return {
    first: { ...stretch(within(start), early), hesitationMs: stretch(within(from), 0).hesitationMs },
    now: stretch(within(today - 6), can),
    comparableFrom: new Date((from + 7) * DAY).toISOString().slice(0, 10),
    comparable: today >= from + 7,
  };
}

export function recordScene(
  progress: UserProgress,
  play: { id: ScenarioId; at: Timestamp; hintsUsed: number; twistId?: string },
): UserProgress {
  const before = progress.scenarios[play.id] ?? { plays: 0, stamps: 0 as const, finishedTwistIds: [], lastPlayedAt: play.at };
  const clean = play.hintsUsed === 0;
  const earned = play.twistId ? (clean ? 3 : 1) : clean ? 2 : 1;
  const finishedTwistIds = play.twistId ? [...new Set([...before.finishedTwistIds, play.twistId])] : before.finishedTwistIds;
  return {
    ...progress,
    scenarios: {
      ...progress.scenarios,
      [play.id]: {
        plays: before.plays + 1,
        stamps: Math.max(before.stamps, earned) as 0 | 1 | 2 | 3,
        finishedTwistIds,
        lastPlayedAt: play.at,
      },
    },
  };
}

// ---------------------------------------------------------------------------------------------
// Saving

export function exportProgress(progress: UserProgress): string {
  return JSON.stringify(progress);
}

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

/**
 * Version 1 kept no first dates. A chunk said once was first said then; for the rest the date is
 * unknown, so they count from the start, which can only make the growth since look smaller.
 */
function fromVersion1(old: Omit<UserProgress, 'schemaVersion' | 'unprompted'>): UserProgress {
  const unprompted: UserProgress['unprompted'] = {};
  for (const [id, { speak }] of Object.entries(old.mastery)) {
    if (speak?.successes) unprompted[id] = speak.attempts === 1 ? speak.lastPractisedAt : old.createdAt;
  }
  return { ...old, schemaVersion: 2, unprompted };
}

/** Throws on anything that isn't a saved progress document, so a bad file never replaces a good one. */
export function parseProgress(text: string): UserProgress {
  const data: unknown = JSON.parse(text);
  const stats = ['attempts', 'successes', 'streak', 'intervalDays', 'ease', 'lastPractisedAt', 'dueAt'];
  const sound =
    isObject(data) &&
    (data.schemaVersion === 1 || (data.schemaVersion === 2 && isObject(data.unprompted))) &&
    typeof data.createdAt === 'number' &&
    isObject(data.settings) &&
    isObject(data.scenarios) &&
    Object.entries(data.scenarios).every(
      ([id, scene]) => (SCENARIO_IDS as readonly string[]).includes(id) && isObject(scene) && Array.isArray(scene.finishedTwistIds),
    ) &&
    isObject(data.mastery) &&
    Object.values(data.mastery).every(
      (modes) => isObject(modes) && Object.values(modes).every((s) => isObject(s) && stats.every((k) => Number.isFinite(s[k]))),
    ) &&
    (data.help === undefined ||
      (isObject(data.help) && Object.values(data.help).every((h) => isObject(h) && Number.isFinite(h.stage) && Number.isFinite(h.good)))) &&
    Array.isArray(data.days) &&
    data.days.every((day) => isObject(day) && typeof day.date === 'string' && Number.isFinite(day.sentencesSpoken));
  if (!sound) throw new Error('That is not a Hanasu progress file');
  // Recordings can come with a saved copy. They have a place of their own (see diary.ts).
  delete data.recordings;
  const progress = data.schemaVersion === 1 ? fromVersion1(data as unknown as UserProgress) : (data as unknown as UserProgress);
  return { ...progress, settings: { ...DEFAULT_SETTINGS, ...progress.settings } };
}

/** The part of localStorage that is used. An async store (Capacitor Preferences) fits as well. */
export interface KeyValue {
  getItem(key: string): string | null | Promise<string | null>;
  setItem(key: string, value: string): void | Promise<void>;
}

export const PROGRESS_KEY = 'hanasu.progress';

export function createProgressStore(storage: KeyValue): ProgressStore {
  return {
    async load() {
      const text = await storage.getItem(PROGRESS_KEY);
      if (text === null) return null;
      try {
        const progress = parseProgress(text);
        // Before the first save in a new shape, the old one is put by.
        if ((JSON.parse(text) as { schemaVersion: number }).schemaVersion === 1) await storage.setItem(`${PROGRESS_KEY}.v1`, text);
        return progress;
      } catch {
        // Keep what can't be read, so starting afresh doesn't destroy it.
        await storage.setItem(`${PROGRESS_KEY}.unreadable`, text);
        return null;
      }
    },
    save: async (progress) => {
      await storage.setItem(PROGRESS_KEY, exportProgress(progress));
    },
  };
}
