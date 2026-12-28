/**
 * Cuts a Japanese line into the words a learner can tap. The longest words win, over the text with
 * its {kanji|reading} markup, so a kanji word is matched with its reading and is never cut in two.
 */
import { kanaToRomaji } from './romaji.js';
import { rubyPieces, rubyToPlain, rubyToReading } from './ruby.js';
import type { RubyText } from './types.js';

export interface Word {
  /** As the lines write it, readings and all. */
  jp: RubyText;
  meaning: string;
  /** Only where it isn't said as it is spelled, like は as “wa”, or is more than one word in romaji. */
  romaji?: string;
  /** What it means when one of these words comes next, by their plain text. */
  before?: Record<string, string>;
}

export interface Glossary {
  words: Word[];
  /** Lines the longest words would cut wrongly, by the line: its words with | between them. */
  lines?: Record<RubyText, string>;
}

export interface Segment {
  text: RubyText;
  /** Absent for punctuation, and for anything the glossary doesn't have. */
  word?: Word;
}

export const romajiOf = (word: Word): string => word.romaji ?? kanaToRomaji(rubyToReading(word.jp));

/** A kanji with its reading is one unit; anything else goes a character at a time. */
const units = (text: RubyText): string[] => rubyPieces(text).flatMap((piece) => (piece.reading ? [`{${piece.base}|${piece.reading}}`] : [...piece.base]));

const MARK = /^[\s\p{P}]$/u;
const KATAKANA = /^[\p{Script=Katakana}ー]$/u;

export function splitter({ words, lines = {} }: Glossary): (line: RubyText) => Segment[] {
  const known = new Map(words.map((word) => [word.jp, word]));
  const longest = Math.max(0, ...words.map((word) => units(word.jp).length));

  /** The words of a stretch with no punctuation: as few unknown units as can be, then as few words. */
  const cut = (run: string[]): Segment[] => {
    // A word never starts or ends inside a run of katakana, so a name or a new loan word stays whole.
    const edge = (i: number) => i === 0 || i === run.length || !(KATAKANA.test(run[i - 1] ?? '') && KATAKANA.test(run[i] ?? ''));
    const best: { unknown: number; count: number; end: number; word?: Word }[] = [];
    best[run.length] = { unknown: 0, count: 0, end: run.length };
    for (let i = run.length - 1; i >= 0; i--) {
      let top = { unknown: (best[i + 1]?.unknown ?? 0) + 1, count: best[i + 1]?.count ?? 0, end: i + 1 } as (typeof best)[number];
      // Longest first, and only something strictly better replaces it.
      let found: typeof top | undefined;
      for (let end = Math.min(run.length, i + longest); end > i; end--) {
        const word = known.get(run.slice(i, end).join(''));
        const rest = best[end];
        if (!word || !rest || !edge(i) || !edge(end)) continue;
        const next = { unknown: rest.unknown, count: rest.count + 1, end, word };
        if (!found || next.unknown < found.unknown || (next.unknown === found.unknown && next.count < found.count)) found = next;
      }
      if (found && found.unknown <= top.unknown) top = found;
      best[i] = top;
    }
    const out: Segment[] = [];
    for (let i = 0; i < run.length; ) {
      const { end, word } = best[i] as (typeof best)[number];
      const text = run.slice(i, end).join('');
      const last = out.at(-1);
      if (!word && last && !last.word && !MARK.test(last.text)) last.text += text;
      else out.push({ text, word });
      i = end;
    }
    return out;
  };

  const byWords = (line: RubyText): Segment[] => {
    const out: Segment[] = [];
    let run: string[] = [];
    for (const unit of units(line)) {
      if (!MARK.test(unit)) {
        run.push(unit);
        continue;
      }
      out.push(...cut(run), { text: unit });
      run = [];
    }
    return [...out, ...cut(run)];
  };

  /** A line written out by hand, as segments. */
  const byHand = (written: string): Segment[] => {
    const out: Segment[] = [];
    // The bar inside {kanji|reading} is not a cut.
    for (const part of written.split(/\|(?![^{}]*\})/)) out.push(...byWords(part));
    return out;
  };

  return (line) => {
    const written = lines[line];
    const segments = written === undefined ? byWords(line) : byHand(written);
    // What a word does can depend on what comes after it.
    return segments.map((segment, i) => {
      const next = segments[i + 1];
      const meaning = next && segment.word?.before?.[rubyToPlain(next.text)];
      return meaning && segment.word ? { ...segment, word: { ...segment.word, meaning } } : segment;
    });
  };
}
