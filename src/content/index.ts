import type { Chunk, ChunkId, Scenario } from '../core/types.js';

/** Every written scene. A new file in scenarios/ is picked up by itself: there is no list to edit. */
export const scenarios: Scenario[] = Object.values(
  import.meta.glob<Scenario>('./scenarios/*.ts', { eager: true, import: 'default' }),
);

const chunks = new Map(scenarios.flatMap((scene) => scene.introduces.map((chunk) => [chunk.id, chunk] as const)));

/** A chunk by its name, whichever scene teaches it. */
export const findChunk = (id: ChunkId): Chunk | undefined => chunks.get(id);
