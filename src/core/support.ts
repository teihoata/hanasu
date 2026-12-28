/**
 * How much help she gets, phrase by phrase. A phrase is a chunk, or for the odd answer that has none,
 * the turn that asks for it. Help fades as it comes out right, and comes back at once when it doesn't.
 * Nothing is asked for before it has been heard and copied: until then the full answer is on screen.
 */
import { rubyPieces, rubyToPlain } from './ruby.js';
import type { HelpStage, Pace, RubyText, SpeechOutcome, SupportLevel, Timestamp, UserProgress } from './types.js';

/** Anything else a saved file holds, or nothing, is the usual pace. */
export const paceOf = (progress: UserProgress): Pace => {
  const { pace } = progress.settings;
  return pace === 'gentle' || pace === 'quick' ? pace : 'steady';
};

/** Said this many times at one stage, a phrase moves on to the next. */
export const TO_MOVE_ON: Record<Pace, 1 | 2 | 3> = { gentle: 3, steady: 2, quick: 1 };

/** Absent means a learner from before there was a choice: she keeps the game as it was. */
export const supportOf = (progress: UserProgress): SupportLevel => progress.settings.support ?? 'none';

/** Whether she has heard and copied it, or said it before help was tracked. */
export function isTaught(progress: UserProgress, key: string): boolean {
  const known = progress.mastery[key];
  return !!progress.help?.[key] || !!known?.speak?.successes || !!known?.form?.successes;
}

/** Where a phrase stands. Ones known from before help was tracked start part of the way along. */
function stageOf(progress: UserProgress, key: string): HelpStage {
  const tracked = progress.help?.[key];
  if (tracked) return tracked.stage;
  return (progress.mastery[key]?.speak?.streak ?? 0) >= 3 ? 2 : 1;
}

/** The help an answer made of these phrases gets now. 0 is the whole answer, 3 is none of it. */
export function helpStage(progress: UserProgress, keys: string[]): HelpStage {
  if (!keys.length) return 3;
  if (keys.some((key) => !isTaught(progress, key))) return 0;
  const level = supportOf(progress);
  if (level === 'none') return 3;
  const stage = Math.min(...keys.map((key) => stageOf(progress, key))) as HelpStage;
  return level === 'some' ? (Math.max(2, stage) as HelpStage) : stage;
}

export interface Helped {
  keys: string[];
  /** The stage that was on screen. */
  stage: HelpStage;
  /** She asked to be shown. */
  shown: boolean;
}

/** What one answer does to the help its phrases get next time. */
export function stepHelp(progress: UserProgress, { keys, stage: used, shown }: Helped, outcome: SpeechOutcome): UserProgress {
  if (outcome === 'unheard' || !keys.length) return progress;
  const right = outcome === 'natural' || outcome === 'understood';
  const help = { ...progress.help };
  for (const key of new Set(keys)) {
    const taught = isTaught(progress, key);
    // Not copied yet: there is nothing to keep until it has come out.
    if (!taught && !right && outcome !== 'close') continue;
    const before = help[key] ?? { stage: taught ? stageOf(progress, key) : used, good: 0 };
    if (shown || outcome === 'missed') {
      // Back a step, so there is more to lean on next time.
      help[key] = { stage: Math.max(0, Math.min(before.stage, used) - 1) as HelpStage, good: 0 };
    } else if (right && used >= before.stage) {
      const good = used === before.stage ? before.good + 1 : 1;
      help[key] = good >= TO_MOVE_ON[paceOf(progress)] && used < 3 ? { stage: (used + 1) as HelpStage, good: 0 } : { stage: used, good };
    } else help[key] = before;
  }
  return { ...progress, help };
}

/**
 * “I am still learning the basics”: First steps opens at the top of her path, and every phrase is
 * shown in full again before it fades. Nothing she has done is lost.
 */
export function toBasics(progress: UserProgress, at: Timestamp): UserProgress {
  const known = [...Object.keys(progress.help ?? {}), ...Object.keys(progress.mastery).filter((key) => isTaught(progress, key))];
  const level = progress.placement?.level;
  const before = level || progress.placement?.before;
  return {
    ...progress,
    settings: { ...progress.settings, support: 'full', romaji: true },
    placement: { at, level: 0, ...(before ? { before } : {}) },
    help: Object.fromEntries(known.map((key) => [key, { stage: 0, good: 0 }])),
  };
}

/** Off the basics again, back to where she was. */
export function pastBasics(progress: UserProgress, at: Timestamp): UserProgress {
  return { ...progress, placement: { at, level: progress.placement?.before ?? 1 } };
}

interface Word {
  text: RubyText;
  plain: string;
  /** Punctuation and spaces are never blanked. */
  mark: boolean;
}

function words(text: RubyText): Word[] {
  const segmenter = new Intl.Segmenter('ja', { granularity: 'word' });
  return rubyPieces(text).flatMap((piece) =>
    piece.reading
      ? [{ text: `{${piece.base}|${piece.reading}}`, plain: piece.base, mark: false }]
      : [...segmenter.segment(piece.base)].map(({ segment }) => ({ text: segment, plain: segment, mark: /^[\s\p{P}]+$/u.test(segment) })),
  );
}

export const BLANK = '＿＿';

/**
 * The answer with a gap where the phrase being learnt goes: the fixed words of its frame. Where that
 * would leave nothing, or the frame isn't in it, the second half is left out instead.
 */
export function withGap(text: RubyText, frames: RubyText[] = []): RubyText {
  const all = words(text);
  const said = all.filter((word) => !word.mark);
  const only = said.length === 1 ? said[0] : undefined;
  if (only) {
    // One word: its first sound is the way in.
    return all.map((word) => (word === only ? `${[...rubyToPlain(word.text)][0] ?? ''}${BLANK}` : word.text)).join('');
  }
  const plain = said.map((word) => word.plain).join('');
  const fixed = frames
    .flatMap((frame) => rubyToPlain(frame).split(/[〜、。？！…\s]+/u))
    .filter((part) => part && plain.includes(part))
    .sort((a, b) => b.length - a.length)[0];
  let hidden = new Set<Word>();
  if (fixed) {
    const from = plain.indexOf(fixed);
    let at = 0;
    for (const word of said) {
      if (at < from + fixed.length && at + word.plain.length > from) hidden.add(word);
      at += word.plain.length;
    }
  }
  if (!hidden.size || hidden.size === said.length) hidden = new Set(said.slice(Math.ceil(said.length / 2)));
  let out = '';
  let open = false;
  for (const word of all) {
    if (hidden.has(word)) {
      if (!open) out += BLANK;
      open = true;
    } else {
      out += word.text;
      open = false;
    }
  }
  return out;
}
