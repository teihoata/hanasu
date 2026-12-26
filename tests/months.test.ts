/* eslint-disable @typescript-eslint/no-non-null-assertion -- scenes are looked up by ids that came from them */
import { expect, test } from 'vitest';
import { catalog } from '../src/content/catalog.js';
import { scenarios } from '../src/content/index.js';
import { drillMode } from '../src/core/drills.js';
import { newProgress, recordAttempt, recordPractice, recordScene } from '../src/core/progress.js';
import type { ChunkId, SpeechOutcome, UserProgress } from '../src/core/types.js';
import { seeded } from '../src/core/variation.js';
import { planToday } from '../src/web/game/today.js';

const DAY = 86_400_000;
const start = new Date(2027, 0, 4, 18).getTime();
const DAYS = 170;
const places = scenarios.filter((s) => catalog.find((c) => c.id === s.id)?.level);

/** One session a day but for every ninth, by someone who walks each conversation along its first answers. */
function practise(seed: number, improves: boolean) {
  const random = seeded(seed);
  // Past the beginners' chapter: today.test.ts goes through that.
  let progress: UserProgress = { ...newProgress(start), placement: { at: start, level: 1 } };
  const met = new Map<string, number>();
  let lastTwist = 0;
  let minutes = 0;
  const outcome = (ids: ChunkId[]): SpeechOutcome => {
    const known = Math.min(9, ...ids.map((id) => progress.mastery[id]?.speak?.streak ?? 0));
    return random() < 0.8 + (improves ? Math.min(0.15, known * 0.04) : 0) ? 'natural' : random() < 0.5 ? 'close' : 'missed';
  };
  for (let day = 0; day < DAYS; day++) {
    if (day % 9 === 8) continue;
    const at = start + day * DAY;
    const plan = planToday(progress, at);
    minutes = Math.max(minutes, plan.minutes);
    for (const step of plan.steps) {
      if (step.kind === 'drill') {
        progress = recordAttempt(progress, { chunkIds: step.drill.chunkIds, mode: drillMode(step.drill), outcome: outcome(step.drill.chunkIds), at });
        continue;
      }
      const scene = plan.scenes.find((s) => s.id === step.sceneId)!;
      const seen = new Set<string>();
      let id: string | null = scene.twists.find((t) => t.id === step.twistId)?.startTurnId ?? scene.startTurnId;
      while (id && !seen.has(id)) {
        seen.add(id);
        const turn = scene.turns.find((t) => t.id === id)!;
        if (turn.speaker === 'learner') {
          const [first] = turn.accepts;
          progress = recordAttempt(progress, { chunkIds: first!.chunkIds, mode: 'speak', outcome: outcome(first!.chunkIds), at });
          id = first!.next;
        } else id = turn.next;
      }
      if (!met.has(scene.id)) met.set(scene.id, day + 1);
      if (step.twistId && !progress.scenarios[scene.id]?.finishedTwistIds.includes(step.twistId)) lastTwist = day + 1;
      progress = recordScene(progress, { id: scene.id, twistId: step.twistId, hintsUsed: 0, at });
    }
    progress = recordPractice(progress, { at, sentencesSpoken: plan.steps.length, practiceMs: 480_000, session: true });
  }
  const twistsLeft = places.reduce((n, s) => n + s.twists.length - (progress.scenarios[s.id]?.finishedTwistIds.length ?? 0), 0);
  return { met: met.size, lastPlace: Math.max(...met.values()), lastTwist, twistsLeft, minutes };
}

test.each([
  ['who slips one time in five and never gets better', 3, false],
  ['who gets surer with practice', 5, true],
])('someone %s meets a new place for over three months, and a new twist for five', (_who, seed, improves) => {
  const { met, lastPlace, lastTwist, twistsLeft, minutes } = practise(seed, improves);
  expect({ met, twistsLeft, minutes }).toEqual({ met: places.length, twistsLeft: 0, minutes: 8 });
  expect(lastPlace).toBeGreaterThan(90);
  expect(lastPlace).toBeLessThan(115);
  expect(lastTwist).toBeGreaterThan(140);
}, 60_000);
