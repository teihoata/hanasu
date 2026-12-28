import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { AFTER_MS, createRepeater, gapMs, LEAST_GAP_MS, READY_MS, type RepeatState } from '../src/core/repeat.js';

beforeEach(() => void vi.useFakeTimers());
afterEach(() => void vi.useRealTimers());

const SAY = 1000;
const GAP = 5000;

function setup(result: () => 'said' | 'silent' | 'stopped' = () => 'said') {
  const log: string[] = [];
  let state: RepeatState | undefined;
  const repeater = createRepeater({
    count: 2,
    say: (at) => {
      log.push(`say ${at}`);
      return new Promise((resolve) => setTimeout(() => resolve(result()), SAY));
    },
    hush: () => log.push('hush'),
    gap: () => GAP,
    changed: (now) => {
      if (now.phase !== state?.phase || now.at !== state.at) log.push(`${now.at} ${now.phase}`);
      state = now;
    },
  });
  const said = () => log.filter((entry) => entry.startsWith('say'));
  const pass = (ms: number) => vi.advanceTimersByTimeAsync(ms);
  return { repeater, log, said, pass, now: () => repeater.state() };
}
/** One phrase from the meaning coming up to the next one. */
const PHRASE = READY_MS + SAY + GAP + SAY + AFTER_MS;

test('meaning, Japanese, her gap, Japanese again, then the next, to the finish', async () => {
  const { repeater, log, pass, now } = setup();
  repeater.play();
  await pass(2 * PHRASE);
  expect(log.filter((entry) => entry !== 'hush')).toEqual(['0 ready', '0 listen', 'say 0', '0 turn', '0 again', 'say 0', '1 ready', '1 listen', 'say 1', '1 turn', '1 again', 'say 1']);
  expect(now()).toMatchObject({ finished: true, playing: false });
});

test('the gap is hers for its whole length', async () => {
  const { repeater, said, pass, now } = setup();
  repeater.play();
  await pass(READY_MS + SAY + GAP - 1);
  expect([now().phase, said().length]).toEqual(['turn', 1]);
  await pass(1);
  expect([now().phase, said().length]).toEqual(['again', 2]);
});

test.each([
  ['before the voice', 100],
  ['while it speaks', READY_MS + 100],
  ['in her gap', READY_MS + SAY + 100],
  ['after the second time', READY_MS + SAY + GAP + SAY + 100],
])('pause %s stops everything until a tap, which starts the phrase again', async (_when, after) => {
  const { repeater, log, said, pass, now } = setup();
  repeater.play();
  await pass(after);
  const before = said().length;
  repeater.pause();
  expect(log.at(-1)).toBe('hush');
  await pass(60_000);
  expect([said().length, now().playing, now().at]).toEqual([before, false, 0]);
  repeater.play();
  await pass(READY_MS + SAY);
  expect(now()).toMatchObject({ at: 0, phase: 'turn', playing: true });
  expect(said().length).toBe(before + 1);
});

test('skip goes on playing from the next phrase, and the old one never comes back', async () => {
  const { repeater, said, pass, now } = setup();
  repeater.play();
  await pass(READY_MS + SAY + 100);
  repeater.skip();
  await pass(READY_MS + SAY);
  expect([said(), now().at, now().phase]).toEqual([['say 0', 'say 1'], 1, 'turn']);
  repeater.skip();
  await pass(60_000);
  expect([said().length, now().finished]).toEqual([2, true]);
});

test('skip while paused stays paused', async () => {
  const { repeater, said, pass, now } = setup();
  repeater.play();
  repeater.pause();
  repeater.skip();
  await pass(60_000);
  expect([said(), now().at, now().playing]).toEqual([[], 1, false]);
});

test.each(['silent', 'stopped'] as const)('a line that is %s stops it there: never on in silence', async (result) => {
  const { repeater, said, pass, now } = setup(() => result);
  repeater.play();
  await pass(60_000);
  expect([said(), now().at, now().playing, now().finished]).toEqual([['say 0'], 0, false, false]);
});

test('again starts from the first phrase', async () => {
  const { repeater, pass, now } = setup();
  repeater.play();
  await pass(2 * PHRASE);
  repeater.play();
  expect(now()).toMatchObject({ at: 0, playing: true, finished: false });
});

test('the gap grows with the phrase and with slower speech, from a beginner’s minimum', () => {
  expect(gapMs('また。', 1)).toBe(LEAST_GAP_MS);
  const long = gapMs('もう{一度|いちど}お{願|ねが}いします。', 1);
  expect(long).toBeGreaterThan(gapMs('おはようございます。', 1));
  expect(gapMs('おはようございます。', 1)).toBeGreaterThan(LEAST_GAP_MS);
  expect(gapMs('もう{一度|いちど}お{願|ねが}いします。', 0.8)).toBeGreaterThan(long);
});
