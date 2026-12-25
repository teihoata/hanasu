import { expect, test } from 'vitest';
import { newProgress } from '../src/core/progress.js';
import { amend, hesitation, practise, showDate, spokenToday, streak } from '../src/web/game/progress.js';

test('an answer counts for its chunk and for the day', () => {
  const noon = new Date(2026, 11, 25, 12).getTime();
  const attempt = { chunkIds: ['onegaishimasu'], mode: 'speak' as const, outcome: 'natural' as const, spoken: true, practiceMs: 4000 };
  const progress = practise(newProgress(noon), attempt, noon);
  expect(spokenToday(progress, noon)).toBe(1);
  expect(streak(progress, noon)).toBe(1);
  expect(progress.mastery.onegaishimasu?.speak?.successes).toBe(1);
  expect(showDate('2026-12-25')).toBe('25/12/2026');
});

test('“mine meant the same” takes the miss back, and only that', () => {
  const noon = new Date(2026, 11, 25, 12).getTime();
  const attempt = { chunkIds: ['a'], mode: 'speak' as const, outcome: 'natural' as const, spoken: true, practiceMs: 4000 };
  const before = practise(newProgress(noon), attempt, noon);
  const missed = practise(before, { ...attempt, chunkIds: ['a', 'b'], outcome: 'missed' }, noon + 5 * 86_400_000);
  expect(missed.mastery.a?.speak?.streak).toBe(0);
  const fixed = amend(missed, before, ['a', 'b'], 'speak', 0, noon + 5 * 86_400_000);
  expect(fixed.mastery.a?.speak).toMatchObject({ attempts: 2, successes: 2, streak: 2 });
  expect(fixed.mastery.b?.speak).toMatchObject({ attempts: 1, successes: 1 });
  expect(fixed.days).toBe(missed.days);
});

test('time to speak runs from the end of the question', () => {
  expect(hesitation(1000, 2500, 400)).toBe(1900);
  expect(hesitation(0, 2500, 400)).toBeUndefined();
  expect(hesitation(1000, 2500, undefined)).toBeUndefined();
  expect(hesitation(1000, 61_000, 400)).toBeUndefined();
});
