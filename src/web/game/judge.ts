/**
 * Judging without AI: even out spelling, take the nearest accepted answer, and find the slip.
 * The screens only see `judge`, so a richer engine can take its place.
 */
import { rubyPieces, rubyToPlain, rubyToReading } from '../../core/ruby.js';
import type { HeardSpeech } from '../../core/ports.js';
import type { AcceptedResponse, EvaluatedPiece, InputMode, RubyText, SpeechEvaluation, SpeechFeedback } from '../../core/types.js';
import { kanaToRomaji, toHiragana } from './romaji.js';

const digits = ['', '一', '二', '三', '四', '五', '六', '七', '八', '九', '十'];

/** Kanji the given lines use, with their readings, so a recogniser's spelling can be matched. */
function readings(lines: RubyText[]): [string, string][] {
  const found = new Map<string, string>();
  for (const line of lines) {
    for (const piece of rubyPieces(line)) if (piece.reading) found.set(piece.base, piece.reading);
  }
  for (const [base, reading] of [['下さい', 'ください'], ['御願', 'おねが'], ['願', 'ねが'], ['宜しく', 'よろしく'], ['有難う', 'ありがとう']] as const) {
    if (!found.has(base)) found.set(base, reading);
  }
  return [...found].sort((a, b) => b[0].length - a[0].length);
}

export function normalise(text: string, known: [string, string][] = []): string {
  let out = text.normalize('NFKC').replace(/10|[1-9]/g, (d) => digits[Number(d)] ?? d);
  for (const [base, reading] of known) out = out.replaceAll(base, reading);
  return toHiragana(out)
    .replace(/[^\p{L}\p{N}ー]/gu, '')
    .replace(/^(あのー?|えっと|えーと|ええと|じゃあ?|あ(?=だい|はい|すみ))+/, '')
    .replace(/(ね|よ)$/, '');
}

const loose = (romaji: string) =>
  romaji
    .toLowerCase()
    .replace(/[^a-z]/g, '')
    .replace(/ha/g, 'wa')
    .replace(/wo/g, 'o')
    .replace(/ou/g, 'o')
    .replace(/([aiueo])\1/g, '$1');

/** Edit-distance alignment of two strings, grouped into runs that matched, changed or went missing. */
export function align(expected: string, heard: string): { distance: number; pieces: EvaluatedPiece[] } {
  const a = [...expected];
  const b = [...heard];
  const d = Array.from({ length: a.length + 1 }, (_, i) => Array.from({ length: b.length + 1 }, (_, j) => (i === 0 ? j : j === 0 ? i : 0)));
  const at = (i: number, j: number) => d[i]?.[j] ?? 0;
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      (d[i] as number[])[j] = Math.min(at(i - 1, j) + 1, at(i, j - 1) + 1, at(i - 1, j - 1) + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
  }
  const steps: { e: string; h: string; status: EvaluatedPiece['status'] }[] = [];
  let i = a.length;
  let j = b.length;
  while (i > 0 || j > 0) {
    if (i > 0 && j > 0 && at(i, j) === at(i - 1, j - 1) + (a[i - 1] === b[j - 1] ? 0 : 1)) {
      steps.unshift({ e: a[i - 1] ?? '', h: b[j - 1] ?? '', status: a[i - 1] === b[j - 1] ? 'match' : 'different' });
      i--;
      j--;
    } else if (i > 0 && at(i, j) === at(i - 1, j) + 1) {
      steps.unshift({ e: a[i - 1] ?? '', h: '', status: 'missing' });
      i--;
    } else {
      // Something extra that was said: it belongs to no expected piece.
      steps.unshift({ e: '', h: b[j - 1] ?? '', status: 'different' });
      j--;
    }
  }
  const pieces: EvaluatedPiece[] = [];
  for (const step of steps) {
    const last = pieces.at(-1);
    if (last && last.status === step.status) {
      last.expected += step.e;
      last.heard = step.status === 'missing' ? null : (last.heard ?? '') + step.h;
    } else pieces.push({ expected: step.e, heard: step.status === 'missing' ? null : step.h, status: step.status });
  }
  return { distance: at(a.length, b.length), pieces };
}

