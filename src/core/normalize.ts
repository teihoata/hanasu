/**
 * Evens out the ways the same words get written, so that what a recogniser returns (kanji, digits,
 * punctuation) can be compared with what a scene expects. The result is bare hiragana.
 */
import { kanaToRomaji, romajiToKana, toHiragana } from './romaji.js';
import { rubyPieces } from './ruby.js';
import type { RubyText } from './types.js';

/** Written form to reading, longest first when applied. Built from the furigana in the scenes. */
export type Lexicon = Map<string, string>;

/** Spellings recognisers like that the scenes write differently. */
const COMMON: [string, string][] = [
  ['下さい', 'ください'], ['宜しく', 'よろしく'], ['有難う', 'ありがとう'], ['御願い', 'おねがい'], ['お願い', 'おねがい'],
  ['願い', 'ねがい'], ['大丈夫', 'だいじょうぶ'], ['何', 'なん'], ['一つ', 'ひとつ'], ['二つ', 'ふたつ'], ['三つ', 'みっつ'],
  ['四つ', 'よっつ'], ['五つ', 'いつつ'], ['一人', 'ひとり'], ['二人', 'ふたり'], ['三人', 'さんにん'], ['四人', 'よにん'],
  ['一杯', 'いっぱい'], ['二杯', 'にはい'], ['三杯', 'さんばい'], ['一本', 'いっぽん'], ['二本', 'にほん'], ['三本', 'さんぼん'],
  ['一枚', 'いちまい'], ['二枚', 'にまい'], ['一泊', 'いっぱく'], ['二泊', 'にはく'], ['三泊', 'さんぱく'], ['番線', 'ばんせん'],
  ['四時', 'よじ'], ['七時', 'しちじ'], ['九時', 'くじ'], ['一分', 'いっぷん'], ['三分', 'さんぷん'], ['四分', 'よんぷん'], ['六分', 'ろっぷん'],
  ['八分', 'はっぷん'], ['十分', 'じゅっぷん'], ['三百', 'さんびゃく'], ['六百', 'ろっぴゃく'], ['八百', 'はっぴゃく'], ['三千', 'さんぜん'],
  ['八千', 'はっせん'], ['五人', 'ごにん'], ['一回', 'いっかい'], ['二回', 'にかい'], ['三回', 'さんかい'], ['無い', 'ない'], ['欲しい', 'ほしい'],
  ['膳', 'ぜん'], ['時', 'じ'], ['分', 'ふん'], ['円', 'えん'], ['私', 'わたし'], ['良い', 'いい'], ['出来', 'でき'], ['頂', 'いただ'],
];

export function buildLexicon(texts: Iterable<RubyText> = []): Lexicon {
  const lexicon: Lexicon = new Map(COMMON);
  for (const text of texts) {
    const pieces = rubyPieces(text);
    pieces.forEach((piece, i) => {
      if (!piece.reading) return;
      lexicon.set(piece.base, piece.reading);
      // Neighbouring readings together too: 今日 wins over 今 + 日.
      const next = pieces[i + 1];
      if (next?.reading) lexicon.set(piece.base + next.base, piece.reading + next.reading);
    });
  }
  return lexicon;
}

const DIGITS = ['', '一', '二', '三', '四', '五', '六', '七', '八', '九'];

/** 12 to 十二. Up to 99999, which covers prices and times in the scenes. */
function kanjiNumber(digits: string): string {
  let n = Number(digits);
  if (n === 0 || n > 99999) return digits;
  let out = '';
  for (const [size, unit] of [[10000, '万'], [1000, '千'], [100, '百'], [10, '十']] as const) {
    const count = Math.floor(n / size);
    if (count) out += (count === 1 && size !== 10000 ? '' : DIGITS[count]) + unit;
    n %= size;
  }
  return out + DIGITS[n];
}

const DIGIT_READINGS = ['ゼロ', 'いち', 'に', 'さん', 'よん', 'ご', 'ろく', 'なな', 'はち', 'きゅう'];

/** A phone number is read a digit at a time: anything with dashes in it, a leading zero, or too long for a sum. */
function phoneNumbers(text: string): string {
  return text.replace(/\d+(?:[-‐‑–−ー]\d+)+|(?<!\d)0\d+|\d{6,}/g, (run) => run.replace(/\D/g, '').replace(/\d/g, (digit) => DIGIT_READINGS[Number(digit)] ?? digit));
}

const NUMBER_READINGS: Record<string, string> = {
  一: 'いち', 二: 'に', 三: 'さん', 四: 'よん', 五: 'ご', 六: 'ろく', 七: 'なな', 八: 'はち', 九: 'きゅう', 十: 'じゅう',
  百: 'ひゃく', 千: 'せん', 万: 'まん',
};

export function isRomaji(text: string): boolean {
  return /[a-z]/i.test(text) && !/[\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Han}]/u.test(text);
}

const VOWELS: Record<string, string> = { a: 'あ', i: 'い', u: 'う', e: 'え', o: 'お' };

/** かーど and かあど are the same sounds. */
function longVowels(kana: string): string {
  return kana.replace(/(.)ー/g, (_, before: string) => before + (VOWELS[kanaToRomaji(before).slice(-1)] ?? ''));
}

/** Bare hiragana: no spaces, punctuation or markup, kanji and numbers read out where known. */
export function normalize(text: string, lexicon: Lexicon = buildLexicon()): string {
  let out = text.normalize('NFKC');
  // Typed romaji. "wa", "e" and "o" as words of their own are the particles は, へ and を, except at the start.
  if (isRomaji(out)) {
    out = out.toLowerCase().split(/[^a-zāīūēō'0-9]+/).map((word, i) => (i ? { wa: 'は', e: 'へ', o: 'を' }[word] : undefined) ?? romajiToKana(word)).join('');
  }
  out = phoneNumbers(out).replace(/\d+/g, kanjiNumber);
  const words = [...lexicon].sort((a, b) => b[0].length - a[0].length);
  for (const [written, reading] of words) {
    if (/\p{Script=Han}/u.test(written)) out = out.replaceAll(written, reading);
  }
  out = out.replace(/[一二三四五六七八九十百千万]/g, (c) => NUMBER_READINGS[c] ?? c);
  return longVowels(toHiragana(out).replace(/[^\p{L}\p{N}]/gu, ''));
}
