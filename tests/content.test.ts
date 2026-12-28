import { expect, test } from 'vitest';
import { catalog } from '../src/content/catalog.js';
import { scenarios } from '../src/content/index.js';
import { glossary } from '../src/content/words.js';
import { kanaToRomaji } from '../src/core/romaji.js';
import { rubyPieces, rubyToPlain, rubyToReading } from '../src/core/ruby.js';
import { SCENARIO_IDS } from '../src/core/types.js';
import { scenarioProblems } from '../src/core/validate.js';
import { romajiOf } from '../src/core/words.js';

test('the catalog lists every scene once, with readable titles', () => {
  expect(catalog.map((scene) => scene.id).sort()).toEqual([...SCENARIO_IDS].sort());
  for (const scene of catalog) expect(() => rubyPieces(scene.titleJp)).not.toThrow();
});

test('scenes are written once, and each chunk is introduced by one scene', () => {
  const ids = scenarios.map((scene) => scene.id);
  expect(ids).toContain('konbini');
  expect(new Set(ids).size).toBe(ids.length);
  const chunks = scenarios.flatMap((scene) => scene.introduces.map((chunk) => chunk.id));
  expect(new Set(chunks).size).toBe(chunks.length);
});

test.each(scenarios.map((scene) => [scene.id, scene] as const))('%s is sound', (_id, scene) => {
  const others = scenarios.filter((other) => other !== scene).flatMap((other) => other.introduces.map((chunk) => chunk.id));
  expect(scenarioProblems(scene, others)).toEqual([]);
});

const everyUtterance = (value: unknown): { jp: string; romaji?: string }[] => {
  if (Array.isArray(value)) return value.flatMap(everyUtterance);
  if (!value || typeof value !== 'object') return [];
  const own = 'jp' in value && 'en' in value ? [value as { jp: string; romaji?: string }] : [];
  return [...own, ...Object.values(value).flatMap(everyUtterance)];
};

// は, へ and を are written as said (wa, e, o), so fold those before comparing.
const sounds = (romaji: string) => romaji.toLowerCase().replace(/[^a-z]/g, '').replace(/wa/g, 'ha').replace(/he/g, 'e').replace(/wo/g, 'o');

test('the whole street is written', () => {
  expect(scenarios.map((scene) => scene.id).sort()).toEqual([...SCENARIO_IDS].sort());
});

test.each(scenarios.map((scene) => [scene.id, scene] as const))('%s has drills, tips and romaji that matches', (_id, scene) => {
  expect(new Set(scene.drills.map((drill) => drill.kind))).toEqual(new Set(['catch', 'shadow', 'build', 'swap', 'respond']));
  expect(scene.tips?.length).toBeGreaterThan(0);
  expect(scene.registerNote).toBeTruthy();
  for (const { jp, romaji } of everyUtterance(scene)) {
    expect([jp, sounds(romaji ?? '')]).toEqual([jp, sounds(kanaToRomaji(rubyToReading(jp).replace(/[^\p{L}]/gu, '')))]);
  }
  // A partner turn always follows an answer, so the scripted partner has something to say.
  for (const turn of scene.turns) {
    if (turn.speaker !== 'learner') continue;
    for (const { next } of [...turn.accepts, turn.rescue]) {
      if (next !== null) expect([turn.id, scene.turns.find((t) => t.id === next)?.speaker]).toEqual([turn.id, 'partner']);
    }
  }
});

test('old phrases come back from the same chapter or an earlier one', () => {
  const level = new Map(catalog.map((s) => [s.id, s.level]));
  const home = new Map(scenarios.flatMap((s) => s.introduces.map((c) => [c.id, s.id] as const)));
  // ですね is how every scene checks a detail, and the first scenes model it long before it is taught.
  const early = scenarios.flatMap((s) => s.reviews.filter((id) => id !== 'desu-ne' && (level.get(home.get(id) ?? s.id) ?? 0) > (level.get(s.id) ?? 0)).map((id) => `${s.id}: ${id}`));
  expect(early).toEqual([]);
});

// A phrase heading or a word slip must break into words where the lines do: “mou ichido onegaishimasu”,
// never “mouichidoonegaishimasu”. を is “wo” in lines and “o” on a word slip.
const tokens = (romaji: string) => romaji.toLowerCase().split(/[^a-z]+/).filter(Boolean).map((token) => (token === 'wo' ? 'o' : token));
const breaks = (words: string[]) => words.map(((end) => (word: string) => (end += word.length))(0)).slice(0, -1);

/** Whether the lines that have these letters ever break them the same way. Lines without them don't count. */
function spacedAsIn(phrase: string, lines: string[]): boolean {
  const wanted = tokens(phrase);
  const letters = wanted.join('');
  const found = lines.flatMap((line) => {
    const words = tokens(line);
    const text = words.join('');
    const all: boolean[] = [];
    for (let at = text.indexOf(letters); letters && at >= 0; at = text.indexOf(letters, at + 1)) {
      const inside = breaks(words).map((end) => end - at).filter((end) => end > 0 && end < letters.length);
      all.push(inside.join() === breaks(wanted).join());
    }
    return all;
  });
  return !found.length || found.includes(true);
}

const chunks = scenarios.flatMap((scene) => scene.introduces);
const lines = everyUtterance(scenarios);

test.each(chunks.map((chunk) => [chunk.id, chunk] as const))('%s has romaji for its frame, spaced as its examples are', (_id, { frame, romaji = '', examples }) => {
  expect(sounds(romaji)).toBe(sounds(kanaToRomaji(rubyToReading(frame).replace(/[^\p{L}]/gu, ''))));
  for (const part of romaji.split(/[〜,]/)) {
    expect([part, spacedAsIn(part, examples.map((line) => line.romaji ?? ''))]).toEqual([part, true]);
  }
});

test('word slips are spaced as the lines that use them are', () => {
  const run = glossary.words.filter((word) => {
    const using = lines.filter((line) => rubyToPlain(line.jp).includes(rubyToPlain(word.jp)));
    return !spacedAsIn(romajiOf(word), using.map((line) => line.romaji ?? ''));
  });
  expect(run.map((word) => `${word.jp} ${romajiOf(word)}`)).toEqual([]);
});

test('no romaji runs on too long to read', () => {
  const oneWord = ['kashikomarimashita'];
  const all = [...chunks.map((chunk) => chunk.romaji ?? ''), ...glossary.words.map(romajiOf), ...lines.map((line) => line.romaji ?? '')];
  expect([...new Set(all.flatMap(tokens))].filter((token) => token.length > 16 && !oneWord.includes(token))).toEqual([]);
});
