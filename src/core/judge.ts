/* eslint-disable @typescript-eslint/no-non-null-assertion -- every index and lookup here is in range by construction */
/**
 * Judges an answer without AI: even out the spelling, allow the usual polite and casual variants,
 * take the nearest accepted answer, then line the two up to find the one slip worth mentioning.
 * It judges words, never pronunciation: a recogniser only says which words it heard.
 */
import { buildLexicon, isRomaji, normalize, type Lexicon } from './normalize.js';
import { rubyPieces, rubyToPlain, rubyToReading } from './ruby.js';
import type {
  AcceptedResponse,
  EvaluatedPiece,
  InputMode,
  Register,
  SpeechEvaluation,
  SpeechFeedback,
  SpeechOutcome,
} from './types.js';
import type { HeardSpeech } from './ports.js';

/** Anything with accepted answers: a learner turn, or a drill turned into one. */
export interface Answerable {
  accepts: AcceptedResponse[];
  /** Words that had to be caught from the partner. */
  keys?: string[];
}

export interface JudgeOptions {
  lexicon?: Lexicon;
  inputMode?: InputMode;
  hesitationMs?: number;
}

const PARTICLES: Record<string, string> = {
  は: 'は marks what you are talking about.',
  が: 'が points out the thing itself: what hurts, what you like, what there is.',
  を: 'を marks the thing you act on.',
  に: 'に marks where you are going, or the time something happens.',
  で: 'で marks the means, or the place where something is done.',
  へ: 'へ marks the direction you are heading.',
  と: 'と means “with” or “and”.',
  も: 'も means “too”.',
  の: 'の links two nouns, like “of”.',
  か: 'か turns it into a question.',
  から: 'から means “from” or “since”.',
  まで: 'まで means “as far as” or “until”.',
};
/** Particles people drop in relaxed speech without losing the meaning. */
const DROPPABLE = new Set(['は', 'を', 'が']);

/** Little words people start with. They change nothing, so they are ignored on either side. */
const OPENERS = /^(えっと|ええと|えーと|えーっと|あのー?|あ(?!り|の|つ|さ|し|め|ま|た)|それじゃあ|じゃあ|じゃ|では|まあ|どうも|すみません、?|はい、?|いいえ|いえいえ|いえ(?![でにのをは])|いや|ええ|うん)+/;

function withoutOpener(text: string): string {
  const rest = text.replace(OPENERS, '');
  return rest.length >= 2 ? rest : text;
}

/** Endings that mean the same, one level of formality apart. */
const SAME_ENDINGS: [RegExp, string][] = [
  [/(よ|ね|よね)$/, ''],
  [/おねがいいたします$/, 'おねがいします'],
  [/おねがいできますか$/, 'おねがいします'],
  [/をおねがいします$/, 'おねがいします'],
  [/をください$/, 'ください'],
  [/ください$/, 'おねがいします'],
  [/でございます$/, 'です'],
  [/のです/, 'んです'],
  [/です(けど|けれど)/, 'ですが'],
  [/んです(が)?$/, 'んです'],
  [/でおねがいします$/, 'で'],
  [/(て|で)いただけますか$/, '$1もらえますか'],
  [/ぐらい/, 'くらい'],
  [/じっぷん/, 'じゅっぷん'],
  [/じゃない/, 'ではない'],
  [/じゃありません/, 'ではありません'],
  [/ないです$/, 'ありません'],
  [/([てで])(ます|ません|る)/, '$1い$2'],
];

/** The forms of a sentence that count as the same answer. Includes the sentence itself. */
function variants(text: string): string[] {
  const seen = new Set([text, withoutOpener(text)]);
  for (const form of seen) {
    for (const [ending, instead] of SAME_ENDINGS) {
      const next = form.replace(ending, instead);
      if (next.length >= 2) seen.add(next);
    }
    if (seen.size > 40) break;
  }
  return [...seen];
}

const NEGATIVE = /(ません|ない|なかった|じゃなく|ではなく)/;

function distance(a: string, b: string): number {
  return table(a, b)[a.length]?.[b.length] ?? 0;
}

function table(a: string, b: string): number[][] {
  const rows = Array.from({ length: a.length + 1 }, (_, i) =>
    Array.from({ length: b.length + 1 }, (_, j) => (i === 0 ? j : j === 0 ? i : 0)),
  );
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      const row = rows[i] as number[];
      const above = rows[i - 1] as number[];
      row[j] = Math.min(above[j]! + 1, row[j - 1]! + 1, above[j - 1]! + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
  }
  return rows;
}

export function similarity(a: string, b: string): number {
  const length = Math.max(a.length, b.length);
  return length === 0 ? 1 : 1 - distance(a, b) / length;
}

const SET_PHRASES = /(おねがいします|ください|ですか|です|ますか|ます|ません|から|まで|こんにちは|こんばんは)/;

