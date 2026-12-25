import { describe, expect, test } from 'vitest';
import { scenarios } from '../src/content/index.js';
import { judgeDrill } from '../src/core/drills.js';
import { judge } from '../src/core/judge.js';
import { buildLexicon, normalize } from '../src/core/normalize.js';
import { kanaToRomaji, romajiToKana } from '../src/core/romaji.js';
import { rubyToPlain, rubyToReading } from '../src/core/ruby.js';
import type { LearnerTurn, ScenarioId } from '../src/core/types.js';

function turn(scene: ScenarioId, id: string): LearnerTurn {
  const found = scenarios.find((s) => s.id === scene)?.turns.find((t) => t.id === id);
  if (found?.speaker !== 'learner') throw new Error(`no learner turn ${scene}/${id}`);
  return found;
}

test('romaji goes both ways', () => {
  expect(kanaToRomaji('きっぷをください')).toBe('kippuwokudasai');
  expect(kanaToRomaji('まっちゃラテ')).toBe('matcharate');
  expect(romajiToKana('konnichiha')).toBe('こんにちは');
  expect(romajiToKana('daijoubu desu').replace(' ', '')).toBe('だいじょうぶです');
});

test('spelling differences are evened out', () => {
  const lexicon = buildLexicon(['{二膳|にぜん}お{願|ねが}いします']);
  expect(normalize('二膳、お願いします！', lexicon)).toBe(normalize('にぜん おねがいします'));
  expect(normalize('2膳お願いします', lexicon)).toBe('にぜんおねがいします');
});

describe('every accepted answer is recognised however it is written', () => {
  const answers = scenarios.flatMap((scene) =>
    scene.turns.flatMap((t) =>
      t.speaker === 'learner' ? t.accepts.map((a) => [`${scene.id}/${t.id}/${a.id}`, t, a] as const) : [],
    ),
  );
  test.each(answers)('%s', (_name, t, accepted) => {
    const { jp, romaji } = accepted.utterance;
    for (const written of [rubyToPlain(jp), rubyToReading(jp), romaji ?? '']) {
      const result = judge(t, written);
      expect([written, result.outcome]).toEqual([written, accepted.quality]);
    }
  });
});

test('every drill accepts its own target', () => {
  for (const scene of scenarios) {
    for (const drill of scene.drills) {
      expect([drill.id, judgeDrill(drill, rubyToPlain(drill.target.jp)).outcome]).toEqual([drill.id, 'natural']);
    }
  }
});

test.each([
  ['polite variants', 'konbini', 'answer-payment', 'カードでお願いいたします', 'natural'],
  ['ください for お願いします', 'konbini', 'answer-payment', 'カードでください', 'natural'],
  ['a filler first', 'konbini', 'answer-bag', 'えっと、袋は大丈夫です', 'natural'],
  ['katakana typed as hiragana', 'konbini', 'answer-payment', 'かーどでおねがいします', 'natural'],
  ['a sentence-ending ね', 'directions', 'check', '二つ目を左ですね', 'natural'],
  ['a dropped は', 'konbini', 'answer-bag', '袋大丈夫です', 'understood'],
  ['something unrelated', 'konbini', 'answer-payment', '駅はどこですか', 'missed'],
  ['the opposite meaning', 'clinic', 'answer-other', 'はい、飲んでいます', 'missed'],
] as const)('%s', (_name, scene, id, said, outcome) => {
  expect(judge(turn(scene, id), said).outcome).toBe(outcome);
});

test('a wrong particle is named, with the right one', () => {
  const result = judge(turn('clinic', 'symptom'), '喉を痛いんです');
  expect(result.outcome).toBe('close');
  expect(result.feedback[0]).toMatchObject({ kind: 'particle' });
  expect(result.feedback[0]?.message).toContain('Use が here, not を');
  expect(result.pieces.find((piece) => piece.expected === 'が')).toEqual({ expected: 'が', heard: 'を', status: 'different' });
});

test('a dropped particle is understood, and said so', () => {
  const result = judge(turn('directions', 'bus'), 'バス停どこですか');
  expect(result.outcome).toBe('understood');
  expect(result.feedback[0]?.message).toContain('drop は');
});

test('a wrong number is a slip, not a pass', () => {
  expect(judge(turn('phone-call', 'time'), '今日の八時にお願いします').outcome).toBe('close');
});

test('the best of the recogniser’s guesses counts, with its confidence', () => {
  const result = judge(
    turn('konbini', 'answer-payment'),
    { guesses: [{ transcript: 'かどでおねがい', confidence: 0.9 }, { transcript: 'カードでお願いします', confidence: 0.4 }] },
    { hesitationMs: 800 },
  );
  expect(result).toMatchObject({ outcome: 'natural', matchedResponseId: 'by-card', confidence: 0.4, hesitationMs: 800 });
});

test('silence is unheard, never a miss', () => {
  expect(judge(turn('konbini', 'answer-bag'), { guesses: [] })).toMatchObject({ outcome: 'unheard', matchedResponseId: null });
});
