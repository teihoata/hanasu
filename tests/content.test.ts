import { expect, test } from 'vitest';
import { catalog } from '../src/content/catalog.js';
import { scenarios } from '../src/content/index.js';
import { kanaToRomaji } from '../src/core/romaji.js';
import { rubyPieces, rubyToReading } from '../src/core/ruby.js';
import { SCENARIO_IDS } from '../src/core/types.js';
import { scenarioProblems } from '../src/core/validate.js';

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
