import { expect, test } from 'vitest';
import { templates } from '../src/content/index.js';
import { glossary, hasWords, splitWords } from '../src/content/words.js';
import { rubyToPlain } from '../src/core/ruby.js';
import { stockLines } from '../src/core/surprises.js';
import type { Scenario, Utterance } from '../src/core/types.js';
import { everyVersion } from '../src/core/variation.js';
import { romajiOf, splitter } from '../src/core/words.js';

const scenes = templates.filter((scene) => hasWords(scene.id));

/** The values she may ask for that no play starts with are part of the scene too. */
const withAlso = (scene: Scenario): Scenario => ({
  ...scene,
  slots: scene.slots?.map((slot) => ({ ...slot, values: [...slot.values, ...(scene.surprises?.also?.[slot.id] ?? [])] })),
});

/** Every line that can be on screen as what to say, or as what was said to her. */
function lines(scene: Scenario): Utterance[] {
  const { turns: off = {}, words = [], asks = [], call } = scene.surprises ?? {};
  return [
    ...scene.turns.flatMap((turn) =>
      turn.speaker === 'partner' ? [turn.line, ...(turn.variants ?? []), ...(turn.simpler ? [turn.simpler] : [])] : [...turn.accepts.map((a) => a.utterance), turn.rescue.line],
    ),
    ...Object.values(off).flatMap((turn) => [
      ...[turn.help, turn.nudge, turn.otherwise, turn.takes, turn.refusal?.line].filter((line) => !!line),
      ...(turn.others ?? []).map((other) => other.line),
      ...Object.values(turn.missing ?? {}),
    ]),
    ...[...words, ...asks].map((entry) => entry.line),
    ...(call ? [call] : []),
    ...stockLines(scene.partner.register),
  ].filter((line) => !line.jp.includes('<said>'));
}

const everyLine = () => [...new Set(scenes.flatMap((scene) => everyVersion(withAlso(scene)).flatMap((version) => lines(version).map((line) => line.jp))))];

const shown = (jp: string) =>
  splitWords(jp)
    .map((segment) => segment.text)
    .join('|');

test('nine scenes can be tapped, and no others', () => {
  expect(scenes.map((scene) => scene.id).sort()).toEqual(['first-about', 'first-again', 'first-chat', 'first-hello', 'first-thanks', 'first-this', 'first-where', 'first-yes', 'konbini']);
});

test('every word of every line, in every version, is in the glossary and cut as written down', async () => {
  const all = everyLine();
  const missed: string[] = [];
  for (const jp of all) {
    const segments = splitWords(jp);
    expect(segments.map((segment) => segment.text).join('')).toBe(jp);
    for (const { text, word } of segments) if (!word && !/^[\s\p{P}]$/u.test(text)) missed.push(`${text} in ${jp}`);
  }
  expect(missed).toEqual([]);
  // Read this file when it changes: it is how each line is cut.
  await expect(all.sort().map(shown).join('\n') + '\n').toMatchFileSnapshot('words.splits.txt');
});

test('every entry is listed once, and some line uses it', () => {
  expect(glossary.words.map((word) => word.jp).filter((jp, i, list) => list.indexOf(jp) !== i)).toEqual([]);
  const used = new Set(everyLine().flatMap((jp) => splitWords(jp).map((segment) => segment.word?.jp)));
  expect(glossary.words.map((word) => word.jp).filter((jp) => !used.has(jp))).toEqual([]);
});

test.each([
  ['これをください。', 'これ|を|ください|。'],
  ['はい、お{願|ねが}いします。', 'はい|、|お{願|ねが}いします|。'],
  ['{袋|ふくろ}はご{利用|りよう}ですか？', '{袋|ふくろ}|は|ご{利用|りよう}|です|か|？'],
  // は then いかが, never はい.
  ['お{支払|しはら}いはいかがなさいますか？', 'お{支払|しはら}い|は|いかが|なさいます|か|？'],
  ['こんにちは。', 'こんにちは|。'],
])('%s is cut as %s', (line, split) => expect(shown(line)).toBe(split));

test('particles read as spoken, and a word can mean more by what follows it', () => {
  const of = (line: string, text: string) => splitWords(line).find((segment) => segment.text === text)?.word;
  expect(romajiOf(of('トイレはどこですか？', 'は') ?? { jp: '', meaning: '' })).toBe('wa');
  expect(romajiOf(of('これをください。', 'を') ?? { jp: '', meaning: '' })).toBe('o');
  expect(of('これをください。', 'を')?.meaning).toBe('marks the thing you want');
  expect(of('{地図|ちず}を{見|み}ますか？', 'を')?.meaning).not.toBe('marks the thing you want');
  expect(of('これをください。', 'ください')?.meaning).toBe('please give me');
});

test('a name it doesn’t know stays whole, and a line can be cut by hand', () => {
  expect(splitWords('パンナさんですね。').map((segment) => rubyToPlain(segment.text))).toEqual(['パンナ', 'さん', 'です', 'ね', '。']);
  expect(splitWords('パンナさんですね。')[0]?.word).toBeUndefined();
  const byHand = splitter({ words: glossary.words, lines: { はいかが: 'はい|か|が' } });
  expect(byHand('はいかが').map((segment) => segment.text)).toEqual(['はい', 'か', 'が']);
});