/** Splits a sentence into the parts worth pointing at: words, particles and set endings. */
export function sentenceParts(jp: string): string[] {
  const parts: string[] = [];
  let afterWord = false;
  for (const piece of rubyPieces(jp)) {
    if (piece.reading) {
      parts.push(piece.reading);
      afterWord = true;
      continue;
    }
    for (const run of piece.base.split(/([\p{Script=Katakana}ー]+)|[\s\p{P}]+/u).filter(Boolean) as string[]) {
      if (/^[\p{Script=Katakana}ー]+$/u.test(run)) {
        parts.push(run);
        afterWord = true;
        continue;
      }
      let rest = run;
      // A particle straight after a word stands on its own.
      const particle = afterWord ? /^(から|まで|[はがをにでへともの])/.exec(rest)?.[0] : undefined;
      if (particle && !/^(です|でした|では|でしょう)/.test(rest)) {
        parts.push(particle);
        rest = rest.slice(particle.length);
      }
      parts.push(...rest.split(SET_PHRASES).filter(Boolean));
      afterWord = false;
    }
  }
  return parts;
}

/** Lines the heard sentence up against the parts of the expected one. */
function align(parts: string[], heard: string): EvaluatedPiece[] {
  const spelled = parts.map((part) => normalize(part));
  const expected = spelled.join('');
  const rows = table(expected, heard);
  const got: string[] = expected.split('').map(() => '');
  let i = expected.length;
  let j = heard.length;
  while (i > 0 || j > 0) {
    const here = rows[i]![j]!;
    if (i > 0 && j > 0 && here === rows[i - 1]![j - 1]! + (expected[i - 1] === heard[j - 1] ? 0 : 1)) {
      got[i - 1] = heard[j - 1]! + got[i - 1]!;
      i--;
      j--;
    } else if (i > 0 && here === rows[i - 1]![j]! + 1) {
      i--;
    } else {
      // Something extra: keep it with the part before it.
      got[Math.max(i - 1, 0)] = heard[j - 1]! + (got[Math.max(i - 1, 0)] ?? '');
      j--;
    }
  }
  let at = 0;
  return spelled.map((part, index) => {
    const said = got.slice(at, at + part.length).join('');
    at += part.length;
    return {
      expected: parts[index]!,
      heard: said || null,
      status: said === part ? 'match' : said ? 'different' : 'missing',
    };
  });
}

/** The single particle slip, if that is all that separates the two sentences. */
function particleSlip(parts: string[], heard: string): { expected: string; heard: string | null } | null {
  for (let i = 0; i < parts.length; i++) {
    const part = parts[i]!;
    if (!(part in PARTICLES)) continue;
    const before = normalize(parts.slice(0, i).join(''));
    const after = normalize(parts.slice(i + 1).join(''));
    if (!heard.startsWith(before) || !heard.endsWith(after) || heard.length < before.length + after.length) continue;
    const middle = heard.slice(before.length, heard.length - after.length);
    if (middle === '') return { expected: part, heard: null };
    // は is often typed or heard as わ: that is spelling, not a slip.
    if (middle !== part && middle in PARTICLES) return { expected: part, heard: middle };
  }
  return null;
}

interface Candidate {
  response: AcceptedResponse;
  heard: string;
  score: number;
  exact: boolean;
  /** Right, but for a です left off the end. */
  clipped: boolean;
  confidence?: number;
  transcript: string;
}

/** What romaji can't tell apart: は and わ, ず and づ, and the ん of 金曜日, which "kinyoubi" runs into the よ. */
function asTyped(kana: string): string {
  return kana.replace(/わ/g, 'は').replace(/づ/g, 'ず').replace(/ぢ/g, 'じ').replace(/に([ゃゅょ])/g, (_, small: string) => `ん${{ ゃ: 'や', ゅ: 'ゆ', ょ: 'よ' }[small] ?? ''}`);
}

function compare(response: AcceptedResponse, transcript: string, lexicon: Lexicon, confidence?: number): Candidate {
  const heard = normalize(transcript, lexicon);
  const reading = normalize(rubyToReading(response.utterance.jp));
  // Recognisers and keyboards may give kanji no lexicon knows, so the written form counts too.
  const targets = new Set([reading, normalize(rubyToPlain(response.utterance.jp), lexicon)]);
  const even = isRomaji(transcript) ? asTyped : (text: string) => text;
  const said = variants(even(heard));
  let score = 0;
  let exact = false;
  let clipped = false;
  for (const target of targets) {
    const forms = variants(even(target));
    const all = new Set(forms);
    if (said.some((form) => all.has(form))) {
      exact = true;
      break;
    }
    if (response.register !== 'casual' && said.some((form) => all.has(`${form}です`))) clipped = true;
    // The first few are the plainest. The rest are for exact matches, and would only slow this down.
    for (const a of forms.slice(0, 5)) for (const b of said.slice(0, 5)) score = Math.max(score, similarity(a, b));
  }
  return { response, heard, score: exact ? 1 : clipped ? 0.99 : score, exact, clipped, confidence, transcript };
}

