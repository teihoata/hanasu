/** Judging the warm-up drills, and the steps of listen-first practice. */
import { NATURAL_RATE, SLOW_RATE } from './audio.js';
import { judge, type JudgeOptions } from './judge.js';
import type { HeardSpeech } from './ports.js';
import type { AcceptedResponse, PracticeMode, Scenario, SentenceDrill, SpeechEvaluation, Utterance } from './types.js';

/** Which of the three skills a drill counts towards. Saying along with a voice is ear work. */
export function drillMode(drill: SentenceDrill): PracticeMode {
  if (drill.kind === 'build' || drill.kind === 'swap') return 'form';
  return drill.kind === 'respond' || drill.kind === 'recall' ? 'speak' : 'listen';
}

/** Everything that may be said for this drill, the target first. */
export function drillAnswers(drill: SentenceDrill): AcceptedResponse[] {
  const others = [...(drill.kind === 'respond' ? drill.alternatives : []), ...(drill.alternatives ?? [])];
  return [drill.target, ...others].map((utterance, i) => ({
    id: i === 0 ? 'target' : `alternative-${i}`,
    utterance,
    register: 'polite',
    quality: 'natural',
    chunkIds: drill.chunkIds,
    next: null,
  }));
}

/** For every drill that is answered in Japanese, spoken, typed or from tiles. */
export function judgeDrill(drill: SentenceDrill, speech: HeardSpeech | string, options: JudgeOptions = {}): SpeechEvaluation {
  return judge({ accepts: drillAnswers(drill) }, speech, options);
}

export type ListenStep =
  /** Play the line. The text stays hidden. */
  | { kind: 'play'; rate: number }
  /** The learner says it back. */
  | { kind: 'speak' }
  /** Only now show the text and the meaning. */
  | { kind: 'reveal' };

export const LISTEN_STEPS: ListenStep[] = [
  { kind: 'play', rate: NATURAL_RATE },
  { kind: 'play', rate: SLOW_RATE },
  { kind: 'speak' },
  { kind: 'reveal' },
];

/** The lines worth training the ear on: everything the partner may say, then the shadowing targets. */
export function listeningLines(scenario: Scenario): Utterance[] {
  const lines = [
    ...scenario.turns.flatMap((turn) => (turn.speaker === 'partner' ? [turn.line, ...(turn.variants ?? [])] : [])),
    ...scenario.drills.flatMap((drill) => (drill.kind === 'shadow' ? [drill.target] : [])),
  ];
  return [...new Map(lines.map((line) => [line.jp, line])).values()];
}
