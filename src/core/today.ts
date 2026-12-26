/**
 * The daily session: about eight minutes, mostly out loud. It opens with something she can say at
 * once, brings back what is due, gets the next new thing ready, and ends in a conversation.
 *
 * Plain data in, plain data out. The same progress on the same day gives the same session.
 */
import { rubyToPlain } from './ruby.js';
import { drillMode } from './drills.js';
import { dueChunks, localDate } from './progress.js';
import { isTaught, supportOf } from './support.js';
import { hash, seeded, shuffled } from './variation.js';
import type { ChunkId, Scenario, ScenarioId, ScenarioSummary, SentenceDrill, SpeechOutcome, Timestamp, UserProgress } from './types.js';

export type Why =
  /** Due today. */
  | 'review'
  /** Met for the first time, or on the way to it. */
  | 'new'
  /** Not due yet: keeps an easy day from being an empty one. */
  | 'extra';

export type Step =
  /** `blind`: the words stay hidden until the line has been said back. */
  | { kind: 'drill'; sceneId: ScenarioId; drill: SentenceDrill; why: Why; blind?: boolean }
  | { kind: 'talk'; sceneId: ScenarioId; twistId?: string; why: 'new' | 'again' };

export interface Session {
  steps: Step[];
  minutes: number;
  /** How many phrases it brings back. */
  reviews: number;
}

export const SESSION_MINUTES = 8;
const DRILL_SECONDS = 25;
const ANSWER_SECONDS = 22;
const TALK_SECONDS = 30;
/** More than this many due, and there is nothing new until they are down. */
const TOO_MANY_DUE = 12;
/**
 * The more phrases she knows, the more fall due on an ordinary day, and that alone mustn't close the
 * road. So a new place still opens for every few days practised, unless she is just back from a break:
 * then it waits until she has practised on a few days of the last fortnight.
 */
const DAYS_A_PLACE = 4;
const BACK_IN_STEP = 5;
export const MAX_REVIEWS = 12;
const DAY = 86_400_000;
const MAX_BY_EAR = 5;
/** Shorter lines, such as はい？, are nothing to train an ear on. */
const MIN_BY_EAR = 6;

/**
 * Scenes in the order she meets them: from where the first run put her, then the easier ones. The
 * beginners' chapter is level 0: first for someone who starts there, and last for anyone past it.
 */
export function path(catalog: ScenarioSummary[], level = 0): ScenarioId[] {
  const easier = catalog.filter((s) => s.level < level);
  return [...catalog.filter((s) => s.level >= level), ...easier.filter((s) => s.level > 0), ...easier.filter((s) => s.level === 0)].map((s) => s.id);
}

/**
 * The level her path starts at. Without a first run to go by, someone who has already practised beyond
 * the basics is past them, and a new learner starts there.
 */
export function startLevel(progress: UserProgress, catalog: ScenarioSummary[]): 0 | 1 | 2 | 3 | 4 {
  if (progress.placement) return progress.placement.level;
  const played = catalog.filter((s) => progress.scenarios[s.id]);
  if (played.length) return played.some((s) => s.level > 0) ? 1 : 0;
  return progress.days.length ? 1 : 0;
}

export interface NextTalk {
  sceneId: ScenarioId;
  twistId?: string;
  why: 'new' | 'again';
}

/**
 * Today's conversation. A scene is met one day and comes back another day with a twist, before the
 * next one opens. Once all are met, the one left longest comes round, with twists not yet done first.
 */
