/* eslint-disable @typescript-eslint/no-non-null-assertion -- steps are looked up by an index that was just found */
import { expect, test } from 'vitest';
import { catalog } from '../src/content/catalog.js';
import { scenarios } from '../src/content/index.js';
import { drillMode } from '../src/core/drills.js';
import { exportProgress, localDate, newProgress, parseProgress, recordAttempt, recordPractice, recordScene } from '../src/core/progress.js';
import { bringBack, buildSession, enough, nextTalk, path, placeLevel, speaks, type Session, type Tried } from '../src/core/today.js';
import type { SpeechOutcome, UserProgress } from '../src/core/types.js';
import { seeded } from '../src/core/variation.js';
import { planToday } from '../src/web/game/today.js';

const DAY = 86_400_000;
const start = new Date(2027, 0, 4, 18).getTime();

/** Goes through a session as a learner who gets most things right, and answers for the talk's chunks. */
function live(progress: UserProgress, session: Session, at: number, random: () => number, spoken = true): UserProgress {
  const outcome = (): SpeechOutcome => (random() < 0.8 ? 'natural' : random() < 0.5 ? 'close' : 'missed');
  let now = progress;
  for (const step of session.steps) {
    if (step.kind === 'drill') {
      const mode = drillMode(step.drill);
      now = recordAttempt(now, { chunkIds: step.drill.chunkIds, mode: mode === 'speak' && !spoken ? 'form' : mode, outcome: outcome(), at });
    } else {
      const scene = scenarios.find((s) => s.id === step.sceneId)!;
      for (const turn of scene.turns) {
        if (turn.speaker === 'learner') now = recordAttempt(now, { chunkIds: turn.accepts[0]!.chunkIds, mode: spoken ? 'speak' : 'form', outcome: outcome(), at });
      }
      now = recordScene(now, { id: step.sceneId, twistId: step.twistId, hintsUsed: 0, at });
    }
  }
  return recordPractice(now, { at, sentencesSpoken: session.steps.length, practiceMs: 480_000, session: true });
}

test('ninety days: about eight minutes, speaking first, never empty, and always somewhere new to go', () => {
  const random = seeded(7);
  let progress = newProgress(start);
  const talks: string[] = [];
  let previous = '';
  for (let day = 0; day < 90; day++) {
    // A day off now and then.
    if (day % 9 === 8) continue;
    const at = start + day * DAY;
    const session = planToday(progress, at);
    const what = `day ${day}`;
    expect([what, session.steps.length >= 4]).toEqual([what, true]);
    expect([what, session.minutes >= 7 && session.minutes <= 9]).toEqual([what, true]);
    expect([what, speaks(session.steps[0]!)]).toEqual([what, true]);
    expect([what, session.steps.at(-1)!.kind]).toEqual([what, 'talk']);
    const drills = session.steps.flatMap((s) => (s.kind === 'drill' ? [`${s.sceneId}/${s.drill.id}`] : []));
    expect(new Set(drills).size).toBe(drills.length);
    // Nearly all of it is out loud.
    expect(session.steps.filter(speaks).length / session.steps.length).toBeGreaterThan(0.6);
    const today = JSON.stringify(session.steps);
    expect(today).not.toBe(previous);
    previous = today;
    talks.push(session.steps.flatMap((s) => (s.kind === 'talk' ? [`${s.sceneId}/${s.twistId ?? ''}`] : [])).at(-1)!);
    progress = live(progress, session, at, random);
  }
  // Months of places: well over half are met, and some are still to come. tests/months.test.ts goes on.
  expect(Object.keys(progress.scenarios).length).toBeGreaterThanOrEqual(18);
  for (let i = 1; i < talks.length; i++) expect(talks[i]).not.toBe(talks[i - 1]);
}, 30_000);

test('a brand new learner is speaking from the first step, and ends in a conversation', () => {
  const session = buildSession({ progress: newProgress(start), scenarios, catalog, now: start });
  expect(session.reviews).toBe(0);
  expect(session.steps[0]).toMatchObject({ kind: 'drill', why: 'new', sceneId: 'konbini' });
  expect(speaks(session.steps[0]!)).toBe(true);
  expect(session.steps.at(-1)).toMatchObject({ kind: 'talk', sceneId: 'konbini', why: 'new' });
});

test('the next day brings back what was said, and the same place with a twist', () => {
  const first = planToday(newProgress(start), start);
  const progress = live(newProgress(start), first, start, () => 0);
  const second = planToday(progress, start + DAY);
  expect(second.reviews).toBeGreaterThan(0);
  expect(second.steps[0]).toMatchObject({ kind: 'drill', why: 'review' });
  expect(second.steps.at(-1)).toMatchObject({ kind: 'talk', sceneId: 'konbini', twistId: scenarios.find((s) => s.id === 'konbini')!.twists[0]!.id, why: 'again' });
});

test('after a month away it is still one short session, with nothing new on top', () => {
  const random = seeded(3);
  let progress = newProgress(start);
  for (let day = 0; day < 20; day++) progress = live(progress, planToday(progress, start + day * DAY), start + day * DAY, random);
  const back = planToday(progress, start + 60 * DAY);
  expect(back.minutes).toBeLessThanOrEqual(10);
  expect(back.steps.every((step) => step.why !== 'new')).toBe(true);
});

