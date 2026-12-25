/**
 * Who says each line, and what has to be recorded so that every line can be heard. The recordings
 * are made by scripts/voices/, and the app plays them from one pack a scene.
 *
 * A line is said a sentence at a time, so “certainly.” is recorded once however many lines open with
 * it. Where a sentence has too many versions to record each (any date, at any hour), it is recorded
 * in its natural phrases, and those are put together when it is said.
 */
import { echoes, stockLines } from './surprises.js';
import type { DialogueTurn, LearnerTurn, Scenario, SentenceDrill, TurnId, Utterance, VariationValue } from './types.js';
import { fillAll, hash, type Picks } from './variation.js';

/** The learner's side: every model answer, in every scene. */
export const YOU = 'you';
/** The second person in a scene, where there is one: the turns whose surprises have a `voice`. */
export const OTHER = 'other';

/** One recording: who says it, and the words with their readings. */
export interface Clip {
  who: string;
  jp: string;
}

/** `izakaya/other`: the pack to look in, and who is talking. */
export const speaker = (by: string): { pack: string; who: string } => {
  const [pack = '', who = ''] = by.split('/');
  return { pack, who };
};

// ---------------------------------------------------------------------------------------------
// Who is talking

const voiced = (scene: Scenario, id: TurnId | null) => !!id && !!scene.surprises?.turns?.[id]?.voice;

/** Who has the partner's side of this turn: usually the scene's partner, sometimes someone else there. */
export function partnerOf(scene: Scenario, turn: DialogueTurn): string {
  const other = voiced(scene, turn.speaker === 'partner' ? turn.next : turn.id);
  return `${scene.id}/${other ? OTHER : scene.id}`;
}

export function castDrill<D extends SentenceDrill>(drill: D, pack: string, partner: string): D {
  const you = `${pack}/${YOU}`;
  const them = `${pack}/${partner}`;
  return {
    ...drill,
    target: { ...drill.target, by: drill.kind === 'catch' ? them : you },
    ...(drill.kind === 'respond' ? { cue: { ...drill.cue, by: them } } : {}),
  };
}

/** The scene with everything anybody says marked with who says it. */
export function castScene(scene: Scenario): Scenario {
  const you = `${scene.id}/${YOU}`;
  const them = `${scene.id}/${scene.id}`;
  const all = <T>(value: T, by: string): T => {
    if (Array.isArray(value)) return value.map((item: unknown) => all(item, by)) as T;
    if (!value || typeof value !== 'object') return value;
    const inside = Object.fromEntries(Object.entries(value).map(([key, item]) => [key, all(item as unknown, by)]));
    return ('jp' in value && 'en' in value ? { ...inside, by } : inside) as T;
  };
  const { surprises } = scene;
  return {
    ...scene,
    introduces: scene.introduces.map((chunk) => ({ ...chunk, examples: all(chunk.examples, you) })),
    drills: scene.drills.map((drill) => castDrill(drill, scene.id, scene.id)),
    ...(scene.recalls ? { recalls: scene.recalls.map((drill) => castDrill(drill, scene.id, scene.id)) } : {}),
    turns: scene.turns.map((turn) => {
      const by = partnerOf(scene, turn);
      if (turn.speaker === 'partner') return all(turn, by);
      return {
        ...turn,
        accepts: turn.accepts.map((answer) => ({ ...answer, utterance: { ...answer.utterance, by: you } })),
        rescue: { ...turn.rescue, line: { ...turn.rescue.line, by } },
      };
    }),
    ...(surprises && {
      surprises: {
        ...surprises,
        ...(surprises.words && { words: all(surprises.words, them) }),
        ...(surprises.asks && { asks: all(surprises.asks, them) }),
        ...(surprises.call && { call: { ...surprises.call, by: them } }),
        ...(surprises.turns && {
          turns: Object.fromEntries(
            Object.entries(surprises.turns).map(([id, turn]) => [id, all(turn, `${scene.id}/${turn.voice ? OTHER : scene.id}`)]),
          ),
        }),
      },
    }),
  };
}

// ---------------------------------------------------------------------------------------------
// What to record

const SLOT = /<([A-Za-z]\w*)(?:\.\w+)?>/g;
/** More versions of one sentence than this, and it is recorded in phrases. */
const MOST = 20;

const idOf = (name: string) => name.charAt(0).toLowerCase() + name.slice(1);
const slotsOf = (jp: string) => [...new Set([...jp.matchAll(SLOT)].map((match) => idOf(match[1] ?? '')))];

