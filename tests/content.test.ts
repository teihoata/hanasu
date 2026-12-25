import { expect, test } from 'vitest';
import { catalog } from '../src/content/catalog.js';
import { scenarios } from '../src/content/index.js';
import { rubyPieces } from '../src/core/ruby.js';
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
