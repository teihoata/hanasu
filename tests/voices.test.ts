import { readFileSync, statSync } from 'node:fs';
import { expect, test } from 'vitest';
import { credits, NAMES } from '../src/content/cast.js';
import { playScene, scenarios, templates } from '../src/content/index.js';
import index from '../src/content/voices.json';
import { sample, situations } from '../src/content/welcome.js';
import { rubyToReading } from '../src/core/ruby.js';
import { stretch } from '../src/core/stretch.js';
import type { Utterance } from '../src/core/types.js';
import { everyVersion } from '../src/core/variation.js';
import { assemble, clipKey, models, type Pack, pieces, readPack, sentences, speaker, writePack } from '../src/core/voices.js';
import { sounds } from '../scripts/voices/reading.js';
import { cases } from './surprises.cases.js';
import { hearing } from './surprises.play.js';

const files: Record<string, { file: string; bytes: number }> = index;
const opened = new Map<string, Pack>();
function open(name: string): Pack {
  const known = opened.get(name);
  if (known) return known;
  const { file = '' } = files[name] ?? {};
  const data = readFileSync(`src/web/public/audio/${file}`);
  const pack = readPack(data.buffer.slice(data.byteOffset, data.byteOffset + data.length) as ArrayBuffer);
  opened.set(name, pack);
  return pack;
}

/** What the app does to say a line, without the sound. */
function recorded({ jp, by = '' }: Utterance): boolean {
  const { pack, who } = speaker(by);
  const names = [...new Set(jp.match(/[ァ-ヶー]{2,}/g))].filter((word) => NAMES.includes(word)).map((word) => open(`names/${word}`));
  const has = (piece: string) => [open(pack), ...names].some((found) => found.has(clipKey({ who, jp: piece })));
  return sentences(jp).every((part) => assemble(part, has));
}
/** The lines nobody recorded. If this fails after a change to a scene, run `npm run voices` (see docs/voices.md). */
const missing = (lines: Utterance[]) => [...new Set(lines.filter((line) => !recorded(line)).map((line) => `${line.by}: ${line.jp}`))];

test.each(templates.map((scene) => [scene.id, scene] as const))('%s: every partner line and model answer is recorded, whatever its details', (_id, template) => {
  for (const scene of everyVersion(template)) {
    const lines = scene.turns.flatMap((turn) => (turn.speaker === 'partner' ? [turn.line, ...(turn.variants ?? []), ...(turn.simpler ? [turn.simpler] : [])] : [...models(turn), turn.rescue.line]));
    const drills = [...scene.drills, ...(scene.recalls ?? [])].flatMap((drill) => [drill.target, ...(drill.kind === 'respond' ? [drill.cue] : [])]);
    const examples = scene.introduces.flatMap((chunk) => chunk.examples.slice(0, 1));
    expect(missing([...lines, ...drills, ...examples])).toEqual([]);
  }
});

test('what partners say to surprises is recorded, and said by the right person', () => {
  const replies = cases.flatMap((c) => hearing(c).line ?? []);
  expect(replies.length).toBeGreaterThan(200);
  expect(missing(replies)).toEqual([]);
  expect(replies.filter((line) => !line.by)).toEqual([]);
});

test('the first run and Settings are recorded', () => {
  expect(missing([sample, ...situations.flatMap(({ drill }) => [drill.target, ...(drill.kind === 'respond' ? [drill.cue] : [])])])).toEqual([]);
});

test('her own name is said if it is a common one, and left to the phone if it is not', () => {
  const greeting = (name: string) => playScene('hair-salon', 0, name)?.turns.find((turn) => turn.id === 'today');
  const line = (name: string) => {
    const turn = greeting(name);
    if (turn?.speaker !== 'partner') throw new Error('no greeting');
    return turn.line;
  };
  expect(missing([line('サラ')])).toEqual([]);
  expect(missing([line('ズザンナ')])).toHaveLength(1);
});

