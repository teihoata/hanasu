/** Brings a scene to one of its turns, and says something there. */
import { openScene } from '../src/content/index.js';
import { rubyToPlain } from '../src/core/ruby.js';
import { type Memory, type Play, type Reply, respond } from '../src/core/surprises.js';
import type { LearnerTurn, PartnerTurn, Scenario, ScenarioId, TurnId } from '../src/core/types.js';
import type { Case } from './surprises.cases.js';

export const learnerTurns = (scene: Scenario) => scene.turns.filter((turn): turn is LearnerTurn => turn.speaker === 'learner');

/** The first play that comes to this turn. */
export function playWith(id: ScenarioId, turnId: TurnId): { play: Play; turn: LearnerTurn } {
  for (let n = 0; n < 12; n++) {
    const play = openScene(id, n);
    const turn = play && learnerTurns(play.scene).find((t) => t.id === turnId);
    if (play && turn) return { play, turn };
  }
  throw new Error(`${id} never comes to ${turnId}`);
}

export const plain = (text: string) => rubyToPlain(text).replace(/[\s\p{P}]/gu, '');

/** What was said on the shortest way to a turn, answering as the model does or as `earlier` says. */
export function wayTo(scene: Scenario, turnId: TurnId, earlier: Record<TurnId, string> = {}): Memory {
  for (const start of [scene.startTurnId, ...scene.twists.map((twist) => twist.startTurnId)]) {
    const queue: { id: TurnId | null; history: NonNullable<Memory['history']>; asker?: PartnerTurn }[] = [{ id: start, history: [] }];
    const seen = new Set<TurnId>();
    for (const { id, history, asker } of queue) {
      if (id === turnId) return { history, asker };
      const turn = scene.turns.find((t) => t.id === id);
      if (!turn || seen.has(turn.id)) continue;
      seen.add(turn.id);
      if (turn.speaker === 'partner') queue.push({ id: turn.next, history, asker: turn });
      else {
        const said = earlier[turn.id];
        for (const answer of turn.accepts) {
          if (!said || plain(answer.utterance.jp) === plain(said)) queue.push({ id: answer.next, history: [...history, { turnId: turn.id, responseId: answer.id }], asker });
        }
      }
    }
  }
  return {};
}

export const hear = (said: string) => ({ guesses: said ? [{ transcript: said }] : [] });

export function hearing(c: Case): Reply {
  const { play, turn } = playWith(c.scene, c.turn);
  return respond(play, turn, hear(c.said), wayTo(play.scene, c.turn, c.earlier));
}
