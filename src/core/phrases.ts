/**
 * The phrasebook: every phrase she has met, by the place that teaches it, and finding one again.
 * Plain data in, plain data out.
 */
import { toHiragana } from './romaji.js';
import { rubyToPlain, rubyToReading } from './ruby.js';
import { isTaught } from './support.js';
import type { Chunk, ChunkId, Scenario, ScenarioId, ScenarioSummary, SentenceDrill, UserProgress } from './types.js';

export interface Place {
  id: ScenarioId;
  title: string;
  titleJp: string;
  phrases: Chunk[];
}

/**
 * Met: copied or practised, wherever that was, or taught by a place whose conversation she has
 * finished.
 */
export function isMet(progress: UserProgress, chunkId: ChunkId, home: ScenarioId): boolean {
  return isTaught(progress, chunkId) || !!progress.mastery[chunkId] || !!progress.scenarios[home];
}

/** The phrases she has met, by place, in the order the places are met. Places with none are left out. */
export function phrasebook(progress: UserProgress, scenarios: Scenario[], catalog: ScenarioSummary[]): Place[] {
  return catalog.flatMap(({ id, title, titleJp }) => {
    const phrases = scenarios.find((s) => s.id === id)?.introduces.filter((chunk) => isMet(progress, chunk.id, id)) ?? [];
    return phrases.length ? [{ id, title, titleJp, phrases }] : [];
  });
}

/** Case, punctuation and spacing don't count, nor which kana it is written in, nor how a long o is typed. */
export function fold(text: string): string {
  return toHiragana(text.normalize('NFKC').toLowerCase())
    .replace(/ō/g, 'ou')
    .replace(/ū/g, 'uu')
    .replace(/[^\p{L}\p{N}]/gu, '');
}

/** Everything a phrase can be found by: what it means, its romaji, and its Japanese in kanji or kana. */
function findableBy({ frame, meaning, examples }: Chunk): string[] {
  return [
    meaning,
    rubyToPlain(frame),
    rubyToReading(frame),
    ...examples.flatMap(({ jp, en, romaji = '' }) => [en, romaji, rubyToPlain(jp), rubyToReading(jp)]),
  ].map(fold);
}

/** The places and phrases that match. A search with nothing to it keeps them all. */
export function search(places: Place[], query: string): Place[] {
  const wanted = fold(query);
  if (!wanted) return places;
  return places.flatMap((place) => {
    const phrases = place.phrases.filter((chunk) => findableBy(chunk).some((text) => text.includes(wanted)));
    return phrases.length ? [{ ...place, phrases }] : [];
  });
}

/** A place's “say it cold” drills for what she has met there. */
export function practice(progress: UserProgress, scene: Scenario): SentenceDrill[] {
  const theirs = new Set(scene.introduces.filter((chunk) => isMet(progress, chunk.id, scene.id)).map((chunk) => chunk.id));
  return (scene.recalls ?? []).filter((drill) => drill.chunkIds.length && drill.chunkIds.every((id) => theirs.has(id)));
}
