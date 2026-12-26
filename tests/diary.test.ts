import { expect, test } from 'vitest';
import { copyParts, diaryMoment, exportWithDiary, MAX_PHRASES, phrases, showSpace, spaceUsed, surplus, takesIn, type Take } from '../src/core/diary.js';
import { exportProgress, newProgress, parseProgress } from '../src/core/progress.js';

const DAY = 86_400_000;
const start = new Date(2026, 11, 25, 9, 0).getTime();
const line = (jp: string) => ({ jp, en: jp });
const take = (jp: string, day: number): Take => ({ id: `${jp.length}-${day}`, line: line(jp), at: start + day * DAY, mime: 'audio/webm;codecs=opus', audio: 'AAAA' });

test('each phrase keeps its first recording and its newest', () => {
  const takes = [take('あ', 14), take('あ', 0), take('あ', 7), take('いい', 1)];
  expect(phrases(takes).map(({ first, latest }) => [first.at, latest?.at])).toEqual([
    [start, start + 14 * DAY],
    [start + DAY, undefined],
  ]);
  expect(surplus(takes)).toEqual(['1-7']);
});

test('a new phrase is the longest just said, and only one a day', () => {
  const said = [line('はい'), line('お願いします'), line('はい')];
  expect(diaryMoment([], said, start)).toEqual({ line: line('お願いします') });
  expect(diaryMoment([take('はい', 0)], said, start + 3_600_000)).toBeNull();
  expect(diaryMoment([take('お願いします', 0)], said, start + DAY)?.line.jp).toBe('はい');
  expect(diaryMoment([], [], start)).toBeNull();
});

test('a phrase comes back after a week, the longest unsaid first, in the same words', () => {
  const takes = [take('あ', 0), take('いい', 1), take('あ', 7)];
  expect(diaryMoment(takes, [], start + 7.5 * DAY)).toBeNull();
  const back = diaryMoment(takes, [line('新しい')], start + 8 * DAY);
  expect(back?.line.jp).toBe('いい');
  expect(back?.before?.first.at).toBe(start + DAY);
});

test('it stays a few phrases, however long she plays', () => {
  let takes: Take[] = [];
  for (let day = 0; day < 120; day++) {
    const moment = diaryMoment(takes, [line('あ'.repeat(day + 1))], start + day * DAY);
    if (moment) takes.push(take(moment.line.jp, day));
    const gone = surplus(takes);
    takes = takes.filter(({ id }) => !gone.includes(id));
  }
  expect(phrases(takes)).toHaveLength(MAX_PHRASES);
  expect(takes).toHaveLength(MAX_PHRASES * 2);
  // Week one is still there to compare with.
  expect(phrases(takes).every(({ first, latest }) => first.at < start + 7 * DAY && (latest?.at ?? 0) > start + 100 * DAY)).toBe(true);
});

test('recordings are in a copy only when asked for, and never get into her progress', () => {
  const progress = newProgress(start);
  expect(exportProgress(progress)).not.toContain('audio');
  expect(takesIn(exportProgress(progress))).toEqual([]);
  const copy = exportWithDiary(progress, [take('あ', 0)]);
  expect(takesIn(copy)).toEqual([take('あ', 0)]);
  expect(parseProgress(copy)).toEqual(progress);
});

test('a copy written piece by piece is the same file as ever', () => {
  const progress = newProgress(start);
  for (const takes of [[], [take('あ', 0)], Array.from({ length: 10 }, (_, day) => take('あ', day))]) {
    const parts = copyParts(progress, takes);
    expect(parts).toHaveLength(takes.length + 2);
    expect(parts.join('')).toBe(JSON.stringify({ ...progress, recordings: takes }));
  }
});

test('a copy with something odd in it brings back only real recordings', () => {
  const good = take('あ', 0);
  const odd = [good, { ...good, id: '../progress' }, { ...good, mime: 'text/html' }, { ...good, audio: '<script>' }, { ...good, line: null }, null, 7];
  expect(takesIn(JSON.stringify({ recordings: odd }))).toEqual([good]);
  expect(takesIn('{"recordings":"x"}')).toEqual([]);
});

test('the space used is what is kept', () => {
  expect(spaceUsed([take('あ', 0), take('あ', 1)])).toBe(8);
  expect([0, 8, 84_300, 1_640_000].map(showSpace)).toEqual(['0 KB', '1 KB', '84 KB', '1.6 MB']);
});
