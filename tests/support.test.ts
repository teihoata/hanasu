import { expect, test } from 'vitest';
import { catalog } from '../src/content/catalog.js';
import { scenarios } from '../src/content/index.js';
import { exportProgress, newProgress, parseProgress } from '../src/core/progress.js';
import { helpStage, isTaught, paceOf, pastBasics, stepHelp, supportOf, toBasics, withGap } from '../src/core/support.js';
import { buildSession, nextTalk } from '../src/core/today.js';
import type { HelpStage, SpeechOutcome, UserProgress, UserSettings } from '../src/core/types.js';
import { amend, practise } from '../src/web/game/progress.js';
import { planToday } from '../src/web/game/today.js';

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
  const before = say(progress).mastery.onegaishimasu?.speak;
  if (!before) throw new Error('Never said');
  const peeked = say(say(progress), 'natural', true);
  expect(helpStage(peeked, keys)).toBe(2);
  const after = peeked.mastery.onegaishimasu?.speak;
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

/** Someone who started at level 1 and has practised for a few days, saved before there was a choice. */
function practised(): UserProgress {
  const stats = { attempts: 4, successes: 4, streak: 3, intervalDays: 3, ease: 2.6, lastPractisedAt: start - 3 * 86_400_000, dueAt: start - 1 };
  const old: UserProgress = {
    ...newProgress(start - 5 * 86_400_000),
    placement: { at: start - 5 * 86_400_000, level: 1 },
    scenarios: { konbini: { plays: 2, stamps: 2, finishedTwistIds: ['no-bento'], lastPlayedAt: start - 3 * 86_400_000 }, cafe: { plays: 1, stamps: 1, finishedTwistIds: [], lastPlayedAt: start - 2 * 86_400_000 } },
    mastery: { onegaishimasu: { speak: stats }, 'daijoubu-desu': { speak: stats } },
    days: [2, 3, 4].map((n) => ({ date: `2027-01-0${5 - n + 1}`, sentencesSpoken: 10, practiceMs: 400_000, sessions: 1 })).reverse(),
  };
  delete old.settings.support;
  return old;
}

test('“still learning the basics” puts First steps first, with everything shown and nothing lost', () => {
  const before = practised();
  const after = toBasics(before, start);
  expect(after.placement).toMatchObject({ level: 0, before: 1 });
  expect(after.settings).toMatchObject({ support: 'full', romaji: true });
  expect([after.scenarios, after.mastery, after.days]).toEqual([before.scenarios, before.mastery, before.days]);
  expect(helpStage(after, keys)).toBe(0);
  expect(nextTalk(after, scenarios, catalog, start)).toEqual({ sceneId: 'first-hello', why: 'new' });
  const session = planToday(after, start);
  expect(session.steps[0]).toMatchObject({ kind: 'drill', sceneId: 'first-hello', why: 'new' });
  expect(session.steps.at(-1)).toMatchObject({ kind: 'talk', sceneId: 'first-hello' });
  expect(parseProgress(exportProgress(after))).toEqual(after);
  expect(pastBasics(after, start).placement?.level).toBe(1);
});

test('the next step of the basics is there the same day', () => {
  const met = { plays: 1, stamps: 1 as const, finishedTwistIds: [], lastPlayedAt: start };
  const after = toBasics(practised(), start);
  const progress: UserProgress = { ...after, scenarios: { ...after.scenarios, 'first-hello': met }, days: [...after.days, { date: '2027-01-05', sentencesSpoken: 8, practiceMs: 400_000, sessions: 1 }] };
  expect(planToday(progress, start).steps.at(-1)).toMatchObject({ kind: 'talk', sceneId: 'first-thanks' });
});

const paced = (pace: UserSettings['pace']): UserProgress => {
  const fresh = newProgress(start);
  return { ...fresh, settings: { ...fresh.settings, pace } };
};
const eight: SpeechOutcome[] = Array.from({ length: 8 }, () => 'natural');

test.each([
  ['gentle', [0, 0, 1, 1, 1, 2, 2, 2]],
  ['steady', [0, 1, 1, 2, 2, 3, 3, 3]],
  ['quick', [1, 2, 3, 3, 3, 3, 3, 3]],
  [undefined, [0, 1, 1, 2, 2, 3, 3, 3]],
] as const)('at the %s pace help fades after its own number of good goes', (pace, expected) => {
  expect(stages(paced(pace), ...eight)).toEqual(expected);
});

test('a miss brings help back a step at any pace', () => {
  for (const pace of ['gentle', 'steady', 'quick'] as const) {
    let progress = paced(pace);
    for (let i = 0; i < 6; i++) progress = say(progress);
    const before = helpStage(progress, keys);
    expect(helpStage(say(progress, 'missed'), keys)).toBe(before - 1);
  }
});

test('changing the pace part of the way through counts the good goes already made', () => {
  const two = say(say(say(paced('gentle'))));
  expect(two.help?.onegaishimasu).toEqual({ stage: 1, good: 0 });
  const nearly = say(say(two));
  expect(nearly.help?.onegaishimasu).toEqual({ stage: 1, good: 2 });
  const quicker = { ...nearly, settings: { ...nearly.settings, pace: 'quick' as const } };
  expect(helpStage(say(quicker), keys)).toBe(2);
});

test('the pace is saved, and going back to the basics keeps it', () => {
  for (const pace of ['gentle', 'steady', 'quick'] as const) {
    const loaded = parseProgress(exportProgress(paced(pace)));
    expect(loaded.settings.pace).toBe(pace);
    expect(toBasics(loaded, start).settings.pace).toBe(pace);
  }
});

test('an old save has no pace, and nonsense there is the usual one', () => {
  const old = parseProgress(exportProgress(newProgress(start)));
  expect('pace' in old.settings).toBe(false);
  expect(paceOf(old)).toBe('steady');
  for (const pace of ['warp', 'toString', 3, null, {}]) {
    const loaded = parseProgress(JSON.stringify({ ...old, settings: { ...old.settings, pace } }));
    expect(paceOf(loaded)).toBe('steady');
    expect(stages(loaded, ...eight)).toEqual([0, 1, 1, 2, 2, 3, 3, 3]);
  }
});
