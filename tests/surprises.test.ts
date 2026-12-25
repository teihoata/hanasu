import { describe, expect, test } from 'vitest';
import { openScene, scenarios, templates } from '../src/content/index.js';
import { rubyToPlain } from '../src/core/ruby.js';
import { type Memory, type Play, type Reply, respond } from '../src/core/surprises.js';
import type { LearnerTurn, PartnerTurn, Scenario, ScenarioId, TurnId } from '../src/core/types.js';
import { withPicks } from '../src/core/variation.js';
import { type Case, cases } from './surprises.cases.js';

const learnerTurns = (scene: Scenario) => scene.turns.filter((turn): turn is LearnerTurn => turn.speaker === 'learner');

/** The first play that comes to this turn. */
function playWith(id: ScenarioId, turnId: TurnId): { play: Play; turn: LearnerTurn } {
  for (let n = 0; n < 12; n++) {
    const play = openScene(id, n);
    const turn = play && learnerTurns(play.scene).find((t) => t.id === turnId);
    if (play && turn) return { play, turn };
  }
  throw new Error(`${id} never comes to ${turnId}`);
}

const plain = (text: string) => rubyToPlain(text).replace(/[\s\p{P}]/gu, '');

/** What was said on the shortest way to a turn, answering as the model does or as `earlier` says. */
function wayTo(scene: Scenario, turnId: TurnId, earlier: Record<TurnId, string> = {}): Memory {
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

const hear = (said: string) => ({ guesses: said ? [{ transcript: said }] : [] });

/** Everything she hears next: the reply, and the line that follows it. */
function heard(play: Play, reply: Reply): string {
  const scene = reply.picks ? withPicks(play.template, reply.picks) : play.scene;
  const after = scene.turns.find((t) => t.id === reply.next);
  return [reply.line?.jp, after?.speaker === 'partner' ? after.line.jp : ''].map((jp) => rubyToPlain(jp ?? '')).join(' ');
}

const name = (c: Case) => `${c.scene}/${c.turn}: ${c.said || '(says nothing)'}`;

test.each(cases.map((c) => [name(c), c] as const))('%s', (_name, c) => {
  const { play, turn } = playWith(c.scene, c.turn);
  const reply = respond(play, turn, hear(c.said), wayTo(play.scene, c.turn, c.earlier));
  expect({ kind: reply.kind, next: reply.next === undefined ? 'stay' : reply.next, heard: heard(play, reply) }).toEqual({
    kind: c.kind,
    next: c.next,
    heard: expect.stringContaining(c.says) as string,
  });
});

test('the cases cover every kind of surprise in every scene', () => {
  for (const { id } of scenarios) {
    const kinds = new Set(cases.filter((c) => c.scene === id).map((c) => c.kind));
    expect([id, kinds.has('again') || kinds.has('slower'), ['word', 'choice', 'changed', 'silence', 'unplaced', 'question'].filter((kind) => !kinds.has(kind as Reply['kind']))]).toEqual([id, true, []]);
  }
});

const scenes = templates.map((scene) => [scene.id, scene] as const);

describe('everything written for a scene is really said', () => {
  test.each(scenes)('%s', (id, template) => {
    const wrong: string[] = [];
    const written = template.surprises?.turns ?? {};
    const ids = new Set(learnerTurns(template).map((turn) => turn.id));
    expect(Object.keys(written).filter((turnId) => !ids.has(turnId))).toEqual([]);
    for (const turnId of ids) {
      const { play, turn } = playWith(id, turnId);
      const off = play.scene.surprises?.turns?.[turnId];
      const memory = wayTo(play.scene, turnId);
      for (const other of off?.others ?? []) {
        for (const said of other.said) {
          const reply = respond(play, turn, hear(rubyToPlain(said)), memory);
          const same = reply.line?.jp === other.line.jp || (!reply.line && reply.next === other.next);
          if (!same || reply.next !== other.next) wrong.push(`${turnId}: ${rubyToPlain(said)} got ${reply.kind} ${reply.line && rubyToPlain(reply.line.jp)}`);
        }
      }
      if (off?.refusal) {
        const reply = respond(play, turn, hear('すみません、結構です'), memory);
        if (reply.kind !== 'refusal') wrong.push(`${turnId}: 結構です got ${reply.kind}`);
      }
    }
    expect(wrong).toEqual([]);
  });
});

test.each(scenes)('%s takes every other value she may choose, and carries it on', (id, template) => {
  for (const [slot, values] of Object.entries(template.surprises?.also ?? {})) {
    const { play } = playWith(id, learnerTurns(template)[0]?.id ?? '');
    for (const value of values) {
      const scene = withPicks(template, { ...play.picks, [slot]: value });
      expect(JSON.stringify(scene)).not.toMatch(/undefined/);
    }
  }
  const wrong: string[] = [];
  for (const { id: turnId } of learnerTurns(template)) {
    const { play, turn } = playWith(id, turnId);
    const raw = learnerTurns(template).find((t) => t.id === turnId);
    const slot = /<(\w+)>/.exec(raw?.accepts[0]?.utterance.jp ?? '')?.[1];
    if (!raw || !slot || raw.keys?.some((key) => key.includes(`<${slot}`))) continue;
    for (const value of [...(template.slots?.find((s) => s.id === slot)?.values ?? []), ...(template.surprises?.also?.[slot] ?? [])]) {
      if (value.jp === play.picks[slot]?.jp) continue;
      const other = withPicks(template, { ...play.picks, [slot]: value }).turns.find((t) => t.id === turnId);
      if (other?.speaker !== 'learner') continue;
      const said = rubyToPlain(other.accepts[0]?.utterance.jp ?? '');
      const reply = respond(play, turn, hear(said), wayTo(play.scene, turnId));
      if (reply.next === undefined || (reply.kind !== 'choice' && reply.kind !== 'answer') || (reply.picks && rubyToPlain(reply.picks[slot]?.jp ?? '') !== rubyToPlain(value.jp))) wrong.push(`${turnId}: ${said} got ${reply.kind} ${reply.line?.jp}`);
    }
  }
  expect(wrong).toEqual([]);
});

test.each(scenes)('%s never pretends to follow, and can always be asked again', (id, template) => {
  const wrong: string[] = [];
  for (const { id: turnId } of learnerTurns(template)) {
    const { play, turn } = playWith(id, turnId);
    const memory = wayTo(play.scene, turnId);
    for (const said of ['猫が二匹います', '新聞を読んでいます', 'xyz', '先生は背が高い', 'ペンを落とした']) {
      const reply = respond(play, turn, hear(said), memory);
      if (reply.kind !== 'unplaced' || reply.next !== undefined || !reply.line) wrong.push(`${turnId}: ${said} got ${reply.kind} ${reply.line?.jp}`);
    }
    for (const [said, kind] of [['もう一度お願いします', 'again'], ['すみません、もう一回言ってください', 'again'], ['mou ichido onegaishimasu', 'again'], ['ゆっくり話してください', 'slower'], ['英語でお願いします', 'language'], ['ちょっと待ってください', 'wait'], ['', 'silence']] as const) {
      const reply = respond(play, turn, hear(said), memory);
      const own = play.scene.surprises?.turns?.[turnId]?.others?.some((other) => other.said.some((jp) => plain(jp) === plain(said)));
      // The scene may expect it: “just a moment” is a good answer to the doorbell.
      const expected = said !== '' && reply.kind === 'answer' && turn.accepts.some((answer) => plain(answer.utterance.jp).includes(plain(said)));
      if (!own && !expected && (reply.kind !== kind || reply.next !== undefined || !reply.line)) wrong.push(`${turnId}: ${said} got ${reply.kind}`);
    }
  }
  expect(wrong).toEqual([]);
});
