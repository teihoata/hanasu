import type { Chunk, ChunkId, Scenario, ScenarioId, Surprises } from '../core/types.js';
import { kanaToRomaji } from '../core/romaji.js';
import type { Play } from '../core/surprises.js';
import { castScene } from '../core/voices.js';
import { CATCH_FEWEST, catchable, catchRounds } from '../core/catch.js';
import { type Picks, picksFor, vary, withPicks } from '../core/variation.js';

const surprises = import.meta.glob<Surprises>('./surprises/*.ts', { eager: true, import: 'default' });

/** Every written scene, with `<slots>` still in it. A new file in scenarios/ is picked up by itself: there is no list to edit. */
export const templates: Scenario[] = Object.values(
  import.meta.glob<Scenario>('./scenarios/*.ts', { eager: true, import: 'default' }),
).map((scene) => {
  const own = surprises[`./surprises/${scene.id}.ts`];
  return castScene(own ? { ...scene, surprises: own } : scene);
});

/** Every scene as it goes the first time. */
export const scenarios: Scenario[] = templates.map((scene) => vary(scene, 0));

/** The scene as it goes on her nth play, counting from 0, with her own name in it if she gave one in kana. */
export function playScene(id: ScenarioId, play: number, name?: string): Scenario | undefined {
  const scene = templates.find((t) => t.id === id);
  return scene && vary(scene, play, named(name));
}

/** The same, with what the partner needs to change it when she chooses something else. */
export function openScene(id: ScenarioId, play: number, name?: string): Play | undefined {
  const template = templates.find((t) => t.id === id);
  if (!template) return undefined;
  const picks = picksFor(template, play, named(name));
  return { template, picks, scene: withPicks(template, picks) };
}

/** Whether there is enough in this scene for “Catch the detail”. */
export const hasCatch = (id: ScenarioId): boolean => templates.some((t) => t.id === id && catchable(t) >= CATCH_FEWEST);

/** A new game of it: see core/catch.ts. */
export function playCatch(id: ScenarioId) {
  const template = templates.find((t) => t.id === id);
  return template ? catchRounds(template) : [];
}

const named = (name?: string): Picks => (name ? { me: { jp: name, romaji: kanaToRomaji(name), en: name } } : {});

const chunks = new Map(scenarios.flatMap((scene) => scene.introduces.map((chunk) => [chunk.id, chunk] as const)));

/** A chunk by its name, whichever scene teaches it. */
export const findChunk = (id: ChunkId): Chunk | undefined => chunks.get(id);