function lexiconFor(turn: Answerable): Lexicon {
  return buildLexicon(turn.accepts.map((answer) => answer.utterance.jp));
}

export function judge(turn: Answerable, speech: HeardSpeech | string, options: JudgeOptions = {}): SpeechEvaluation {
  const guesses = (typeof speech === 'string' ? [{ transcript: speech }] : speech.guesses).filter(
    (guess) => normalize(guess.transcript) !== '',
  );
  const lexicon = options.lexicon ?? lexiconFor(turn);
  const base = {
    inputMode: options.inputMode ?? 'speech',
    ...(options.hesitationMs === undefined ? {} : { hesitationMs: options.hesitationMs }),
  };

  let best: Candidate | null = null;
  for (const guess of guesses) {
    for (const response of turn.accepts) {
      const candidate = compare(response, guess.transcript, lexicon, guess.confidence);
      if (!best || candidate.score > best.score || (candidate.exact && !best.exact)) best = candidate;
    }
  }
  if (!best) {
    return {
      ...base,
      outcome: 'unheard',
      transcript: '',
      matchedResponseId: null,
      similarity: 0,
      pieces: [],
      feedback: [{ kind: 'missing', message: "I didn't catch that. Try once more, or type it." }],
    };
  }

  const { response, heard, exact, score } = best;
  const parts = sentenceParts(response.utterance.jp);
  const target = normalize(rubyToReading(response.utterance.jp));
  const feedback: SpeechFeedback[] = [];
  let outcome: SpeechOutcome;

  const missedKey = !exact && score >= 0.6 && turn.keys?.some((key) => !heard.includes(normalize(rubyToReading(key))));
  const slip = exact ? null : particleSlip(parts, withoutOpener(heard));
  if (exact) {
    outcome = response.quality;
    if (response.quality === 'understood' && response.note) feedback.push({ kind: 'word', message: response.note });
    else feedback.push({ kind: 'praise', message: praiseFor(response.register) });
  } else if (missedKey) {
    outcome = 'missed';
    feedback.push({ kind: 'word', message: 'A good sentence, but that isn’t what they said. Ask for it again and listen for the detail.' });
  } else if (best.clipped) {
    outcome = 'understood';
    feedback.push({ kind: 'politeness', message: 'Right. Finish with です and it sounds polite.' });
  } else if (slip) {
    const dropped = slip.heard === null && DROPPABLE.has(slip.expected);
    outcome = dropped ? 'understood' : 'close';
    feedback.push({
      kind: 'particle',
      message: dropped
        ? `People often drop ${slip.expected} when chatting. With it, it sounds complete.`
        : `Use ${slip.expected} here${slip.heard ? `, not ${slip.heard}` : ''}. ${PARTICLES[slip.expected]}`,
    });
  } else if (NEGATIVE.test(target) !== NEGATIVE.test(heard)) {
    outcome = 'missed';
    feedback.push({
      kind: 'verb-form',
      message: NEGATIVE.test(target) ? 'That came out as a “yes”. Here you need the “not” form.' : 'That came out as a “not”.',
    });
  } else if (score >= 0.72) {
    outcome = 'close';
    feedback.push(slipFeedback(parts, heard));
  } else {
    outcome = 'missed';
    feedback.push({ kind: 'missing', message: `People would say ${rubyToPlain(response.utterance.jp)}` });
  }

  return {
    ...base,
    outcome,
    transcript: best.transcript,
    matchedResponseId: outcome === 'missed' ? null : response.id,
    similarity: Math.round(score * 1000) / 1000,
    pieces: align(parts, exact ? target : heard),
    feedback,
    ...(best.confidence === undefined ? {} : { confidence: best.confidence }),
  };
}

function praiseFor(register: Register): string {
  if (register === 'casual') return 'Natural, the way friends say it.';
  if (register === 'keigo') return 'Very polite, and spot on.';
  return 'That is just how people say it.';
}

function slipFeedback(parts: string[], heard: string): SpeechFeedback {
  if (parts.length > 1 && parts.every((part) => heard.includes(normalize(part)))) {
    return { kind: 'word-order', message: 'All the right words. Try them in this order.' };
  }
  const off = align(parts, heard).find((piece) => piece.status !== 'match');
  if (!off) return { kind: 'word', message: 'Nearly. There was something extra in there.' };
  if (off.status === 'missing') return { kind: 'missing', message: `Nearly. ${off.expected} was left out.` };
  const ending = /(ます|です|ください|ません|ました|たい)/.test(off.expected);
  return {
    kind: ending ? 'verb-form' : 'word',
    message: `Nearly. Listen for ${off.expected}: I heard ${off.heard}.`,
  };
}