export function nextTalk(progress: UserProgress, scenarios: Scenario[], catalog: ScenarioSummary[], now: Timestamp, not: ScenarioId[] = []): NextTalk | null {
  const today = localDate(now);
  const played = (id: ScenarioId) => progress.scenarios[id];
  const level = startLevel(progress, catalog);
  const basics = new Set(catalog.filter((s) => s.level === 0).map((s) => s.id));
  // Past the basics, they are hers to open: the day's session never sends her back to begin them.
  const order = path(catalog, level).filter((id) => !not.includes(id) && scenarios.some((s) => s.id === id) && (level === 0 || !basics.has(id) || played(id)));
  const again = (id: ScenarioId): NextTalk => {
    const done = played(id)?.finishedTwistIds ?? [];
    const plays = played(id)?.plays ?? 0;
    const twists = scenarios.find((s) => s.id === id)?.twists ?? [];
    const fresh = twists.find((twist) => !done.includes(twist.id));
    // All done: the plain scene and its twists take turns, each in a new version.
    const turn = plays % (twists.length + 1);
    const twist = fresh ?? (turn ? twists[turn - 1] : undefined);
    return { sceneId: id, ...(twist ? { twistId: twist.id } : {}), why: 'again' };
  };
  const met = order.filter((id) => played(id)).sort((a, b) => (played(a)?.lastPlayedAt ?? 0) - (played(b)?.lastPlayedAt ?? 0));
  const rested = met.filter((id) => localDate(played(id)?.lastPlayedAt ?? 0) !== today);
  // Still on the basics: the next of them comes before anything else, however much she has done elsewhere.
  // Only for someone who said so: a level guessed from what she has played leaves the usual order.
  const step = progress.placement?.level === 0 ? order.find((id) => basics.has(id) && !played(id)) : undefined;
  if (step) return { sceneId: step, why: 'new' };
  // A beginners' scene is a few words: it doesn't hold the next one back for a second day.
  const once = rested.find((id) => !basics.has(id) && (played(id)?.plays ?? 0) < 2);
  if (once) return again(once);
  const unmet = order.find((id) => !played(id));
  const due = dueChunks(progress, now).length;
  const slow = progress.days.length >= Object.keys(progress.scenarios).length * DAYS_A_PLACE;
  const fortnight = localDate(now - 14 * DAY);
  const steady = progress.days.filter((day) => day.date > fortnight && day.date < today).length >= BACK_IN_STEP;
  const room = due <= TOO_MANY_DUE || (slow && steady);
  if (unmet && (room || !met.length)) return { sceneId: unmet, why: 'new' };
  const back = rested[0] ?? met[0];
  return back ? again(back) : unmet ? { sceneId: unmet, why: 'new' } : null;
}

/** How many times she speaks in a conversation, if every answer is the model one. */
function answersIn(scene: Scenario, twistId?: string): number {
  let id = scene.twists.find((t) => t.id === twistId)?.startTurnId ?? scene.startTurnId;
  let count = 0;
  for (let i = 0; i < 60; i++) {
    const turn = scene.turns.find((t) => t.id === id);
    if (!turn) break;
    if (turn.speaker === 'learner') count++;
    const next = turn.speaker === 'learner' ? turn.accepts[0]?.next : turn.next;
    if (!next) break;
    id = next;
  }
  return count;
}

export interface SessionInput {
  progress: UserProgress;
  /** As they go today: already varied. */
  scenarios: Scenario[];
  catalog: ScenarioSummary[];
  now: Timestamp;
  minutes?: number;
  /** Changes which situations come up, so a second session in a day isn't the first again. */
  seed?: number;
}