test('everyone in a scene has a voice, and the second person at the izakaya is someone else', () => {
  const lines = scenarios.flatMap((scene) => scene.turns.flatMap((turn) => (turn.speaker === 'partner' ? [turn.line] : turn.accepts.map((answer) => answer.utterance))));
  expect(lines.filter((line) => !line.by)).toEqual([]);
  const izakaya = scenarios.find((scene) => scene.id === 'izakaya');
  const by = (id: string) => izakaya?.turns.flatMap((turn) => (turn.id === id && turn.speaker === 'partner' ? [turn.line.by] : []))[0];
  expect([by('drinks'), by('pour')]).toEqual(['izakaya/izakaya', 'izakaya/other']);
  expect(credits).toContain('VOICEVOX:四国めたん');
});

test('the packs are the sizes the app says, and each place is a small download', () => {
  for (const [name, { file, bytes }] of Object.entries(files)) {
    expect([name, statSync(`src/web/public/audio/${file}`).size]).toEqual([name, bytes]);
    expect(bytes).toBeLessThan(5_000_000);
  }
});

test('a sentence with few versions is recorded whole, one with many in its phrases', () => {
  const values = (count: number) => () => Array.from({ length: count }, (_, i) => ({ jp: `${i}`, romaji: '', en: '' }));
  expect(pieces('はい。<a>ですね。', values(2))).toEqual(['はい。', '0ですね。', '1ですね。']);
  expect(pieces('では、<a>の<b>に。', values(9))).toContain('8の');
  expect(pieces('<me>さん、どうぞ。', values(1))).toEqual(['<me>さん、', 'どうぞ。']);
});

test('a line is put together from the fewest recordings, or not at all', () => {
  const has = (piece: string) => ['はい、', 'お茶ですね。', 'はい、お茶ですね。', 'お茶', 'ですね。'].includes(piece);
  expect(assemble('はい、お茶ですね。', has)).toEqual(['はい、お茶ですね。']);
  expect(assemble('お茶ですね。 お茶ですね。', has)).toEqual(['お茶ですね。', 'お茶ですね。']);
  expect(assemble('お水ですね。', has)).toBeNull();
});

test('a pack gives back what went in, and one cut short is noticed', () => {
  const clip = { who: 'you', jp: '{駅|えき}です。', data: new Uint8Array([1, 2, 3]) };
  const file = writePack([clip, { ...clip, jp: 'はい。', data: new Uint8Array([4]) }]);
  const pack = readPack(file.buffer as ArrayBuffer);
  expect([...(pack.get(clipKey(clip)) ?? [])]).toEqual([1, 2, 3]);
  expect(() => readPack(file.slice(0, -1).buffer)).toThrow();
});

test('slower speech takes longer and stays at the same pitch', () => {
  const rate = 24_000;
  const tone = Float32Array.from({ length: rate }, (_, i) => Math.sin((2 * Math.PI * 200 * i) / rate));
  const crossings = (sound: Float32Array) => sound.reduce((n, v, i) => n + (i > 0 && v >= 0 && (sound[i - 1] ?? 0) < 0 ? 1 : 0), 0);
  for (const speed of [0.7, 1.2]) {
    const out = stretch(tone, speed, rate);
    expect(out.length / tone.length).toBeCloseTo(1 / speed, 2);
    expect(crossings(out) / (out.length / rate)).toBeGreaterThan(190);
    expect(crossings(out) / (out.length / rate)).toBeLessThan(210);
    expect(Math.max(...out)).toBeLessThan(1.3);
  }
});

test('readings are compared as they sound', () => {
  expect(sounds('コーヒー')).toBe(sounds('こおひい'));
  expect(sounds(rubyToReading('{東京|とうきょう}へ'))).toBe(sounds('トオキョオエ'));
  expect(sounds('しちじ')).not.toBe(sounds('ななじ'));
});
