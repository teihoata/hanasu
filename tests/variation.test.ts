import { expect, test } from 'vitest';
import { catalog } from '../src/content/catalog.js';
import { playScene, scenarios, templates } from '../src/content/index.js';
import { situations } from '../src/content/welcome.js';
import { judgeDrill } from '../src/core/drills.js';
import { judge } from '../src/core/judge.js';
import { kanaToRomaji } from '../src/core/romaji.js';
import { rubyToPlain, rubyToReading } from '../src/core/ruby.js';
import { answersLeft } from '../src/core/session.js';
import type { Scenario } from '../src/core/types.js';
import { scenarioProblems } from '../src/core/validate.js';
import { everyVersion, pickValue, vary } from '../src/core/variation.js';

const scenes = templates.map((scene) => [scene.id, scene] as const);

const utterances = (value: unknown): { jp: string; romaji?: string }[] => {
  if (Array.isArray(value)) return value.flatMap(utterances);
  if (!value || typeof value !== 'object') return [];
  const own = 'jp' in value && 'en' in value ? [value as { jp: string; romaji?: string }] : [];
  return [...own, ...Object.values(value).flatMap(utterances)];
};
const sounds = (romaji: string) => romaji.toLowerCase().replace(/[^a-z]/g, '').replace(/wa/g, 'ha').replace(/he/g, 'e').replace(/wo/g, 'o');

/** What she hears and has to answer, in order, when every answer is the model one. */
function heard(scene: Scenario): string {
  let id: string | null = scene.startTurnId;
  const lines: string[] = [];
  for (let i = 0; id && i < 60; i++) {
    const turn = scene.turns.find((t) => t.id === id);
    if (!turn) break;
    lines.push(turn.speaker === 'partner' ? turn.line.jp : (turn.accepts[0]?.utterance.jp ?? ''));
    id = turn.speaker === 'partner' ? turn.next : (turn.accepts[0]?.next ?? null);
  }
  return lines.join('\n');
}

test.each(scenes)('%s is sound whichever way it goes', (_id, template) => {
  const others = scenarios.filter((s) => s.id !== template.id).flatMap((s) => s.introduces.map((chunk) => chunk.id));
  for (const scene of everyVersion(template)) {
    expect(scenarioProblems(scene, others)).toEqual([]);
    expect(JSON.stringify(scene)).not.toMatch(/<(?!said)[A-Za-z]|undefined/i);
    for (const { jp, romaji } of utterances(scene)) {
      expect([jp, sounds(romaji ?? '')]).toEqual([jp, sounds(kanaToRomaji(rubyToReading(jp).replace(/[^\p{L}]/gu, '')))]);
    }
  }
});

test.each(scenes)('%s takes every answer it lists, in every version', (_id, template) => {
  const seen = new Set<string>();
  for (const scene of everyVersion(template)) {
    for (const turn of scene.turns) {
      if (turn.speaker !== 'learner') continue;
      for (const { utterance, quality } of turn.accepts) {
        const said = rubyToPlain(utterance.jp);
        const key = `${turn.id} ${said} ${turn.keys?.join()}`;
        if (seen.has(key)) continue;
        seen.add(key);
        expect([turn.id, said, judge(turn, said).outcome]).toEqual([turn.id, said, quality]);
      }
    }
    for (const drill of scene.recalls ?? []) {
      for (const { jp } of [drill.target, ...(drill.alternatives ?? [])]) {
        if (seen.has(drill.id + jp)) continue;
        seen.add(drill.id + jp);
        expect([drill.id, jp, judgeDrill(drill, rubyToPlain(jp)).outcome]).toEqual([drill.id, jp, 'natural']);
      }
    }
  }
});

