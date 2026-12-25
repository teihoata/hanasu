/**
 * Playing a scene: which turn we are on, the hints, the rescue, and a scripted partner. The state is
 * plain data and every step returns a new one.
 */
import { judge } from './judge.js';
import { buildLexicon } from './normalize.js';
import type { ConversationPartner } from './ports.js';
import type {
  DialogueTurn,
  Hint,
  LearnerTurn,
  PartnerTurn,
  Scenario,
  SpeechEvaluation,
  TurnId,
  Utterance,
} from './types.js';

export interface SceneState {
  scenario: Scenario;
  twistId?: string;
  /** Null once the scene is over. */
  turnId: TurnId | null;
  /** Hints open on the current turn. */
  hintsOpen: number;
  /** Answers on the current turn that didn't get through. */
  misses: number;
  /** Hints and rescues over the whole scene: none earns the second stamp. */
  hintsUsed: number;
}

export function startScene(scenario: Scenario, twistId?: string): SceneState {
  const twist = scenario.twists.find((t) => t.id === twistId);
  if (twistId && !twist) throw new Error(`No twist "${twistId}" in ${scenario.id}`);
  return {
    scenario,
    ...(twistId ? { twistId } : {}),
    turnId: twist?.startTurnId ?? scenario.startTurnId,
    hintsOpen: 0,
    misses: 0,
    hintsUsed: 0,
  };
}

export function currentTurn(state: SceneState): DialogueTurn | null {
  return state.scenario.turns.find((turn) => turn.id === state.turnId) ?? null;
}

const goTo = (state: SceneState, turnId: TurnId | null): SceneState => ({ ...state, turnId, hintsOpen: 0, misses: 0 });

/** One of the ways the partner might say it. `random` is from 0 up to 1. */
export function partnerLine(turn: PartnerTurn, random = Math.random()): Utterance {
  const lines = [turn.line, ...(turn.variants ?? [])];
  return lines[Math.floor(random * lines.length)] ?? turn.line;
}

/** After the partner has spoken. */
export function next(state: SceneState): SceneState {
  const turn = currentTurn(state);
  return turn?.speaker === 'partner' ? goTo(state, turn.next) : state;
}

/** The next hint, or null when there are none left and it is time for `rescue`. */
export function openHint(state: SceneState): { state: SceneState; hint: Hint | null } {
  const turn = currentTurn(state);
  const hint = turn?.speaker === 'learner' ? turn.hints[state.hintsOpen] : undefined;
  if (!hint) return { state, hint: null };
  return { state: { ...state, hintsOpen: state.hintsOpen + 1, hintsUsed: state.hintsUsed + 1 }, hint };
}

/** The partner helps out, and the scene goes on. */
export function rescue(state: SceneState): { state: SceneState; line: Utterance | null } {
  const turn = currentTurn(state);
  if (turn?.speaker !== 'learner') return { state, line: null };
  return { state: goTo({ ...state, hintsUsed: state.hintsUsed + 1 }, turn.rescue.next), line: turn.rescue.line };
}

/**
 * Moves on if the point got across (a small slip still counts: meaning comes first). Otherwise the
 * learner stays on the turn.
 */
export function answer(state: SceneState, evaluation: SpeechEvaluation): SceneState {
  const turn = currentTurn(state);
  if (turn?.speaker !== 'learner' || evaluation.outcome === 'unheard') return state;
  const matched = turn.accepts.find((response) => response.id === evaluation.matchedResponseId);
  return matched ? goTo(state, matched.next) : { ...state, misses: state.misses + 1 };
}

/** How many times the learner still has to speak from here, if every answer is the model one. */
export function answersLeft(scenario: Scenario, from: TurnId | null): number {
  const seen = new Set<TurnId>();
  let count = 0;
  let id = from;
  while (id !== null && !seen.has(id)) {
    seen.add(id);
    const turn = scenario.turns.find((t) => t.id === id);
    if (turn?.speaker === 'learner') count++;
    id = (turn?.speaker === 'learner' ? turn.accepts[0]?.next : turn?.next) ?? null;
  }
  return count;
}

/** The partner turn that asked for this answer, to say again. */
function askedBy(scenario: Scenario, turn: LearnerTurn): PartnerTurn | null {
  return (
    scenario.turns.find((t): t is PartnerTurn => t.speaker === 'partner' && t.next === turn.id) ?? null
  );
}

/** The partner that needs no network. `next` repeats the question when the answer didn't get through. */
export const scriptedPartner: ConversationPartner = {
  async reply({ scenario, turn, heard }) {
    const lexicon = buildLexicon(turn.accepts.map((response) => response.utterance.jp));
    const evaluation = judge(turn, heard, { lexicon, hesitationMs: heard.firstSoundMs });
    const matched = turn.accepts.find((response) => response.id === evaluation.matchedResponseId);
    if (!matched) return { evaluation, next: askedBy(scenario, turn) };
    const following = scenario.turns.find((t) => t.id === matched.next);
    return { evaluation, next: following?.speaker === 'partner' ? following : null };
  },
};