export function buildSession({ progress, scenarios, catalog, now, minutes = SESSION_MINUTES, seed = 0 }: SessionInput): Session {
  const random = seeded(seed + hash(localDate(now)));
  const budget = minutes * 60;
  const sceneOf = (id: ScenarioId) => scenarios.find((s) => s.id === id);
  const home = new Map(scenarios.flatMap((s) => s.introduces.map((c) => [c.id, s] as const)));
  const used = new Set<string>();

  /** A drill for one chunk, as hard as she is ready for. */
  const drillFor = (id: ChunkId): Step | null => {
    const scene = home.get(id);
    if (!scene) return null;
    const mine = (drills: SentenceDrill[] = []) =>
      shuffled(drills.filter((d) => d.chunkIds.includes(id) && !used.has(`${scene.id}/${d.id}`)), random);
    const said = progress.mastery[id]?.speak;
    // The last try didn't come out: put it together once more before saying it cold.
    const shaky = !!said && said.streak === 0 && said.attempts > 0;
    const unaided = [...mine(scene.recalls), ...mine(scene.drills.filter((d) => d.kind === 'respond'))];
    const led = mine(scene.drills.filter((d) => d.kind === 'swap' || d.kind === 'shadow'));
    const drill = (shaky ? [...led, ...unaided] : [...unaided, ...led])[0] ?? mine(scene.drills)[0];
    if (!drill) return null;
    used.add(`${scene.id}/${drill.id}`);
    return { kind: 'drill', sceneId: scene.id, drill, why: 'review' };
  };

  const talk = nextTalk(progress, scenarios, catalog, now);
  const scene = talk && sceneOf(talk.sceneId);
  const talkTime = (next: NextTalk) => {
    const s = sceneOf(next.sceneId);
    return s ? TALK_SECONDS + answersIn(s, next.twistId) * ANSWER_SECONDS : 0;
  };
  let left = budget - (talk ? talkTime(talk) : 0);

  // Getting ready for the conversation: each chunk she hasn't said yet, heard and copied, then used.
  const ready: Step[] = [];
  if (scene) {
    const basics = new Set(catalog.filter((s) => s.level === 0).map((s) => s.id));
    const borrowed = scene.reviews.filter((id) => basics.has(home.get(id)?.id ?? scene.id));
    const unsaid = [...scene.introduces.map((c) => c.id), ...borrowed].filter((id) => !progress.mastery[id]?.speak);
    for (const id of unsaid) {
      const led = scene.drills.filter((d) => d.chunkIds.includes(id));
      const [first] = [...led].sort((a, b) => order(a) - order(b));
      const [then] = (scene.recalls ?? []).filter((d) => d.chunkIds.includes(id));
      // Copied already: it is only to be used.
      for (const drill of isTaught(progress, id) && then ? [then] : [first, then]) {
        if (!drill || used.has(`${scene.id}/${drill.id}`)) continue;
        used.add(`${scene.id}/${drill.id}`);
        ready.push({ kind: 'drill', sceneId: scene.id, drill, why: 'new' });
      }
    }
  }
  left -= ready.length * DRILL_SECONDS;

  // Reviews get at least two places, whatever else is on.
  const room = Math.min(MAX_REVIEWS, Math.max(2, Math.floor(left / DRILL_SECONDS)));
  const reviews = dueChunks(progress, now).flatMap((id) => drillFor(id) ?? []).slice(0, room);
  left -= reviews.length * DRILL_SECONDS;

  const extra: Step[] = [];
  // A light day has time for a second conversation, somewhere she has been.
  const met = Object.keys(progress.scenarios).length;
  let second: NextTalk | null = null;
  if (talk && met > 2) {
    second = nextTalk(progress, scenarios.filter((s) => progress.scenarios[s.id]), catalog, now, [talk.sceneId]);
    if (second && left >= talkTime(second)) left -= talkTime(second);
    else second = null;
  }
  // Then whatever she has gone longest without saying.
  const soonest = Object.entries(progress.mastery)
    .filter(([id, m]) => m.speak && m.speak.dueAt > now && localDate(m.speak.lastPractisedAt) !== localDate(now) && home.has(id))
    .sort(([, a], [, b]) => (a.speak?.lastPractisedAt ?? 0) - (b.speak?.lastPractisedAt ?? 0))
    .map(([id]) => id);
  for (const id of soonest) {
    if (left < DRILL_SECONDS) break;
    const step = drillFor(id);
    if (!step || step.kind !== 'drill') continue;
    extra.push({ ...step, why: 'extra' });
    left -= DRILL_SECONDS;
  }

  // The first days have little to bring back, so the time goes on the place she is about to walk into.
  const around: Step[] = [];
  if (scene) {
    const more = [...(scene.recalls ?? []), ...scene.drills.filter((d) => d.kind !== 'catch')].filter((d) => !used.has(`${scene.id}/${d.id}`));
    const said = shuffled(more, random).map((drill) => ({ kind: 'drill' as const, sceneId: scene.id, drill, why: 'extra' as const }));
    // Lines she was never taught, with no words to see: not for someone being shown the way.
    const heard = supportOf(progress) === 'full' ? [] : byEar(scene, random);
    // Turn about, so that it is never five of the same in a row.
    const pool: Step[] = Array.from({ length: Math.max(said.length, heard.length) }, (_, i) => [heard[i], said[i]]).flatMap((pair) => pair.flatMap((step) => step ?? []));
    around.push(...pool.slice(0, Math.max(0, Math.floor(left / DRILL_SECONDS))));
    left -= around.length * DRILL_SECONDS;
  }

  const talkStep = (next: NextTalk): Step => ({ kind: 'talk', ...next });
  // Something she can say comes first. A brand new learner starts by copying a line.
  const back = [...apart([...reviews, ...extra]), ...(second ? [talkStep(second)] : [])];
  // Still on the basics, today starts with the new thing and what is already hers comes after.
  const first = startLevel(progress, catalog) === 0 && catalog.some((s) => s.level === 0 && s.id === scene?.id);
  const planned = [...(first ? [...ready, ...back] : [...back, ...ready]), ...around, ...(talk ? [talkStep(talk)] : [])];
  const steps = teachFirst(planned, progress, home);
  left -= (steps.length - planned.length) * DRILL_SECONDS;
  // The copying takes time of its own, which comes out of what was only there to fill the visit, and
  // then out of what is being brought back. Two of those always stay.
  let brought = reviews.length;
  for (const why of ['extra', 'review'] as const) {
    for (let i = steps.length - 1; i >= 0 && left < 0 && (why === 'extra' || brought > 2); i--) {
      const step = steps[i];
      if (step?.kind !== 'drill' || step.why !== why) continue;
      steps.splice(i, 1);
      left += DRILL_SECONDS;
      if (why === 'review') brought--;
    }
  }
  return { steps, minutes: Math.max(1, Math.round((budget - left) / 60)), reviews: brought };
}

