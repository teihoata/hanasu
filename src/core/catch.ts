/**
 * “Catch the detail”: hear something the partner says, with a price, a platform or a time in it, and
 * tap which one it was. The rounds come from the scene as it is written, so every line and detail is
 * one the recordings already have.
 */
import type { PartnerTurn, Scenario, SentenceDrill, Utterance, VariationSlot, VariationValue } from './types.js';
import { type Picks, shuffled, withPicks } from './variation.js';
import { castDrill, speaker } from './voices.js';

/** A game, and the fewest rounds worth offering one for. */
export const CATCH_ROUNDS = 6;
export const CATCH_FEWEST = 3;

export type CatchDrill = SentenceDrill & { kind: 'catch' };

interface Detail {
  turn: PartnerTurn;
  line: Utterance;
  slot: VariationSlot;
  /** `drink`, or `symptom.med`: what of the slot is said. Usually one, at times both sides of a choice. */
  places: string[];
}

interface Candidate extends Detail {
  value: number;
  heard: Utterance;
  choice: string;
}

/** A partner line with one slot in it, or null when there is nothing to catch or too much. */
function detailOf(scene: Scenario, turn: PartnerTurn, line: Utterance): Detail | null {
  const found = [...line.jp.matchAll(/<([A-Za-z]\w*(?:\.\w+)?)>/g)].map((match) => match[1] ?? '');
  const places = [...new Set(found.map((place) => place.charAt(0).toLowerCase() + place.slice(1)))];
  const ids = new Set(places.map((place) => place.split('.')[0]));
  if (ids.size !== 1) return null;
  const slot = scene.slots?.find((s) => ids.has(s.id));
  return slot ? { turn, line, slot, places } : null;
}

/** The part of a value that a place in a line says. Some slots only pick the way the scene goes. */
function said(value: VariationValue, place: string) {
  const fact = place.split('.')[1];
  const part = fact ? value.with?.[fact] : value;
  return part && /[^\x20-\x7e]/.test(part.jp) ? part : null;
}

/** Every value this line can be heard with. */
function candidates(scene: Scenario, detail: Detail): Candidate[] {
  const first: Picks = Object.fromEntries((scene.slots ?? []).map((slot) => [slot.id, slot.values[0] as VariationValue]));
  // Only this turn, so that it is there to be filled whichever way the scene would have gone.
  const alone: Scenario = { ...scene, introduces: [], drills: [], recalls: [], twists: [], surprises: undefined, startTurnId: detail.turn.id, turns: [{ ...detail.turn, line: detail.line, variants: undefined, simpler: undefined }] };
  return detail.slot.values.flatMap((value, i) => {
    const parts = detail.places.map((place) => said(value, place));
    if (parts.some((part) => !part)) return [];
    const [turn] = withPicks(alone, { ...first, [detail.slot.id]: value }).turns;
    if (turn?.speaker !== 'partner') return [];
    const english = parts.map((part) => part?.en ?? '').join(', ');
    return [{ ...detail, value: i, heard: turn.line, choice: english.charAt(0).toUpperCase() + english.slice(1) }];
  });
}

/** “Tea, coffee” and “Coffee, tea” are one choice: nobody should be caught out by the order. */
const same = (choice: string) => choice.toLowerCase().split(', ').sort().join();

/** The lines with three or more details that can be told apart, by ear and on screen. */
function playable(scene: Scenario): Candidate[][] {
  const details = scene.turns.flatMap((turn) =>
    turn.speaker === 'partner' ? [turn.line, ...(turn.variants ?? []), ...(turn.simpler ? [turn.simpler] : [])].flatMap((line) => detailOf(scene, turn, line) ?? []) : [],
  );
  return details.flatMap((detail) => {
    const all = candidates(scene, detail);
    const apart = all.filter((c, i) => all.findIndex((other) => same(other.choice) === same(c.choice) || other.heard.jp === c.heard.jp) === i);
    return apart.length >= 3 ? [apart] : [];
  });
}

/** How many different lines a game could be made from. */
export const catchable = (scene: Scenario): number => new Set(playable(scene).flatMap((all) => all.map((c) => c.heard.jp))).size;

/**
 * Up to six rounds, none heard twice, spread over the scene's details and lines. Takes the scene with
 * its slots still in it. Empty when there isn't enough for a game.
 */
export function catchRounds(scene: Scenario, random: () => number = Math.random): CatchDrill[] {
  const groups = playable(scene);
  const pool = shuffled(groups.flat(), random);
  const chosen: Candidate[] = [];
  /** How much like the rounds already chosen this one is: the same detail counts most. */
  const likeness = (c: Candidate) =>
    chosen.reduce((sum, was) => sum + (was.slot.id === c.slot.id ? (was.value === c.value ? 100 : 10) : 0) + (was.turn.id === c.turn.id ? 3 : 0), 0);
  while (chosen.length < CATCH_ROUNDS) {
    const left = pool.filter((c) => !chosen.some((was) => was.heard.jp === c.heard.jp));
    const next = left.sort((a, b) => likeness(a) - likeness(b))[0];
    if (!next) break;
    chosen.push(next);
  }
  if (chosen.length < CATCH_FEWEST) return [];
  return shuffled(chosen, random).map((answer, i) => {
    const group = groups.find((all) => all.includes(answer)) ?? [];
    const others = shuffled(group.filter((c) => c !== answer), random).slice(0, 2);
    const choices = shuffled([answer, ...others], random).map((c) => c.choice);
    const drill: CatchDrill = { id: `catch-${i}`, kind: 'catch', chunkIds: [], prompt: 'Which one did you hear?', target: answer.heard, choices, answerIndex: choices.indexOf(answer.choice) };
    return castDrill(drill, scene.id, speaker(answer.heard.by ?? '').who || scene.id);
  });
}
