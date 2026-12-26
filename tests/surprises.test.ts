import { describe, expect, test } from 'vitest';
import { catalog } from '../src/content/catalog.js';
import { scenarios, templates } from '../src/content/index.js';
import { rubyToPlain } from '../src/core/ruby.js';
import { type Play, type Reply, respond } from '../src/core/surprises.js';

import { withPicks } from '../src/core/variation.js';
import { type Case, cases } from './surprises.cases.js';
import { hear, learnerTurns, plain, playWith, wayTo } from './surprises.play.js';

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
    // Beginners' scenes have little to choose between or change one's mind about: a hello is a hello.
    const wanted = catalog.find((s) => s.id === id)?.level ? ['word', 'choice', 'changed', 'silence', 'unplaced', 'question'] : ['word', 'silence', 'unplaced', 'question'];
    expect([id, kinds.has('again') || kinds.has('slower'), wanted.filter((kind) => !kinds.has(kind as Reply['kind']))]).toEqual([id, true, []]);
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
      const expected = said !== '' && reply.kind === 'answer' && turn.accepts.some((answer) => plain(answer.utterance.jp).includes(plain(said)) || answer.utterance.romaji?.replace(/[^a-z]/g, '') === said.replace(/[^a-z]/g, ''));
      if (!own && !expected && (reply.kind !== kind || reply.next !== undefined || !reply.line)) wrong.push(`${turnId}: ${said} got ${reply.kind}`);
    }
  }
  expect(wrong).toEqual([]);
});