/** After 。？！ and the space that may follow. */
export const sentences = (jp: string): string[] => jp.match(/[^。？！]+[。？！]*\s*|[。？！]+\s*/g)?.map((part) => part.trim()).filter(Boolean) ?? [];
const clauses = (jp: string): string[] => jp.match(/[^、]+、?/g) ?? [];
/** A new piece from each slot on, so <day>の<time>に is two. What comes before the first stays whole. */
const phrases = (jp: string): string[] => jp.split(/(?=<)/).filter(Boolean);
/** Her name can be anything, so what is said with it stands alone: <me>さん、 */
const aroundName = (jp: string): string[] => clauses(jp).flatMap((part) => (part.includes('<me>') ? part.split(/(?=<me>)/).filter(Boolean) : [part]));

type Values = (slot: string) => VariationValue[];

function versions(jp: string, values: Values): string[] {
  let all: Picks[] = [{}];
  for (const id of slotsOf(jp)) all = all.flatMap((picks) => values(id).map((value) => ({ ...picks, [id]: value })));
  return [...new Set(all.map((picks) => fillAll({ jp }, picks).jp))];
}

/** Every piece this line is said from, whatever is in its slots. Pieces with her name keep <me>. */
export function pieces(jp: string, values: Values): string[] {
  const count = (part: string) => slotsOf(part).reduce((n, id) => n * (id === 'me' ? 1 : Math.max(1, values(id).length)), 1);
  const small = sentences(jp)
    .flatMap((part) => (part.includes('<me>') ? aroundName(part) : [part]))
    .flatMap((part) => (count(part) > MOST ? clauses(part) : [part]))
    .flatMap((part) => (count(part) > MOST ? phrases(part) : [part]));
  const me: VariationValue = { jp: '<me>', romaji: '', en: '' };
  return small.flatMap((part) => versions(part, (id) => (id === 'me' ? [me] : values(id))));
}

/** The answers the app may play as a model: the best one, and the best in each way of talking. */
export const models = (turn: LearnerTurn): Utterance[] => {
  const best = (['polite', 'casual'] as const).map((register) => turn.accepts.find((answer) => answer.register === register && answer.quality === 'natural'));
  return [turn.accepts[0], ...best].flatMap((answer) => (answer ? [answer.utterance] : []));
};

const drillLines = (drill: SentenceDrill): Utterance[] => [drill.target, ...(drill.kind === 'respond' ? [drill.cue] : [])];

const everyLine = (value: unknown): Utterance[] => {
  if (!value || typeof value !== 'object') return [];
  if ('jp' in value && 'by' in value) return [value as Utterance];
  return Object.values(value).flatMap(everyLine);
};

const unique = (clips: Clip[]): Clip[] => [...new Map(clips.map((clip) => [`${clip.who}|${clip.jp}`, clip])).values()];

const clipsOf = (lines: Utterance[], values: Values): Clip[] =>
  lines.flatMap(({ jp, by = '' }) =>
    pieces(jp, values)
      // What fills a slot can be two sentences, and lines are looked up one at a time.
      .flatMap(sentences)
      .map((piece) => ({ who: speaker(by).who, jp: piece })));

