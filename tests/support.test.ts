import { expect, test } from 'vitest';
import { catalog } from '../src/content/catalog.js';
import { scenarios } from '../src/content/index.js';
import { exportProgress, newProgress, parseProgress } from '../src/core/progress.js';
import { helpStage, isTaught, stepHelp, supportOf, withGap } from '../src/core/support.js';
import { buildSession } from '../src/core/today.js';
import type { HelpStage, SpeechOutcome, UserProgress } from '../src/core/types.js';
import { amend, practise } from '../src/web/game/progress.js';

const start = new Date(2027, 0, 4, 18).getTime();
const keys = ['onegaishimasu'];

/** One spoken answer, with whatever help is on screen for it. */
function say(progress: UserProgress, outcome: SpeechOutcome = 'natural', shown = false): UserProgress {
  const stage = helpStage(progress, keys);
  return practise(progress, { chunkIds: keys, mode: 'speak', outcome, spoken: true, practiceMs: 0, help: { keys, stage, shown } }, start);
}
const stages = (progress: UserProgress, ...answers: SpeechOutcome[]) => {
  const seen: HelpStage[] = [];
  for (const outcome of answers) seen.push(helpStage((progress = say(progress, outcome)), keys));
  return seen;
};

test('help fades a step for every two times it comes out, and comes back at once after a miss', () => {
  const fresh = newProgress(start);
  expect(supportOf(fresh)).toBe('full');
  expect(helpStage(fresh, keys)).toBe(0);
  expect(stages(fresh, 'natural', 'natural', 'natural', 'natural', 'natural', 'natural', 'missed')).toEqual([0, 1, 1, 2, 2, 3, 2]);
});

test('asking to be shown is no failure: it only brings the help and the review forward', () => {
  let progress = newProgress(start);
  for (let i = 0; i < 6; i++) progress = say(progress);
  const before = say(progress).mastery.onegaishimasu!.speak!;
  const peeked = say(say(progress), 'natural', true);
  expect(helpStage(peeked, keys)).toBe(2);
  const after = peeked.mastery.onegaishimasu!.speak!;
  expect(after).toMatchObject({ successes: before.successes + 1, streak: before.streak, ease: before.ease, intervalDays: 1 });
});

test('saying what is on screen is not yet saying it unaided', () => {
  const copied = say(newProgress(start));
  expect(copied.mastery.onegaishimasu?.speak).toBeUndefined();
  expect(copied.unprompted).toEqual({});
  expect(isTaught(copied, 'onegaishimasu')).toBe(true);
});

test('a miss before it has ever come out teaches nothing, so the answer stays on screen', () => {
  const progress = say(newProgress(start), 'missed');
  expect(isTaught(progress, 'onegaishimasu')).toBe(false);
  expect(helpStage(progress, keys)).toBe(0);
});

test('an older save is shown nothing until she asks, but still meets a new phrase with the answer', () => {
  const stats = { attempts: 4, successes: 4, streak: 4, intervalDays: 9, ease: 2.6, lastPractisedAt: start, dueAt: start };
  const old: UserProgress = { ...newProgress(start), mastery: { onegaishimasu: { speak: stats } } };
  delete old.settings.support;
  const loaded = parseProgress(exportProgress(old));
  expect(loaded.settings.support).toBeUndefined();
  expect(helpStage(loaded, keys)).toBe(3);
  expect(helpStage(loaded, ['de-onegaishimasu'])).toBe(0);
  // Turning help on starts a well-known phrase part of the way along, not at the beginning.
  expect(helpStage({ ...loaded, settings: { ...loaded.settings, support: 'full' } }, keys)).toBe(2);
});

test('“a little” starts from the meaning', () => {
  const progress = say(newProgress(start));
  expect(helpStage({ ...progress, settings: { ...progress.settings, support: 'some' } }, keys)).toBe(2);
});

test('what help each phrase has is saved, and nonsense there is refused', () => {
  const progress = say(say(newProgress(start)));
  expect(parseProgress(exportProgress(progress)).help).toEqual({ onegaishimasu: { stage: 1, good: 0 } });
  expect(() => parseProgress(JSON.stringify({ ...progress, help: { x: 'lots' } }))).toThrow();
});

test('“mine meant the same” takes the step back down too', () => {
  const once = say(say(newProgress(start)));
  const missed = say(once, 'missed');
  const fair = amend(missed, once, keys, 'speak', 0, start, { keys, stage: 1, shown: false });
  expect(fair.help?.onegaishimasu).toEqual(stepHelp(once, { keys, stage: 1, shown: false }, 'understood').help?.onegaishimasu);
});

test('the gap falls on the phrase being learnt, and never leaves nothing to go on', () => {
  expect(withGap('カードでお{願|ねが}いします。', ['〜でお{願|ねが}いします'])).toBe('カード＿＿。');
  expect(withGap('はい、お{願|ねが}いします。', ['お{願|ねが}いします'])).toBe('はい、＿＿。');
  const whole = withGap('お{願|ねが}いします。', ['お{願|ねが}いします']);
  expect(whole).toContain('＿＿');
  expect(whole.startsWith('お')).toBe(true);
  expect(withGap('いえいえ。')).toMatch(/^い.*＿＿/);
});

test('no step of a session asks for a phrase before a step that copies it', () => {
  for (const support of ['full', 'none'] as const) {
    const progress = newProgress(start);
    progress.settings.support = support;
    const session = buildSession({ progress, scenarios, catalog, now: start });
    const copied = new Set<string>();
    for (const step of session.steps) {
      if (step.kind !== 'drill' || step.drill.kind === 'catch') continue;
      if (step.drill.kind === 'shadow') for (const id of step.drill.chunkIds) copied.add(id);
      else expect(step.drill.chunkIds.filter((id) => !copied.has(id))).toEqual([]);
    }
  }
});