test('a big pile of reviews slows new places down but never shuts the road', () => {
  const day = (n: number) => ({ date: localDate(start - n * DAY), sentencesSpoken: 12, practiceMs: 480_000, sessions: 1 });
  const met = path(catalog).slice(0, 5);
  const chunks = scenarios.flatMap((s) => (met.includes(s.id) ? s.introduces.map((c) => c.id) : []));
  const stats = { attempts: 3, successes: 2, streak: 1, intervalDays: 1, ease: 2, lastPractisedAt: start - 3 * DAY, dueAt: start - 2 * DAY };
  const behind = (days: number[]): UserProgress => ({
    ...newProgress(start),
    scenarios: Object.fromEntries(met.map((id) => [id, { plays: 2, stamps: 1 as const, finishedTwistIds: [], lastPlayedAt: start - 3 * DAY }])),
    mastery: Object.fromEntries(chunks.map((id) => [id, { speak: stats }])),
    days: days.map(day).sort((a, b) => a.date.localeCompare(b.date)),
  });
  const upTo = (n: number, from = 1) => Array.from({ length: n }, (_, i) => i + from);
  expect(chunks.length).toBeGreaterThan(12);
  expect(nextTalk(behind(upTo(10)), scenarios, catalog, start)?.why).toBe('again');
  expect(nextTalk(behind(upTo(20)), scenarios, catalog, start)?.why).toBe('new');
  // Just back from a month off, with the same twenty days behind her.
  expect(nextTalk(behind(upTo(20, 30)), scenarios, catalog, start)?.why).toBe('again');
});

test('progress saved with twelve places opens the new ones and loses nothing', () => {
  const old = ['konbini', 'cafe', 'train-station', 'directions', 'restaurant', 'izakaya', 'shopping', 'daily-chat', 'making-friends', 'travel', 'clinic', 'phone-call'] as const;
  const saved: UserProgress = {
    ...newProgress(start - 60 * DAY),
    scenarios: Object.fromEntries(old.map((id) => [id, { plays: 4, stamps: 3 as const, finishedTwistIds: scenarios.find((s) => s.id === id)!.twists.map((t) => t.id), lastPlayedAt: start - DAY }])),
    days: [{ date: localDate(start - DAY), sentencesSpoken: 20, practiceMs: 480_000, sessions: 1 }],
  };
  const progress = parseProgress(exportProgress(saved));
  expect(progress).toEqual(saved);
  expect(planToday(progress, start).steps.at(-1)).toMatchObject({ kind: 'talk', sceneId: 'taxi', why: 'new' });
});

test('typing every answer keeps the path going', () => {
  const random = seeded(5);
  let progress = newProgress(start);
  for (let day = 0; day < 30; day++) {
    const at = start + day * DAY;
    const session = planToday(progress, at);
    expect(session.steps.length).toBeGreaterThan(3);
    progress = live(progress, session, at, random, false);
  }
  expect(Object.keys(progress.scenarios).length).toBeGreaterThan(8);
  expect(progress.unprompted).toEqual({});
});

test('a second round the same day is short and different', () => {
  const first = planToday(newProgress(start), start);
  const progress = live(newProgress(start), first, start, () => 0);
  const second = planToday(progress, start + 3_600_000);
  expect(second.sessions).toBe(1);
  expect(second.steps.length).toBeGreaterThan(0);
  expect(JSON.stringify(second.steps)).not.toBe(JSON.stringify(first.steps));
});

test('the path starts where the first run put her, and the easier places come after', () => {
  expect(path(catalog)[0]).toBe('konbini');
  const placed = { ...newProgress(start), placement: { at: start, level: 3 as const } };
  expect(catalog.find((s) => s.id === nextTalk(placed, scenarios, catalog, start)?.sceneId)?.level).toBe(3);
  expect([...path(catalog, 3)].sort()).toEqual([...path(catalog)].sort());
});

test('a miss comes back once, before the conversation', () => {
  const { steps } = buildSession({ progress: newProgress(start), scenarios, catalog, now: start });
  const again = bringBack(steps, 0);
  expect(again.length).toBe(steps.length + 1);
  const second = again.indexOf(steps[0]!, 1);
  expect(second).toBeGreaterThan(0);
  expect(second).toBeLessThan(again.findIndex((s) => s.kind === 'talk'));
  expect(bringBack(again, second)).toBe(again);
});

test('placement: the first level where the words stop', () => {
  const run = (...outcomes: Tried['outcome'][]): Tried[] => outcomes.map((outcome, i) => ({ level: ([1, 1, 2, 2, 3, 3] as const)[i]!, outcome }));
  expect(placeLevel(run('skipped', 'skipped'))).toBe(1);
  expect(placeLevel(run('natural', 'close', 'missed', 'missed'))).toBe(2);
  expect(placeLevel(run('natural', 'missed', 'natural', 'understood', 'missed', 'missed'))).toBe(3);
  expect(placeLevel(run('natural', 'natural', 'natural', 'natural', 'natural', 'natural'))).toBe(4);
  expect(enough(run('natural', 'missed'))).toBe(false);
  expect(enough(run('missed', 'skipped'))).toBe(true);
});

test('days are counted by the learner’s own clock', () => {
  const late = new Date(2027, 0, 4, 23, 50).getTime();
  const progress = recordPractice(newProgress(late), { at: late, session: true });
  expect(planToday(progress, late).sessions).toBe(1);
  expect(planToday(progress, late + 20 * 60_000).sessions).toBe(0);
  expect(localDate(late)).toBe('2027-01-04');
});