/**
 * No phrase is asked for before she has heard and copied it. Where a step would, a step that only
 * copies it goes in front.
 */
function teachFirst(steps: Step[], progress: UserProgress, home: Map<ChunkId, Scenario>): Step[] {
  const copied = new Set<ChunkId>();
  return steps.flatMap((step) => {
    if (step.kind !== 'drill' || step.drill.kind === 'catch') return [step];
    const fresh = step.drill.chunkIds.filter((id) => !copied.has(id) && !isTaught(progress, id));
    for (const id of step.drill.chunkIds) copied.add(id);
    if (step.drill.kind === 'shadow') return [step];
    const lessons = fresh.flatMap((id): Step[] => {
      const scene = home.get(id);
      const target = scene?.introduces.find((c) => c.id === id)?.examples[0];
      const shadow = scene?.drills.find((d) => d.kind === 'shadow' && d.chunkIds.includes(id));
      const drill: SentenceDrill | undefined =
        shadow ?? (target && { id: `teach-${id}`, kind: 'shadow', chunkIds: [id], prompt: `A new phrase: “${target.en}” Listen, then say it.`, target });
      return scene && drill ? [{ kind: 'drill', sceneId: scene.id, drill, why: 'new' }] : [];
    });
    return [...lessons, step];
  });
}

/** What the partner might say, by ear, leaving out any line she will have to answer from. */
function byEar(scene: Scenario, random: () => number): Extract<Step, { kind: 'drill' }>[] {
  const listened = new Set(scene.turns.flatMap((t) => (t.speaker === 'learner' && t.keys ? [t.id] : [])));
  const lines = scene.turns.flatMap((t) => (t.speaker === 'partner' && !listened.has(t.next ?? '') && rubyToPlain(t.line.jp).length >= MIN_BY_EAR ? [t.line] : []));
  return shuffled(lines, random)
    .slice(0, MAX_BY_EAR)
    .map((target, i) => ({
      kind: 'drill',
      sceneId: scene.id,
      why: 'extra',
      blind: true,
      drill: { id: `ear-${i}`, kind: 'shadow', chunkIds: [], prompt: 'Say back what you hear.', target },
    }));
}

const ORDER: SentenceDrill['kind'][] = ['shadow', 'swap', 'build', 'respond', 'recall', 'catch'];
const order = (drill: SentenceDrill) => ORDER.indexOf(drill.kind);

/** Keeps two from the same scene from sitting together, where there is another to put between. */
function apart(steps: Step[]): Step[] {
  const rest = [...steps];
  const out: Step[] = [];
  while (rest.length) {
    const i = rest.findIndex((step) => step.sceneId !== out.at(-1)?.sceneId);
    out.push(...rest.splice(Math.max(0, i), 1));
  }
  return out;
}

/** A drill that didn't come out comes back once, a little later and before the conversation. */
export function bringBack(steps: Step[], at: number): Step[] {
  const step = steps[at];
  if (step?.kind !== 'drill' || steps.slice(0, at).some((s) => s.kind === 'drill' && s.drill === step.drill)) return steps;
  const talk = steps.findIndex((s, i) => i > at && s.kind === 'talk');
  const to = Math.min(at + 3, talk === -1 ? steps.length : talk);
  return [...steps.slice(0, to), step, ...steps.slice(to)];
}

/** Whether a step asks her to speak, which nearly all of them should. */
export const speaks = (step: Step) => step.kind === 'talk' || drillMode(step.drill) === 'speak' || step.drill.kind === 'shadow' || step.drill.kind === 'swap';

// ---------------------------------------------------------------------------------------------
// The first run

export interface Tried {
  level: 1 | 2 | 3 | 4;
  outcome: SpeechOutcome | 'skipped';
}

const through = ({ outcome }: Tried) => outcome === 'natural' || outcome === 'understood' || outcome === 'close';

/**
 * Where to start: the first level where something didn't come out. Getting the point across is
 * enough, and one slip in two at a level still passes it, because nerves are not a level.
 */
export function placeLevel(tried: Tried[]): 1 | 2 | 3 | 4 {
  for (const level of [1, 2, 3] as const) {
    const here = tried.filter((t) => t.level === level);
    if (!here.length || here.filter(through).length * 2 < here.length) return level;
  }
  return 4;
}

/** Two in a row that didn't come out is enough: nobody needs to be shown more of what they can't do. */
export const enough = (tried: Tried[]) => tried.length >= 2 && tried.slice(-2).every((t) => !through(t));
