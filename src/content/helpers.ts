/** Short ways to write a scene, so the file reads like a script. */
import type {
  AcceptedResponse,
  Chunk,
  ChunkId,
  Hint,
  LearnerTurn,
  PartnerTurn,
  Register,
  SentenceDrill,
  TurnId,
  Utterance,
} from '../core/types.js';

/** A line: Japanese with furigana, its romaji, and what an English speaker would say. */
export const u = (jp: string, romaji: string, en: string): Utterance => ({ jp, romaji, en });

export const chunk = (id: ChunkId, frame: string, meaning: string, usage: string, examples: Utterance[]): Chunk => ({
  id,
  frame,
  meaning,
  usage,
  examples,
});

export function partner(
  id: TurnId,
  line: Utterance,
  next: TurnId | null,
  extra: { variants?: Utterance[]; simpler?: Utterance } = {},
): PartnerTurn {
  return { id, speaker: 'partner', line, next, ...extra };
}

export function learner(
  id: TurnId,
  intent: string,
  accepts: AcceptedResponse[],
  hints: [idea: string, chunkId: ChunkId, firstWords: string],
  rescue: LearnerTurn['rescue'],
): LearnerTurn {
  const [idea, chunkId, jp] = hints;
  const opened: Hint[] = [
    { kind: 'idea', text: idea },
    { kind: 'chunk', chunkId },
    { kind: 'first-words', jp },
  ];
  return { id, speaker: 'learner', intent, accepts, hints: opened, rescue };
}

/** An answer that sounds natural. */
export const ok = (
  id: string,
  utterance: Utterance,
  next: TurnId | null,
  chunkIds: ChunkId[] = [],
  register: Register = 'polite',
): AcceptedResponse => ({ id, utterance, register, quality: 'natural', chunkIds, next });

/** An answer that gets through, with what people say instead. */
export const meh = (
  id: string,
  utterance: Utterance,
  next: TurnId | null,
  note: string,
  chunkIds: ChunkId[] = [],
  register: Register = 'polite',
): AcceptedResponse => ({ id, utterance, register, quality: 'understood', note, chunkIds, next });

export const rescue = (line: Utterance, next: TurnId | null): LearnerTurn['rescue'] => ({ line, next });

export const listenFor = (
  id: string,
  chunkIds: ChunkId[],
  prompt: string,
  target: Utterance,
  choices: string[],
  answerIndex: number,
): SentenceDrill => ({ id, kind: 'catch', chunkIds, prompt, target, choices, answerIndex });

export const shadow = (id: string, chunkIds: ChunkId[], prompt: string, target: Utterance): SentenceDrill => ({
  id,
  kind: 'shadow',
  chunkIds,
  prompt,
  target,
});

/** `coaching` says why the particles go where they do, shown after an attempt. */
export const build = (
  id: string,
  chunkIds: ChunkId[],
  prompt: string,
  target: Utterance,
  tiles: string[],
  extras: string[],
  coaching: string,
  alternatives: Utterance[] = [],
): SentenceDrill => ({ id, kind: 'build', chunkIds, prompt, target, tiles, extras, coaching, alternatives });

export const swap = (
  id: string,
  chunkIds: ChunkId[],
  prompt: string,
  frame: string,
  from: Utterance,
  target: Utterance,
  alternatives: Utterance[] = [],
): SentenceDrill => ({ id, kind: 'swap', chunkIds, prompt, frame, from, target, alternatives });

export const respond = (
  id: string,
  chunkIds: ChunkId[],
  prompt: string,
  cue: Utterance,
  target: Utterance,
  alternatives: Utterance[] = [],
  seconds = 5,
): SentenceDrill => ({ id, kind: 'respond', chunkIds, prompt, cue, target, alternatives, seconds });
