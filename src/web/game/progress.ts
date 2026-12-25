/** Progress rules: days, streaks, stamps and spaced repetition. Pure, so they are tested. */
import type { ChunkId, LocalDate, MasteryStats, PracticeMode, Scenario, ScenarioId, UserProgress } from '../../core/types.js';

export function newProgress(now = Date.now()): UserProgress {
  return {
    schemaVersion: 1,
    createdAt: now,
    settings: { furigana: 'always', romaji: false, speechRate: 1, quietMode: false, dailyGoalSentences: 10, partner: 'scripted', focus: 'polite' },
    scenarios: {},
    mastery: {},
    days: [],
  };
}

export function localDate(time = Date.now()): LocalDate {
  const d = new Date(time);
  const two = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`;
}

/** 2026-12-25 as 25/12/2026. */
export const showDate = (date: LocalDate) => date.split('-').reverse().join('/');

function dayBefore(date: LocalDate): LocalDate {
  const [y = 0, m = 1, d = 1] = date.split('-').map(Number);
  return localDate(new Date(y, m - 1, d - 1, 12).getTime());
}

/** Days in a row with practice, up to today. Today not yet practised doesn't break it. */
export function streak(progress: UserProgress, now = Date.now()): number {
  const practised = new Set(progress.days.map((day) => day.date));
  let date = localDate(now);
  if (!practised.has(date)) date = dayBefore(date);
  let count = 0;
  for (; practised.has(date); date = dayBefore(date)) count++;
  return count;
}

export const spokenToday = (progress: UserProgress, now = Date.now()) =>
  progress.days.find((day) => day.date === localDate(now))?.sentencesSpoken ?? 0;

export interface Attempt {
  chunkIds: ChunkId[];
  mode: PracticeMode;
  success: boolean;
  hinted?: boolean;
  /** The learner said it aloud. */
  spoken: boolean;
  practiceMs?: number;
}

const DAY = 86_400_000;

function schedule(previous: MasteryStats | undefined, success: boolean, hinted: boolean, now: number): MasteryStats {
  const stats = previous ?? { attempts: 0, successes: 0, streak: 0, intervalDays: 0, ease: 2.5, lastPractisedAt: now, dueAt: now };
  const clean = success && !hinted;
  const run = clean ? stats.streak + 1 : 0;
  const ease = Math.max(1.3, stats.ease + (clean ? 0.1 : success ? -0.05 : -0.2));
  const intervalDays = !success ? 0 : run <= 1 ? 1 : run === 2 ? 3 : Math.round(Math.max(1, stats.intervalDays) * ease);
  return {
    attempts: stats.attempts + 1,
    successes: stats.successes + (success ? 1 : 0),
    streak: run,
    intervalDays,
    ease,
    lastPractisedAt: now,
    dueAt: now + intervalDays * DAY,
  };
}

export function record(progress: UserProgress, attempt: Attempt, now = Date.now()): UserProgress {
  const mastery = { ...progress.mastery };
  for (const id of attempt.chunkIds) {
    mastery[id] = { ...mastery[id], [attempt.mode]: schedule(mastery[id]?.[attempt.mode], attempt.success, !!attempt.hinted, now) };
  }
  const date = localDate(now);
  const today = progress.days.find((day) => day.date === date) ?? { date, sentencesSpoken: 0, practiceMs: 0 };
  const updated = {
    date,
    sentencesSpoken: today.sentencesSpoken + (attempt.spoken ? 1 : 0),
    practiceMs: today.practiceMs + (attempt.practiceMs ?? 0),
  };
  return { ...progress, mastery, days: [...progress.days.filter((day) => day.date !== date), updated] };
}

export function finishScene(
  progress: UserProgress,
  id: ScenarioId,
  run: { twistId?: string; hinted: boolean },
  now = Date.now(),
): UserProgress {
  const before = progress.scenarios[id] ?? { plays: 0, stamps: 0, finishedTwistIds: [], lastPlayedAt: now };
  const earned = run.twistId ? (run.hinted ? 1 : 3) : run.hinted ? 1 : 2;
  return {
    ...progress,
    scenarios: {
      ...progress.scenarios,
      [id]: {
        plays: before.plays + 1,
        stamps: Math.max(before.stamps, earned) as 0 | 1 | 2 | 3,
        finishedTwistIds: run.twistId ? [...new Set([...before.finishedTwistIds, run.twistId])] : before.finishedTwistIds,
        lastPlayedAt: now,
      },
    },
  };
}

/** 0 to 1: how much of a scene's chunks can be heard, built and said. */
export function mastery(progress: UserProgress, scene: Scenario): number {
  const chunks = scene.introduces;
  if (chunks.length === 0) return 0;
  const modes: PracticeMode[] = ['listen', 'form', 'speak'];
  const total = chunks.reduce(
    (sum, chunk) => sum + modes.reduce((s, mode) => s + Math.min(1, (progress.mastery[chunk.id]?.[mode]?.successes ?? 0) / 2), 0),
    0,
  );
  return total / (chunks.length * modes.length);
}

/** True when any of the scene's chunks is due again. */
export const isDue = (progress: UserProgress, scene: Scenario, now = Date.now()) =>
  scene.introduces.some((chunk) => Object.values(progress.mastery[chunk.id] ?? {}).some((stats) => stats.dueAt <= now));
