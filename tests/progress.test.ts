/* eslint-disable @typescript-eslint/no-non-null-assertion -- every index and lookup here is in range by construction */
import { expect, test } from 'vitest';
import {
  chunkMastery,
  createProgressStore,
  dueChunks,
  dueReviews,
  exportProgress,
  growth,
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

/** As version 1 of the app saved it. */
const version1 = {
  schemaVersion: 1,
  createdAt: at - 10 * DAY,
  settings: { furigana: 'never', romaji: true, speechRate: 0.75, quietMode: false, dailyGoalSentences: 20, partner: 'scripted' },
  scenarios: { konbini: { plays: 4, stamps: 3, finishedTwistIds: ['no-bento'], lastPlayedAt: at - DAY } },
  mastery: {
    onegaishimasu: { speak: { attempts: 5, successes: 4, streak: 2, intervalDays: 3, ease: 2.6, lastPractisedAt: at - DAY, dueAt: at + 2 * DAY } },
    'daijoubu-desu': { speak: { attempts: 1, successes: 1, streak: 1, intervalDays: 1, ease: 2.55, lastPractisedAt: at - DAY, dueAt: at } },
    'de-onegaishimasu': { form: { attempts: 2, successes: 2, streak: 2, intervalDays: 3, ease: 2.6, lastPractisedAt: at - DAY, dueAt: at + DAY } },
  },
  days: [
    { date: '2026-12-15', sentencesSpoken: 12, practiceMs: 200_000 },
    { date: '2026-12-24', sentencesSpoken: 7, practiceMs: 90_000 },
  ],
};

test('progress from version 1 is kept, all of it', async () => {
  const old = JSON.stringify(version1);
  const progress = parseProgress(old);
  expect(progress).toMatchObject({ ...version1, schemaVersion: 2 });
  // Said once: that was the first time. Said more often: some time since the start. Never said: nothing.
  expect(progress.unprompted).toEqual({ onegaishimasu: version1.createdAt, 'daijoubu-desu': at - DAY });
  expect(parseProgress(exportProgress(progress))).toEqual(progress);
  // And the old copy is put by before anything is written over it.
  const data = new Map([[PROGRESS_KEY, old]]);
  const store = createProgressStore({ getItem: (k) => data.get(k) ?? null, setItem: (k, v) => void data.set(k, v) });
  await store.save((await store.load())!);
  expect(data.get(`${PROGRESS_KEY}.v1`)).toBe(old);
  expect(JSON.parse(data.get(PROGRESS_KEY)!)).toMatchObject({ schemaVersion: 2 });
});

test('growth sets the first week beside the last seven days', () => {
  let progress = newProgress(at);
  progress = recordAttempt(progress, { ...right, at });
  progress = recordPractice(progress, { at, sentencesSpoken: 6, hesitationMs: 5000 });
  expect(growth(progress, at)).toMatchObject({ comparable: false, comparableFrom: '2027-01-01', now: { hesitationMs: 5000, phrases: 1 } });
  const later = at + 20 * DAY;
  progress = recordAttempt(progress, { ...right, chunkIds: ['d', 'e'], at: later });
  progress = recordPractice(progress, { at: later, sentencesSpoken: 20, hesitationMs: 2000 });
  // Away from the phone, not looking for words.
  progress = recordPractice(progress, { at: later, sentencesSpoken: 2, hesitationMs: 90_000 });
  expect(growth(progress, later)).toMatchObject({
    comparable: true,
    first: { hesitationMs: 5000, perDay: 6, phrases: 1 },
    now: { hesitationMs: 2000, perDay: 22, phrases: 3 },
  });
  // What has slipped since is not claimed.
  progress = recordAttempt(progress, { ...right, chunkIds: ['c'], outcome: 'missed', at: later });
  expect(growth(progress, later).now.phrases).toBe(2);
});

test('practised in the evening, it is due the next morning', () => {
  const evening = new Date(2026, 11, 25, 21).getTime();
  const morning = new Date(2026, 11, 26, 7).getTime();
  const progress = recordAttempt(newProgress(evening), { ...right, at: evening });
  expect(dueChunks(progress, evening + 3_600_000)).toEqual([]);
  expect(dueChunks(progress, morning)).toEqual(['c']);
  expect(recordAttempt(progress, { ...right, at: morning }).mastery.c!.speak!.intervalDays).toBe(3);
});

test('progress from before the recorded voices still loads, with background sound off', () => {
  const { settings, ...rest } = newProgress(at);
  expect(settings.background).toBeUndefined();
  const old = { ...rest, settings: { ...settings, name: 'サラ' } };
  expect(parseProgress(JSON.stringify(old))).toEqual(old);
  const now = { ...old, settings: { ...old.settings, background: true } };
  expect(parseProgress(exportProgress(now)).settings.background).toBe(true);
});
