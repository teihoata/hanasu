import { describe, expect, test } from 'vitest';
import konbini from '../src/content/scenarios/konbini.js';
import type { LearnerTurn } from '../src/core/types.js';
import { asksToRepeat, judge } from '../src/web/game/judge.js';
import { finishScene, localDate, newProgress, record, showDate, streak } from '../src/web/game/progress.js';
import { kanaToRomaji, rubyToRomaji } from '../src/web/game/romaji.js';

const bag = konbini.turns.find((t) => t.id === 'answer-bag') as LearnerTurn;
const card = konbini.turns.find((t) => t.id === 'answer-payment') as LearnerTurn;
const say = (turn: LearnerTurn, transcript: string) => judge(turn.accepts, { guesses: [{ transcript }] }, 'speech');

describe('judging', () => {
  test.each(['袋は大丈夫です。', 'ふくろはだいじょうぶです', 'あの、袋は大丈夫です', 'fukuro wa daijoubu desu'])('%s is natural', (heard) => {
    expect(say(bag, heard)).toMatchObject({ outcome: 'natural', matchedResponseId: 'bag-fine' });
  });

  test('a curt answer is understood, with the reason', () => {
    expect(say(bag, 'いりません').outcome).toBe('understood');
  });

  test('a wrong particle is close, and named', () => {
    const result = say(card, 'カードをお願いします');
    expect(result.outcome).toBe('close');
    expect(result.feedback[0]).toEqual({ kind: 'particle', message: 'Try で rather than を.' });
  });

  test('nonsense misses, and silence is never held against anyone', () => {
    expect(say(card, 'こんにちは').outcome).toBe('missed');
    expect(judge(card.accepts, { guesses: [] }, 'speech').outcome).toBe('unheard');
  });

  test('asking to hear it again is noticed', () => {
    expect(asksToRepeat({ guesses: [{ transcript: 'もう一度お願いします' }] })).toBe(true);
  });
});

test('romaji spaces words and sounds particles', () => {
  expect(kanaToRomaji('きっぷ しゅうまつ コーヒー')).toBe('kippu shuumatsu koohii');
  expect(rubyToRomaji('{袋|ふくろ}は{大丈夫|だいじょうぶ}です。')).toBe('fukuro wa daijoubu desu.');
});

describe('progress', () => {
  const noon = (day: number) => new Date(2026, 11, day, 12).getTime();
  const attempt = { chunkIds: ['onegaishimasu'], mode: 'speak' as const, success: true, spoken: true };

  test('a streak counts days in a row, and today may still be to come', () => {
    let p = record(newProgress(noon(23)), attempt, noon(23));
    p = record(p, attempt, noon(24));
    expect(streak(p, noon(25))).toBe(2);
    expect(streak(p, noon(26))).toBe(0);
    expect(showDate(localDate(noon(25)))).toBe('25/12/2026');
  });

  test('right answers come back later, wrong ones at once', () => {
    let p = record(newProgress(noon(1)), attempt, noon(1));
    p = record(p, attempt, noon(2));
    expect(p.mastery.onegaishimasu?.speak?.intervalDays).toBe(3);
    p = record(p, { ...attempt, success: false }, noon(5));
    expect(p.mastery.onegaishimasu?.speak?.dueAt).toBe(noon(5));
  });

  test('stamps only go up', () => {
    let p = finishScene(newProgress(), 'konbini', { hinted: false });
    p = finishScene(p, 'konbini', { twistId: 'no-bento', hinted: false });
    p = finishScene(p, 'konbini', { hinted: true });
    expect(p.scenarios.konbini).toMatchObject({ plays: 3, stamps: 3, finishedTwistIds: ['no-bento'] });
  });
});
