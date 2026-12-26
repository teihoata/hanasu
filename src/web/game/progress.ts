/** What the screens need from the engine's progress rules, in the shapes they use. */
import { dueChunks, localDate, MAX_HESITATION, recordAttempt, recordPractice, sceneMastery, streak as runs, type Attempt } from '../../core/progress.js';
import { stepHelp, type Helped } from '../../core/support.js';
import type { ChunkId, LocalDate, Scenario, UserProgress } from '../../core/types.js';

export { localDate, recordScene } from '../../core/progress.js';

/** 2026-12-25 as 25/12/2026. */
export const showDate = (date: LocalDate) => date.split('-').reverse().join('/');

/** With help on screen it was heard and copied, or filled in: not yet said from nothing. */
function withHelp(attempt: Omit<Attempt, 'at'>, help?: Helped): Omit<Attempt, 'at'> {
  const stage = !help || !help.keys.length ? 3 : help.shown ? 0 : help.stage;
  return stage === 3 ? attempt : { ...attempt, mode: stage === 0 ? 'listen' : 'form', assisted: true };
}

/** One answer: its chunks' schedules, the help they get next time, and the day's tally. */
export function practise(
  progress: UserProgress,
  attempt: Omit<Attempt, 'at'> & { spoken: boolean; practiceMs: number; hesitationMs?: number; help?: Helped },
  at = Date.now(),
): UserProgress {
  const { spoken, practiceMs, hesitationMs, help, ...rest } = attempt;
  const helped = help ? stepHelp(progress, help, rest.outcome) : progress;
  return recordPractice(recordAttempt(helped, { ...withHelp(rest, help), at }), { at, sentencesSpoken: spoken ? 1 : 0, practiceMs, hesitationMs });
}

/**
 * She says her answer meant the same, and no list of answers is complete. The miss is taken back, and
 * it counts as getting through: not as word perfect, since nobody checked.
 */
export function amend(progress: UserProgress, before: UserProgress, chunkIds: ChunkId[], mode: Attempt['mode'], hintsUsed = 0, at = Date.now(), help?: Helped): UserProgress {
  const untouched = Object.entries(progress.mastery).filter(([id]) => !chunkIds.includes(id));
  const restored = Object.entries(before.mastery).filter(([id]) => chunkIds.includes(id));
  const mastery = Object.fromEntries([...untouched, ...restored]);
  const fair = help ? { ...progress, mastery, help: stepHelp(before, help, 'understood').help } : { ...progress, mastery };
  return recordAttempt(fair, { ...withHelp({ chunkIds, mode, hintsUsed, outcome: 'understood' }, help), at });
}

/**
 * How long before the first word, from the end of the question to her voice. Nothing when the phone
 * can't tell, or when it was so long that she was plainly doing something else.
 */
export function hesitation(since: number, startedAt: number | undefined, firstSoundMs: number | undefined): number | undefined {
  if (!since || startedAt === undefined || firstSoundMs === undefined) return undefined;
  const waited = Math.max(0, startedAt - since) + firstSoundMs;
  return waited <= MAX_HESITATION ? waited : undefined;
}

export const streak = (progress: UserProgress, now = Date.now()) => runs(progress, now).current;

export const spokenToday = (progress: UserProgress, now = Date.now()) =>
  progress.days.find((day) => day.date === localDate(now))?.sentencesSpoken ?? 0;

const chunkIds = (scene: Scenario) => scene.introduces.map((chunk) => chunk.id);

export const mastery = (progress: UserProgress, scene: Scenario) => sceneMastery(progress, chunkIds(scene));

export function isDue(progress: UserProgress, scene: Scenario, now = Date.now()): boolean {
  const ids = new Set(chunkIds(scene));
  return dueChunks(progress, now).some((id) => ids.has(id));
}
