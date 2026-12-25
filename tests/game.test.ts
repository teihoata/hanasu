import { expect, test } from 'vitest';
import { newProgress } from '../src/core/progress.js';
import { practise, showDate, spokenToday, streak } from '../src/web/game/progress.js';

test('an answer counts for its chunk and for the day', () => {
  const noon = new Date(2026, 11, 25, 12).getTime();
  const attempt = { chunkIds: ['onegaishimasu'], mode: 'speak' as const, outcome: 'natural' as const, spoken: true, practiceMs: 4000 };
  const progress = practise(newProgress(noon), attempt, noon);
  expect(spokenToday(progress, noon)).toBe(1);
  expect(streak(progress, noon)).toBe(1);
  expect(progress.mastery.onegaishimasu?.speak?.successes).toBe(1);
  expect(showDate('2026-12-25')).toBe('25/12/2026');
});
