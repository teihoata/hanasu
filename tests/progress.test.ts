/* eslint-disable @typescript-eslint/no-non-null-assertion -- every index and lookup here is in range by construction */
import { expect, test } from 'vitest';
import {
  chunkMastery,
  createProgressStore,
  dueReviews,
  exportProgress,
  newProgress,
  parseProgress,
  PROGRESS_KEY,
  recordAttempt,
  recordPractice,
  recordScene,
  sentencesSpoken,
  streak,
} from '../src/core/progress.js';

const DAY = 86_400_000;
const at = new Date(2026, 11, 25, 12).getTime();
const right = { chunkIds: ['c'], mode: 'speak' as const, outcome: 'natural' as const };

test('right answers spread out, a miss comes back the same visit', () => {
  let progress = newProgress(at);
  let now = at;
  const intervals = [];
  for (let i = 0; i < 4; i++) {
    progress = recordAttempt(progress, { ...right, at: now });
    const stats = progress.mastery.c!.speak!;
    intervals.push(stats.intervalDays);
    now = stats.dueAt;
  }
  expect(intervals).toEqual([1, 3, 8, 22]);
  progress = recordAttempt(progress, { ...right, outcome: 'missed', at: now });
  expect(progress.mastery.c!.speak).toMatchObject({ streak: 0, intervalDays: 0, dueAt: now + 600_000 });
});

test('cramming, hints, slips and silence do not count as knowing it', () => {
  const first = recordAttempt(newProgress(at), { ...right, at });
  expect(recordAttempt(first, { ...right, at: at + 60_000 }).mastery.c!.speak!.intervalDays).toBe(1);
  expect(recordAttempt(first, { ...right, at, hintsUsed: 2 }).mastery.c!.speak!.streak).toBe(0);
  expect(recordAttempt(first, { ...right, at, outcome: 'close' }).mastery.c!.speak!.intervalDays).toBe(1);
  expect(recordAttempt(first, { ...right, at, outcome: 'unheard' })).toBe(first);
});

test('the three skills are apart, and listening is not speaking', () => {
  const progress = recordAttempt(newProgress(at), { ...right, mode: 'listen', at });
  expect(progress.mastery.c!.speak).toBeUndefined();
  expect(chunkMastery(progress, 'c')).toBeGreaterThan(0);
  expect(chunkMastery(progress, 'c')).toBeLessThan(0.34);
  expect(dueReviews(progress, at)).toEqual([]);
  expect(dueReviews(progress, at + DAY)).toMatchObject([{ chunkId: 'c', mode: 'listen' }]);
});

test('a streak survives one day off, not two', () => {
  let progress = newProgress(at);
  for (const offset of [-4, -2, -1, 0]) progress = recordPractice(progress, { at: at + offset * DAY, sentencesSpoken: 2 });
  expect(streak(progress, at)).toEqual({ current: 4, longest: 4, practisedToday: true });
  expect(streak(progress, at + 2 * DAY).current).toBe(4);
  expect(streak(progress, at + 3 * DAY)).toEqual({ current: 0, longest: 4, practisedToday: false });
  expect(sentencesSpoken(progress)).toBe(8);
});

test('stamps only go up', () => {
  const play = (p: ReturnType<typeof newProgress>, hintsUsed: number, twistId?: string) =>
    recordScene(p, { id: 'konbini', at, hintsUsed, twistId });
  let progress = play(newProgress(at), 1);
  expect(progress.scenarios.konbini?.stamps).toBe(1);
  progress = play(progress, 0, 'no-bento');
  progress = play(progress, 3);
  expect(progress.scenarios.konbini).toMatchObject({ stamps: 3, plays: 3, finishedTwistIds: ['no-bento'] });
});

test('progress is saved, read back, and a bad file is kept aside', async () => {
  const data = new Map<string, string>();
  const store = createProgressStore({ getItem: (k) => data.get(k) ?? null, setItem: (k, v) => void data.set(k, v) });
  await expect(store.load()).resolves.toBeNull();
  const progress = recordAttempt(newProgress(at), { ...right, at });
  await store.save(progress);
  await expect(store.load()).resolves.toEqual(progress);
  expect(parseProgress(exportProgress(progress))).toEqual(progress);
  expect(() => parseProgress('{"schemaVersion":2}')).toThrow('not a Hanasu');
  data.set(PROGRESS_KEY, 'junk');
  await expect(store.load()).resolves.toBeNull();
  expect(data.get(`${PROGRESS_KEY}.unreadable`)).toBe('junk');
});
