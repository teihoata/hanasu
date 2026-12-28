import { expect, test } from 'vitest';
import { catalog } from '../src/content/catalog.js';
import { scenarios } from '../src/content/index.js';
import { fold, phrasebook, practice, search } from '../src/core/phrases.js';
import { newProgress, recordAttempt, recordScene } from '../src/core/progress.js';

const now = new Date(2026, 11, 28, 12).getTime();
const fresh = newProgress(now);
const book = (progress = fresh) => phrasebook(progress, scenarios, catalog);
const ids = (places: ReturnType<typeof book>) => places.flatMap((place) => place.phrases.map((chunk) => chunk.id));
const copied = (...keys: string[]) => ({ ...fresh, help: Object.fromEntries(keys.map((key) => [key, { stage: 1 as const, good: 0 }])) });

test('nothing has been met by someone new', () => {
  expect(book()).toEqual([]);
});

test('a finished place brings all it teaches, and nothing from anywhere else', () => {
  const [hello, ...rest] = book(recordScene(fresh, { id: 'first-hello', at: now, hintsUsed: 0 }));
  expect(rest).toEqual([]);
  expect(hello?.title).toBe('Hello');
  expect(hello?.phrases.map((chunk) => chunk.id)).toEqual(['ohayou-gozaimasu', 'konnichiwa', 'konbanwa', 'dewa-mata']);
});

test('a phrase is met once copied or practised, under the place that teaches it, in street order', () => {
  const missed = recordAttempt(copied('ikura-desu-ka'), { chunkIds: ['konnichiwa'], mode: 'speak', outcome: 'missed', at: now });
  expect(book(missed).map((place) => [place.id, place.phrases.map((chunk) => chunk.id)])).toEqual([
    ['first-hello', ['konnichiwa']],
    ['first-this', ['ikura-desu-ka']],
  ]);
});

test('search takes English, romaji or Japanese, whatever the case, marks and spaces', () => {
  const met = book(copied('ikura-desu-ka', 'wa-doko-desu-ka', 'konnichiwa', 'daijoubu-desu'));
  expect(ids(search(book(copied('mou-ichido')), 'mouichidoonegaishimasu'))).toEqual(['mou-ichido']);
  expect(ids(search(book(copied('mou-ichido')), 'mou ichido onegaishimasu'))).toEqual(['mou-ichido']);
  for (const query of ['how much', 'HOW MUCH?!', 'howmuch', 'ikura desu ka', 'IkuraDesuKa', 'いくらですか', 'いくら ですか？', 'イクラ']) {
    expect(ids(search(met, query)), query).toEqual(['ikura-desu-ka']);
  }
  expect(ids(search(met, 'toilet'))).toEqual(['wa-doko-desu-ka']);
  expect(ids(search(met, '大丈夫'))).toEqual(['daijoubu-desu']);
  expect(ids(search(met, 'だいじょうぶ'))).toEqual(['daijoubu-desu']);
  expect(fold('Daijōbu')).toBe('daijoubu');
  expect(ids(search(met, ' ?! '))).toEqual(ids(met));
  expect(search(met, 'platform')).toEqual([]);
});

test('a phrase not met is not found', () => {
  expect(search(book(copied('konnichiwa')), 'how much')).toEqual([]);
});

test('practice is the place’s own recalls, for what has been met there', () => {
  const scene = scenarios.find((s) => s.id === 'first-this');
  if (!scene) throw new Error('no scene');
  const drills = practice(copied('ikura-desu-ka'), scene);
  expect(drills.map((drill) => [drill.kind, drill.chunkIds])).toEqual([
    ['recall', ['ikura-desu-ka']],
    ['recall', ['ikura-desu-ka']],
  ]);
  expect(practice(fresh, scene)).toEqual([]);
});

test('every phrase has something to practise and a line to play', () => {
  for (const scene of scenarios) {
    for (const chunk of scene.introduces) {
      expect(chunk.examples[0], chunk.id).toBeDefined();
      expect(scene.recalls?.some((drill) => drill.chunkIds.includes(chunk.id)), chunk.id).toBe(true);
    }
  }
});
