import type { RubyText } from './types.js';

export interface RubyPiece {
  base: string;
  /** Null for kana and anything else that needs no reading. */
  reading: string | null;
}

/** Splits `{温|あたた}めますか？` into pieces. Throws on broken markup, so a typo fails in tests. */
export function rubyPieces(text: RubyText): RubyPiece[] {
  const pieces: RubyPiece[] = [];
  let rest = text;
  while (rest) {
    const reading = /^\{([^{}|]+)\|([^{}|]+)\}/.exec(rest);
    const plain = /^[^{}|]+/.exec(rest);
    if (reading) pieces.push({ base: reading[1] ?? '', reading: reading[2] ?? '' });
    else if (plain) pieces.push({ base: plain[0], reading: null });
    else throw new Error(`Broken furigana markup at "${rest}" in "${text}"`);
    rest = rest.slice((reading ?? plain)?.[0].length);
  }
  return pieces;
}

/** 温めますか？ */
export function rubyToPlain(text: RubyText): string {
  return rubyPieces(text).map((piece) => piece.base).join('');
}

/** あたためますか？ */
export function rubyToReading(text: RubyText): string {
  return rubyPieces(text).map((piece) => piece.reading ?? piece.base).join('');
}

/**
 * For a voice to read out. A voice says 1234 as a sum and guesses at letters, so figures and Latin
 * letters go by their reading; kanji stay, because voices need them for the right accent.
 */
export function rubyToSpoken(text: RubyText): string {
  return rubyPieces(text).map((piece) => (piece.reading && /^[\w-]+$/.test(piece.base) ? piece.reading : piece.base)).join('');
}
