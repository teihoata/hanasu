/** What the screens need from the engine's progress rules, in the shapes they use. */
import { dueReviews, localDate, recordAttempt, recordPractice, sceneMastery, streak as runs, type Attempt } from '../../core/progress.js';
import type { LocalDate, Scenario, UserProgress } from '../../core/types.js';

export { localDate, recordScene } from '../../core/progress.js';

/** 2026-12-25 as 25/12/2026. */
export const showDate = (date: LocalDate) => date.split('-').reverse().join('/');

/** One answer: its chunks' schedules, and the day's tally. */
export function practise(
  progress: UserProgress,
  attempt: Omit<Attempt, 'at'> & { spoken: boolean; practiceMs: number },
  at = Date.now(),
): UserProgress {
  const { spoken, practiceMs, ...rest } = attempt;
  return recordPractice(recordAttempt(progress, { ...rest, at }), { at, sentencesSpoken: spoken ? 1 : 0, practiceMs });
}

export const streak = (progress: UserProgress, now = Date.now()) => runs(progress, now).current;

export const spokenToday = (progress: UserProgress, now = Date.now()) =>
  progress.days.find((day) => day.date === localDate(now))?.sentencesSpoken ?? 0;

const chunkIds = (scene: Scenario) => scene.introduces.map((chunk) => chunk.id);

export const mastery = (progress: UserProgress, scene: Scenario) => sceneMastery(progress, chunkIds(scene));

export function isDue(progress: UserProgress, scene: Scenario, now = Date.now()): boolean {
  const ids = new Set(chunkIds(scene));
  return dueReviews(progress, now).some((due) => ids.has(due.chunkId));
}