test.each(scenes)('%s is never the same twice running, and every part of it is used', (_id, template) => {
  const plays = Array.from({ length: 12 }, (_, i) => vary(template, i));
  for (let i = 1; i < plays.length; i++) expect(heard(plays[i] as Scenario)).not.toBe(heard(plays[i - 1] as Scenario));
  expect(new Set(plays.map(heard)).size).toBeGreaterThanOrEqual(9);
  const reached = new Set(everyVersion(template).flatMap((scene) => scene.turns.map((turn) => turn.id)));
  expect(template.turns.map((turn) => turn.id).filter((id) => !reached.has(id))).toEqual([]);
  expect(template.twists.length).toBeGreaterThanOrEqual(3);
  // A conversation, not a quiz question, and short enough for a session.
  for (const scene of plays) {
    for (const start of [scene.startTurnId, ...scene.twists.map((t) => t.startTurnId)]) {
      expect(answersLeft(scene, start)).toBeGreaterThanOrEqual(2);
      expect(answersLeft(scene, start)).toBeLessThanOrEqual(13);
    }
  }
  // Two situations at least to say each phrase in from nothing.
  for (const chunk of template.introduces) {
    expect([chunk.id, (template.recalls ?? []).filter((r) => r.chunkIds.includes(chunk.id)).length >= 2]).toEqual([chunk.id, true]);
  }
});

test.each(scenes)('%s has a turn that only listening can answer, and does not give it away', (_id, template) => {
  const listening = everyVersion(template).flatMap((scene) => scene.turns.flatMap((t) => (t.speaker === 'learner' && t.keys ? [{ ...t, scene }] : [])));
  // A beginners' scene may be all saying: there is nothing to catch in “thank you”.
  if (catalog.find((s) => s.id === template.id)?.level) expect(listening.length).toBeGreaterThan(0);
  for (const turn of listening) {
    const before = turn.scene.turns.filter((t) => t.speaker === 'partner');
    for (const key of turn.keys ?? []) {
      expect(turn.intent).not.toContain(rubyToPlain(key));
      expect(before.some((t) => t.speaker === 'partner' && t.line.jp.includes(key))).toBe(true);
    }
    // The right sentence with another detail in it is not what they said.
    const [key] = turn.keys ?? [];
    const other = turn.decoys?.find((decoy) => !key?.includes(decoy) && !decoy.includes(key ?? ''));
    const model = turn.accepts[0]?.utterance.jp;
    if (key && other && model) expect([turn.id, other, ['missed', 'close']]).toEqual([turn.id, other, expect.arrayContaining([judge(turn, rubyToPlain(model.replace(key, other))).outcome])]);
  }
});

test('a play can be made again exactly, and each value comes round before any repeats', () => {
  for (const template of templates) {
    expect(vary(template, 7)).toEqual(vary(template, 7));
    for (const slot of template.slots ?? []) {
      const size = slot.values.length;
      for (let round = 0; round < 4; round++) {
        const values = Array.from({ length: size }, (_, i) => pickValue(slot, round * size + i));
        expect(new Set(values).size).toBe(size);
      }
    }
  }
});

test('her own name is used where a scene asks for one', () => {
  const scene = playScene('making-friends', 0, 'サラ') as Scenario;
  expect(JSON.stringify(scene)).toContain('サラです');
  expect(JSON.stringify(scene)).not.toContain('アレックス');
  const turn = scene.turns.find((t) => t.id === 'name');
  if (turn?.speaker !== 'learner') throw new Error('expected the learner');
  expect(judge(turn, 'サラです').outcome).toBe('natural');
});

test('the first run takes every answer it lists', () => {
  for (const { drill } of situations) {
    for (const { jp, romaji } of [drill.target, ...(drill.alternatives ?? [])]) {
      expect([jp, judgeDrill(drill, rubyToPlain(jp)).outcome]).toEqual([jp, 'natural']);
      expect(sounds(romaji ?? '')).toBe(sounds(kanaToRomaji(rubyToReading(jp).replace(/[^\p{L}]/gu, ''))));
    }
  }
  expect(situations.map((s) => s.level)).toEqual([1, 1, 2, 2, 3, 3]);
});
