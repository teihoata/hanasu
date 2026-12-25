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

export const DEFAULT_SETTINGS: UserSettings = {
  furigana: 'always',
  romaji: false,
  speechRate: 1,
  quietMode: false,
  dailyGoalSentences: 10,
  partner: 'scripted',
};

export function newProgress(now: Timestamp): UserProgress {
  return { schemaVersion: 1, createdAt: now, settings: { ...DEFAULT_SETTINGS }, scenarios: {}, mastery: {}, days: [] };
}

export interface Attempt {
  chunkIds: ChunkId[];
  mode: PracticeMode;
  outcome: SpeechEvaluation['outcome'];
  /** How many hints were open, or the partner had to help. */
  hintsUsed?: number;
  at: Timestamp;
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
  const unaided = right && !attempt.hintsUsed;
  let { ease, intervalDays, streak } = stats;

  if (unaided) {
    streak += 1;
    ease += attempt.outcome === 'natural' ? 0.05 : -0.1;
    // Practising again before it is due proves less, so it doesn't stretch the interval.
    const early = stats.attempts > 0 && intervalDays > 0 && attempt.at < stats.dueAt - DAY / 2;
    if (!early) intervalDays = streak === 1 || intervalDays === 0 ? 1 : streak === 2 ? 3 : intervalDays * ease;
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
  for (const id of new Set(attempt.chunkIds)) {
    mastery[id] = { ...mastery[id], [attempt.mode]: schedule(mastery[id]?.[attempt.mode], attempt) };
  }
  return { ...progress, mastery };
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
  practice: { at: Timestamp; sentencesSpoken?: number; practiceMs?: number },
): UserProgress {
  const date = localDate(practice.at);
  const days = [...progress.days];
  const index = days.findIndex((day) => day.date === date);
  const day = days[index] ?? { date, sentencesSpoken: 0, practiceMs: 0 };
  days[index === -1 ? days.length : index] = {
    date,
    sentencesSpoken: day.sentencesSpoken + (practice.sentencesSpoken ?? 0),
    practiceMs: day.practiceMs + (practice.practiceMs ?? 0),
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

/** Throws on anything that isn't a saved progress document, so a bad file never replaces a good one. */
export function parseProgress(text: string): UserProgress {
  const data: unknown = JSON.parse(text);
  const stats = ['attempts', 'successes', 'streak', 'intervalDays', 'ease', 'lastPractisedAt', 'dueAt'];
  const sound =
    isObject(data) &&
    data.schemaVersion === 1 &&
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
    Array.isArray(data.days) &&
    data.days.every((day) => isObject(day) && typeof day.date === 'string' && Number.isFinite(day.sentencesSpoken));
  if (!sound) throw new Error('That is not a Hanasu progress file');
  const progress = data as unknown as UserProgress;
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
        return parseProgress(text);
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
