import { expect, test } from 'vitest';
import { rubyPieces, rubyToPlain, rubyToReading } from '../src/core/ruby.js';
import type { AcceptedResponse, LearnerTurn, Scenario } from '../src/core/types.js';
import { scenarioProblems } from '../src/core/validate.js';

test('furigana markup gives the sentence, its reading and its pieces', () => {
  const line = 'お{弁当|べんとう}、{温|あたた}めますか？';
  expect(rubyToPlain(line)).toBe('お弁当、温めますか？');
  expect(rubyToReading(line)).toBe('おべんとう、あたためますか？');
  expect(rubyPieces('{駅|えき}で')).toEqual([
    { base: '駅', reading: 'えき' },
    { base: 'で', reading: null },
  ]);
});

test.each(['{温|あたた', '温}', '{温}めます', '{|あ}', 'a|b'])('broken markup %s is refused', (line) => {
  expect(() => rubyPieces(line)).toThrow('Broken furigana markup');
});

const ask: LearnerTurn = {
  id: 'ask',
  speaker: 'learner',
  intent: 'Ask for water',
  accepts: [
    { id: 'a', utterance: { jp: 'お{水|みず}ください', en: 'Water, please' }, register: 'polite', quality: 'natural', chunkIds: [], next: null },
  ],
  hints: [{ kind: 'idea', text: 'Name it first' }],
  rescue: { line: { jp: 'お{水|みず}ですね', en: 'Water, right?' }, next: null },
};
const scene: Scenario = {
  id: 'cafe',
  briefing: 'You are thirsty.',
  partner: { name: '{店員|てんいん}', role: 'Waiter', register: 'keigo' },
  introduces: [],
  reviews: [],
  drills: [],
  turns: [ask],
  startTurnId: 'ask',
  twists: [],
};

test('a sound scene has no problems', () => {
  expect(scenarioProblems(scene)).toEqual([]);
});

const [answer] = ask.accepts as [AcceptedResponse];
test.each<[string, Partial<Scenario>, string]>([
  ['a missing turn', { startTurnId: 'nope' }, 'leads to turn "nope"'],
  ['an unreachable turn', { turns: [ask, { ...ask, id: 'lost' }] }, 'turn "lost" can never be reached'],
  [
    'a loop with no way out',
    { turns: [{ id: 'ask', speaker: 'partner', line: { jp: 'はい', en: 'Yes' }, next: 'ask' }] },
    'turn "ask" can never reach the end',
  ],
  ['kanji without a reading', { partner: { ...scene.partner, name: '店員' } }, 'has kanji without a reading'],
  ['an unknown review chunk', { reviews: ['mystery'] }, 'no other scene introduces'],
  ['an undeclared chunk', { turns: [{ ...ask, accepts: [{ ...answer, chunkIds: ['x'] }] }] }, 'neither introduces nor reviews'],
  ['an unexplained second-best answer', { turns: [{ ...ask, accepts: [answer, { ...answer, id: 'b', quality: 'understood' }] }] }, 'needs a note'],
  [
    'tiles that miss the target',
    { drills: [{ id: 'd', kind: 'build', chunkIds: [], prompt: '', target: { jp: 'お{水|みず}ください', en: '' }, tiles: ['お{水|みず}'], extras: [] }] },
    "tiles don't add up",
  ],
])('the checker catches %s', (_name, change, problem) => {
  expect(scenarioProblems({ ...scene, ...change }).join('\n')).toContain(problem);
});