const particle = /^[はがをにでとものへやか]?$/;

function slip(pieces: EvaluatedPiece[]): SpeechFeedback {
  const wrong = pieces.find((piece) => piece.status !== 'match');
  const expected = wrong?.expected ?? '';
  const heard = wrong?.heard ?? '';
  if (particle.test(expected) && particle.test(heard)) {
    if (!heard) return { kind: 'particle', message: `Slip in a ${expected} there.` };
    if (!expected) return { kind: 'particle', message: `No need for the ${heard}.` };
    return { kind: 'particle', message: `Try ${expected} rather than ${heard}.` };
  }
  if (!heard) return { kind: 'missing', message: `You left out “${expected}”.` };
  return { kind: 'word', message: expected ? `I heard “${heard}” where “${expected}” goes.` : `“${heard}” wasn't needed.` };
}

export function judge(accepts: AcceptedResponse[], heard: HeardSpeech, inputMode: InputMode, context: RubyText[] = []): SpeechEvaluation {
  const known = readings([...context, ...accepts.map((answer) => answer.utterance.jp)]);
  const guesses = heard.guesses.filter((guess) => guess.transcript.trim());
  const base = { inputMode, hesitationMs: heard.firstSoundMs };
  if (guesses.length === 0) {
    return { ...base, outcome: 'unheard', transcript: '', matchedResponseId: null, similarity: 0, pieces: [], feedback: [] };
  }

  let best: { answer: AcceptedResponse; transcript: string; confidence?: number; similarity: number; pieces: EvaluatedPiece[] } | undefined;
  for (const guess of guesses) {
    const romaji = !/[^\u0020-\u024f]/.test(guess.transcript);
    const said = romaji ? loose(guess.transcript) : normalise(guess.transcript, known);
    for (const answer of accepts) {
      const reading = rubyToReading(answer.utterance.jp);
      const expected = romaji ? loose(kanaToRomaji(reading)) : normalise(rubyToPlain(answer.utterance.jp), known);
      const forms = romaji ? [expected] : [expected, normalise(reading, known)];
      for (const form of forms) {
        const { distance, pieces } = align(form, said);
        const similarity = Math.max(0, 1 - distance / Math.max(form.length, said.length, 1));
        if (!best || similarity > best.similarity) {
          best = { answer, transcript: guess.transcript, confidence: guess.confidence, similarity, pieces };
        }
      }
    }
  }
  if (!best) throw new Error('A turn needs at least one accepted answer');

  const { answer, similarity } = best;
  const outcome = similarity === 1 ? answer.quality : similarity >= 0.6 ? 'close' : 'missed';
  const feedback: SpeechFeedback[] =
    outcome === 'natural'
      ? [{ kind: 'praise', message: 'That’s just how people say it.' }]
      : outcome === 'understood'
        ? [{ kind: 'politeness', message: answer.note ?? 'They would understand you.' }]
        : outcome === 'close'
          ? [slip(best.pieces)]
          : [{ kind: 'word', message: 'That didn’t quite land. Have another go, or take a hint.' }];
  return {
    ...base,
    outcome,
    transcript: best.transcript,
    confidence: best.confidence,
    matchedResponseId: outcome === 'missed' ? null : answer.id,
    similarity,
    pieces: best.pieces,
    feedback,
  };
}

/** “Say that again, please” works in every scene. */
export function asksToRepeat(heard: HeardSpeech): boolean {
  return heard.guesses.some(({ transcript }) =>
    /もう(一|1|いち)(度|ど)|もういっかい|もう(一|1)回|ゆっくり|mouichido|mou ichido/i.test(transcript),
  );
}
