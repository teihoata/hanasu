import { rubyPieces, rubyToPlain, rubyToReading } from './ruby.js';
import { exits as exitsOf } from './variation.js';
import type { RubyText, Scenario, TurnId } from './types.js';

/**
 * Everything wrong with a scene that the types can't catch, in words its author can act on.
 * `knownChunkIds` are the chunks other scenes introduce.
 */
export function scenarioProblems(scenario: Scenario, knownChunkIds: Iterable<string> = []): string[] {
  const problems: string[] = [];
  const turns = new Map(scenario.turns.map((turn) => [turn.id, turn]));
  const known = new Set(knownChunkIds);
  const own = new Set(scenario.introduces.map((chunk) => chunk.id));

  const unique = (what: string, ids: string[]) => {
    for (const id of new Set(ids.filter((id, i) => ids.indexOf(id) !== i))) problems.push(`${what} "${id}" is used twice`);
  };
  unique('turn', scenario.turns.map((turn) => turn.id));
  unique('chunk', scenario.introduces.map((chunk) => chunk.id));
  const drills = [...scenario.drills, ...(scenario.recalls ?? [])];
  unique('drill', drills.map((drill) => drill.id));
  unique('twist', scenario.twists.map((twist) => twist.id));

  const checkChunks = (where: string, ids: string[]) => {
    for (const id of ids) {
      if (!own.has(id) && !scenario.reviews.includes(id)) {
        problems.push(`${where} uses chunk "${id}", which the scene neither introduces nor reviews`);
      }
    }
  };
  for (const id of scenario.reviews) {
    if (!known.has(id)) problems.push(`reviews chunk "${id}", which no other scene introduces`);
  }

  for (const jp of japaneseIn(scenario)) {
    try {
      rubyPieces(jp);
      if (/\p{Script=Han}/u.test(rubyToReading(jp))) problems.push(`"${jp}" has kanji without a reading`);
    } catch (error) {
      problems.push((error as Error).message);
    }
  }

  for (const drill of drills) {
    checkChunks(`drill "${drill.id}"`, drill.chunkIds);
    if (drill.kind === 'build' && bare(drill.tiles.join('')) !== bare(drill.target.jp)) {
      problems.push(`drill "${drill.id}": the tiles don't add up to the target`);
    }
    if (drill.kind === 'catch' && drill.choices[drill.answerIndex] === undefined) {
      problems.push(`drill "${drill.id}": answerIndex points at no choice`);
    }
  }

  // Where each turn can lead.
  const exits = new Map<TurnId, (TurnId | null)[]>();
  for (const turn of scenario.turns) {
    if (turn.speaker === 'partner') {
      exits.set(turn.id, [turn.next]);
      continue;
    }
    exits.set(turn.id, exitsOf(turn, scenario.surprises));
    unique(`turn "${turn.id}": answer`, turn.accepts.map((answer) => answer.id));
    if (turn.accepts[0]?.quality !== 'natural') problems.push(`turn "${turn.id}": the first answer must be a natural one`);
    if (turn.hints.length === 0) problems.push(`turn "${turn.id}" has no hints`);
    for (const answer of turn.accepts) {
      checkChunks(`turn "${turn.id}"`, answer.chunkIds);
      if (answer.quality === 'understood' && !answer.note) {
        problems.push(`turn "${turn.id}": answer "${answer.id}" needs a note on what people say instead`);
      }
    }
    // What they said has to be in the answer, or no answer could ever show it was heard.
    for (const key of turn.keys ?? []) {
      if (!turn.accepts[0]?.utterance.jp.includes(key)) problems.push(`turn "${turn.id}": the first answer doesn't have "${key}" in it`);
    }
    checkChunks(`turn "${turn.id}"`, turn.hints.flatMap((hint) => (hint.kind === 'chunk' ? [hint.chunkId] : [])));
  }

  const starts = [scenario.startTurnId, ...scenario.twists.map((twist) => twist.startTurnId)];
  for (const id of [...starts, ...[...exits.values()].flat()]) {
    if (id !== null && !turns.has(id)) problems.push(`leads to turn "${id}", which doesn't exist`);
  }

  const reached = new Set<TurnId | null>(starts);
  for (const id of reached) for (const next of (id && exits.get(id)) || []) reached.add(next);
  for (const id of turns.keys()) if (!reached.has(id)) problems.push(`turn "${id}" can never be reached`);

  // Work back from the end: a turn that never gets there is a loop the learner can't leave.
  const ends = new Set<TurnId | null>([null]);
  for (let size = 0; size !== ends.size; ) {
    size = ends.size;
    for (const [id, nexts] of exits) if (nexts.some((next) => ends.has(next))) ends.add(id);
  }
  for (const id of turns.keys()) if (!ends.has(id)) problems.push(`turn "${id}" can never reach the end`);

  return [...new Set(problems)];
}

/** Plain text without spaces or punctuation. Empty for broken markup, which is reported on its own. */
function bare(jp: RubyText): string {
  try {
    return rubyToPlain(jp).replace(/[\s\p{P}]/gu, '');
  } catch {
    return '';
  }
}

/** Every piece of Japanese in the scene, wherever it sits: Japanese only ever lives under these keys. */
function japaneseIn(value: unknown, key = ''): RubyText[] {
  if (typeof value === 'string') return ['jp', 'frame', 'tiles', 'extras', 'name', 'keys', 'decoys', 'about', 'said'].includes(key) ? [value] : [];
  if (Array.isArray(value)) return value.flatMap((item) => japaneseIn(item, key));
  if (value && typeof value === 'object') return Object.entries(value).flatMap(([k, v]) => japaneseIn(v, k));
  return [];
}
