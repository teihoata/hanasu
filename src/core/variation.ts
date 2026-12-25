/**
 * No two plays of a scene are the same: the order, the price, the platform and the little detours
 * change, so the learner has to understand the question instead of remembering the answer.
 *
 * Everything follows from the play's number, so a play can be made again exactly, in a test or a
 * second screen. Within a slot every value comes round before any repeats.
 */
import { rubyToPlain } from './ruby.js';
import type { DialogueTurn, Scenario, Surprises, TurnId, VariationSlot, VariationValue } from './types.js';

/** A small seeded generator (mulberry32), from 0 up to 1. */
export function seeded(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function hash(text: string): number {
  let out = 2166136261;
  for (let i = 0; i < text.length; i++) out = Math.imul(out ^ text.charCodeAt(i), 16777619);
  return out >>> 0;
}

export function shuffled<T>(items: readonly T[], random: () => number): T[] {
  return items
    .map((item) => [random(), item] as const)
    .sort((a, b) => a[0] - b[0])
    .map(([, item]) => item);
}

/** The order one slot goes through its values in one round. The first round is the order written. */
function round(slot: VariationSlot, number: number): number[] {
  const all = slot.values.map((_, i) => i);
  // Two values can only take turns, or a round would open with the one the last round closed on.
  if (number === 0 || all.length < 3) return all;
  const raw = (n: number) => (n === 0 ? all : shuffled(all, seeded(hash(slot.id) + n)));
  const order = raw(number);
  // Never the same value either side of the join. Swapping the first two leaves the last alone, so
  // the next round can be checked against the plain shuffle.
  if (order[0] === raw(number - 1).at(-1)) order.unshift(...order.splice(1, 1));
  return order;
}

export function pickValue(slot: VariationSlot, play: number): VariationValue {
  const size = slot.values.length;
  const value = slot.values[round(slot, Math.floor(play / size))[play % size] ?? 0];
  if (!value) throw new Error(`Slot "${slot.id}" has no values`);
  return value;
}

export type Picks = Record<string, VariationValue>;

const PLACE = /<([A-Za-z]\w*)(?:\.(\w+))?(:jp)?>/g;
const JAPANESE = new Set(['jp', 'frame', 'tiles', 'extras', 'name', 'keys', 'about', 'said']);

function fill(text: string, key: string, picks: Picks): string {
  if (!text.includes('<')) return text;
  return text.replace(PLACE, (place, name: string, fact: string | undefined, plain: string | undefined) => {
    const id = name.charAt(0).toLowerCase() + name.slice(1);
    // What she chooses is only known once she has said it.
    if (id === 'said' && !picks.said) return place;
    const value = fact ? picks[id]?.with?.[fact] : picks[id];
    if (!value) throw new Error(`Nothing to put in <${name}${fact ? `.${fact}` : ''}> in "${text}"`);
    if (plain) return rubyToPlain(value.jp);
    if (JAPANESE.has(key)) return value.jp;
    if (key === 'romaji') return value.romaji;
    return name === id ? value.en : value.en.charAt(0).toUpperCase() + value.en.slice(1);
  });
}

/** Swaps every `<name>` for its value, all the way down. */
export function fillAll<T>(value: T, picks: Picks, key = ''): T {
  if (typeof value === 'string') return fill(value, key, picks) as T;
  if (Array.isArray(value)) return value.map((item: unknown) => fillAll(item, picks, key)) as T;
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, fillAll(v as unknown, picks, k)])) as T;
  }
  return value;
}

/** Everywhere a turn can lead, surprises too. */
export function exits(turn: DialogueTurn, surprises?: Surprises): (TurnId | null)[] {
  if (turn.speaker === 'partner') return [turn.next];
  const { others = [], refusal } = surprises?.turns?.[turn.id] ?? {};
  const off = [...others, ...(refusal ? [refusal] : [])].flatMap((reply) => (reply.next === undefined ? [] : [reply.next]));
  return [...turn.accepts.map((answer) => answer.next), turn.rescue.next, ...off];
}

/** Other values of the slots a turn listens for, to go among its tiles. */
function decoysFor(turn: DialogueTurn, slots: VariationSlot[], picks: Picks): string[] {
  if (turn.speaker !== 'learner' || !turn.keys) return [];
  return turn.keys.flatMap((key) => {
    const [, name, fact] = /^<(\w+)(?:\.(\w+))?>$/.exec(key) ?? [];
    const slot = slots.find((s) => s.id === name);
    if (!slot) return [];
    const said = fillAll({ jp: key }, picks).jp;
    const others = slot.values.map((value) => (fact ? value.with?.[fact]?.jp : value.jp)).filter((jp) => jp && jp !== said);
    return [...new Set(others as string[])].slice(0, 2);
  });
}

/** The scene with these values in it, and without the detours that aren't taken this time. */
export function withPicks(scene: Scenario, picks: Picks): Scenario {
  const { slots = [], ...rest } = scene;
  const filled = fillAll(rest, picks);
  const turns = filled.turns.map((turn, i) => {
    const decoys = decoysFor(scene.turns[i] ?? turn, slots, picks);
    return decoys.length && turn.speaker === 'learner' ? { ...turn, decoys } : turn;
  });
  const byId = new Map(turns.map((turn) => [turn.id, turn]));
  const met = new Set<TurnId | null>([filled.startTurnId, ...filled.twists.map((twist) => twist.startTurnId)]);
  for (const id of met) {
    const turn = id === null ? undefined : byId.get(id);
    if (turn) for (const next of exits(turn, filled.surprises)) met.add(next);
  }
  return { ...filled, turns: turns.filter((turn) => met.has(turn.id)) };
}

/** The scene as it goes on its nth play, counting from 0. `fixed` sets slots by hand, like her name. */
export function vary(scene: Scenario, play: number, fixed: Picks = {}): Scenario {
  return withPicks(scene, picksFor(scene, play, fixed));
}

export const picksFor = (scene: Scenario, play: number, fixed: Picks = {}): Picks =>
  Object.fromEntries((scene.slots ?? []).map((slot) => [slot.id, fixed[slot.id] ?? pickValue(slot, play)]));

/**
 * Every value of every slot at least once: what the tests check. The first is the first play, then
 * one slot changes at a time, then all of them together, for the turns two choices lead to.
 */
export function everyVersion(scene: Scenario): Scenario[] {
  const slots = scene.slots ?? [];
  const first = Object.fromEntries(slots.map((slot) => [slot.id, slot.values[0] as VariationValue]));
  const longest = Math.max(1, ...slots.map((slot) => slot.values.length));
  const together = Array.from({ length: longest - 1 }, (_, i) =>
    Object.fromEntries(slots.map((slot) => [slot.id, slot.values[(i + 1) % slot.values.length] as VariationValue])),
  );
  return [first, ...slots.flatMap((slot) => slot.values.slice(1).map((value) => ({ ...first, [slot.id]: value }))), ...together].map((picks) =>
    withPicks(scene, picks),
  );
}