/** Everything the app may say in a scene, however it goes. Takes the scene as written, with its slots. */
export function sceneClips(written: Scenario): Clip[] {
  const scene = castScene(written);
  const { surprises } = scene;
  // Some slots only hold the name of the next turn, or a word of an instruction. Nobody says those.
  const valuesOf = (id: string) => [...(scene.slots?.find((slot) => slot.id === id)?.values ?? []), ...(surprises?.also?.[id] ?? [])].filter((value) => /[^\x20-\x7e]/.test(value.jp));
  const every = (scene.slots ?? []).filter((slot) => slot.id !== 'me').flatMap((slot) => valuesOf(slot.id));
  const clips = clipsOf(
    [
      ...scene.introduces.flatMap((chunk) => chunk.examples.slice(0, 1)),
      ...[...scene.drills, ...(scene.recalls ?? [])].flatMap(drillLines),
      ...everyLine([surprises?.words, surprises?.asks, surprises?.call]),
    ],
    valuesOf,
  );
  for (const turn of scene.turns) {
    if (turn.speaker === 'partner') {
      clips.push(...clipsOf([turn.line, ...(turn.variants ?? []), ...(turn.simpler ? [turn.simpler] : [])], valuesOf));
      continue;
    }
    clips.push(...clipsOf([...models(turn), turn.rescue.line], valuesOf));
    const off = surprises?.turns?.[turn.id];
    // What she may choose here instead, and what they say back.
    const open = [...new Set(turn.accepts.flatMap((answer) => slotsOf(answer.utterance.jp)))].filter((id) => scene.slots?.some((slot) => slot.id === id));
    const said = off?.otherwise ? every : open.filter((id) => id !== 'me').flatMap(valuesOf);
    clips.push(...clipsOf(everyLine(off), (id) => (id === 'said' ? said : valuesOf(id))));
    const { who } = speaker(partnerOf(scene, turn));
    const register = off?.voice ?? (turn.accepts[0]?.register === 'casual' ? 'casual' : scene.partner.register);
    const chosen = open.flatMap((id) => (id === 'me' ? [{ jp: '<me>', romaji: '', en: '' }] : valuesOf(id)));
    // “Would you like…?” is only said to someone ordering.
    const ordering = register === 'keigo' && !turn.keys && /ください|お\{願|にします/.test(turn.accepts[0]?.utterance.jp ?? '');
    clips.push(...echoes(register, chosen, { several: open.length > 1, ordering }).flatMap((jp) => sentences(jp).map((part) => ({ who, jp: part }))));
    clips.push(...stockLines(register).flatMap(({ jp }) => sentences(jp).map((part) => ({ who, jp: part }))));
  }
  return unique(clips);
}

/** The first run, and the line in Settings. */
export const welcomeClips = (drills: SentenceDrill[], more: Utterance[]): Clip[] => unique(clipsOf([...drills.flatMap(drillLines), ...more], () => []));

// ---------------------------------------------------------------------------------------------
// Finding a line among what was recorded

/**
 * The fewest recordings that say all of it, in order, or null if some of it was never recorded.
 * Readings are part of a recording's name, so {開|ひら}く is never answered with {開|あ}く.
 */
export function assemble(jp: string, has: (piece: string) => boolean): string[] | null {
  const best: (string[] | null)[] = [[]];
  for (let end = 1; end <= jp.length; end++) {
    best[end] = null;
    if (jp[end - 1] === ' ') {
      best[end] = best[end - 1] ?? null;
      continue;
    }
    for (let start = 0; start < end; start++) {
      const before = best[start];
      const now = best[end];
      if (before && (!now || before.length + 1 < now.length) && has(jp.slice(start, end))) best[end] = [...before, jp.slice(start, end)];
    }
  }
  return best[jp.length] ?? null;
}

// ---------------------------------------------------------------------------------------------
// Packs: one file a scene. A count, then two hashes of the name and a length for each recording,
// then the recordings one after another.

export type Pack = Map<string, Uint8Array<ArrayBuffer>>;

const ENTRY = 12;
export const clipKey = ({ who, jp }: Clip): string => `${hash(`${who}|${jp}`).toString(36)}.${hash(`${jp}|${who}|`).toString(36)}`;

export function writePack(clips: (Clip & { data: Uint8Array })[]): Uint8Array {
  const start = 4 + clips.length * ENTRY;
  const out = new Uint8Array(clips.reduce((size, clip) => size + clip.data.length, start));
  const view = new DataView(out.buffer);
  view.setUint32(0, clips.length, true);
  let at = start;
  clips.forEach((clip, i) => {
    const [a = '', b = ''] = clipKey(clip).split('.');
    view.setUint32(4 + i * ENTRY, parseInt(a, 36), true);
    view.setUint32(8 + i * ENTRY, parseInt(b, 36), true);
    view.setUint32(12 + i * ENTRY, clip.data.length, true);
    out.set(clip.data, at);
    at += clip.data.length;
  });
  return out;
}

export function readPack(file: ArrayBuffer): Pack {
  const view = new DataView(file);
  const count = view.getUint32(0, true);
  const pack: Pack = new Map();
  let at = 4 + count * ENTRY;
  for (let i = 0; i < count; i++) {
    const size = view.getUint32(12 + i * ENTRY, true);
    pack.set(`${view.getUint32(4 + i * ENTRY, true).toString(36)}.${view.getUint32(8 + i * ENTRY, true).toString(36)}`, new Uint8Array(file, at, size));
    at += size;
  }
  if (at !== file.byteLength) throw new Error('This voice pack is cut short');
  return pack;
}
