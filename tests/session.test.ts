/* eslint-disable @typescript-eslint/no-non-null-assertion -- every index and lookup here is in range by construction */
import { expect, test } from 'vitest';
import { scenarios } from '../src/content/index.js';
import { judge } from '../src/core/judge.js';
import { answer, answersLeft, currentTurn, next, openHint, rescue, scriptedPartner, startScene } from '../src/core/session.js';

const konbini = scenarios.find((s) => s.id === 'konbini')!;

test('every scene and twist can be played to the end, answering or being rescued', () => {
  for (const scenario of scenarios) {
    for (const twistId of [undefined, ...scenario.twists.map((t) => t.id)]) {
      for (const spoke of [true, false]) {
        let state = startScene(scenario, twistId);
        for (let step = 0; state.turnId !== null; step++) {
          expect(step).toBeLessThan(60);
          const turn = currentTurn(state)!;
          if (turn.speaker === 'partner') state = next(state);
          else if (spoke) state = answer(state, judge(turn, turn.accepts[0]!.utterance.romaji!));
          else state = rescue(state).state;
        }
        expect(state.hintsUsed === 0).toBe(spoke);
      }
    }
  }
});

test('hints open one at a time, and a miss stays on the turn', () => {
  let state = next(startScene(konbini));
  const kinds = [];
  for (let i = 0; i < 4; i++) {
    const opened = openHint(state);
    state = opened.state;
    kinds.push(opened.hint?.kind ?? null);
  }
  expect(kinds).toEqual(['idea', 'chunk', 'first-words', null]);
  const turn = currentTurn(state)!;
  if (turn.speaker !== 'learner') throw new Error('expected the learner');
  const missed = answer(state, judge(turn, '駅はどこですか'));
  expect(missed).toMatchObject({ turnId: state.turnId, misses: 1 });
});

test('the scripted partner moves on, or asks again', async () => {
  const turn = konbini.turns.find((t) => t.id === 'answer-heat')!;
  if (turn.speaker !== 'learner') throw new Error('expected the learner');
  const ask = (transcript: string) =>
    scriptedPartner.reply({ scenario: konbini, turn, heard: { guesses: [{ transcript }] }, signal: new AbortController().signal });
  await expect(ask('はい、お願いします')).resolves.toMatchObject({ next: { id: 'ask-bag' } });
  await expect(ask('駅はどこですか')).resolves.toMatchObject({ next: { id: 'ask-heat' } });
});

test('the answers still to give fall to none by the end', () => {
  for (const scenario of scenarios) {
    for (const start of [scenario.startTurnId, ...scenario.twists.map((t) => t.startTurnId)]) expect(answersLeft(scenario, start)).toBeGreaterThan(0);
  }
  expect(answersLeft(konbini, null)).toBe(0);
});
