import type { Chunk, ChunkId, Scenario, ScenarioId } from '../core/types.js';
import { kanaToRomaji } from '../core/romaji.js';
import { type Picks, vary } from '../core/variation.js';

/** Every written scene, with `<slots>` still in it. A new file in scenarios/ is picked up by itself: there is no list to edit. */
export const templates: Scenario[] = Object.values(
  import.meta.glob<Scenario>('./scenarios/*.ts', { eager: true, import: 'default' }),
);

/** Every scene as it goes the first time. */
export const scenarios: Scenario[] = templates.map((scene) => vary(scene, 0));

/** The scene as it goes on her nth play, counting from 0, with her own name in it if she gave one in kana. */
export function playScene(id: ScenarioId, play: number, name?: string): Scenario | undefined {
  const scene = templates.find((t) => t.id === id);
  return scene && vary(scene, play, named(name));
}

const named = (name?: string): Picks => (name ? { me: { jp: name, romaji: kanaToRomaji(name), en: name } } : {});

const chunks = new Map(scenarios.flatMap((scene) => scene.introduces.map((chunk) => [chunk.id, chunk] as const)));

/** A chunk by its name, whichever scene teaches it. */
export const findChunk = (id: ChunkId): Chunk | undefined => chunks.get(id);
