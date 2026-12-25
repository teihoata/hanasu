import { rubyPieces } from '../../core/ruby.js';
import type { RubyText } from '../../core/types.js';

const rows: [string, string][] = [
  ['あいうえお', 'a i u e o'],
  ['かきくけこ', 'ka ki ku ke ko'],
  ['がぎぐげご', 'ga gi gu ge go'],
  ['さしすせそ', 'sa shi su se so'],
  ['ざじずぜぞ', 'za ji zu ze zo'],
  ['たちつてと', 'ta chi tsu te to'],
  ['だぢづでど', 'da ji zu de do'],
  ['なにぬねの', 'na ni nu ne no'],
  ['はひふへほ', 'ha hi fu he ho'],
  ['ばびぶべぼ', 'ba bi bu be bo'],
  ['ぱぴぷぺぽ', 'pa pi pu pe po'],
  ['まみむめも', 'ma mi mu me mo'],
  ['やゆよ', 'ya yu yo'],
  ['らりるれろ', 'ra ri ru re ro'],
  ['わをんゔ', 'wa o n vu'],
  ['ぁぃぅぇぉ', 'a i u e o'],
];
const table = new Map<string, string>();
for (const [kana, roman] of rows) roman.split(' ').forEach((r, i) => table.set(kana[i] ?? '', r));

export function toHiragana(text: string): string {
  return text.replace(/[ァ-ヶ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60));
}

/** Kana to Hepburn. Anything else is left as it is. */
export function kanaToRomaji(kana: string): string {
  const text = toHiragana(kana);
  let out = '';
  let double = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i] ?? '';
    const small = text[i + 1] ?? '';
    if (c === 'っ') {
      double = true;
      continue;
    }
    if (c === 'ー') {
      out += out.match(/[aiueo]$/)?.[0] ?? '';
      continue;
    }
    let roman = table.get(c);
    if (roman && 'ゃゅょ'.includes(small) && small && roman.endsWith('i')) {
      const vowel = small === 'ゃ' ? 'a' : small === 'ゅ' ? 'u' : 'o';
      const stem = roman.slice(0, -1);
      roman = ['sh', 'ch', 'j'].includes(stem) ? stem + vowel : `${stem}y${vowel}`;
      i++;
    } else if (roman && 'ぁぃぅぇぉ'.includes(small) && small) {
      roman = roman.slice(0, -1) + (table.get(small) ?? '');
      i++;
    }
    roman ??= c === '。' ? '.' : c === '、' ? ',' : c === '？' ? '?' : c === '！' ? '!' : c === '〜' ? '~' : c;
    if (double) roman = (roman.startsWith('ch') ? 't' : (roman[0] ?? '')) + roman;
    double = false;
    out += roman;
  }
  return out;
}

const particles: Record<string, string> = { は: 'wa', を: 'o', へ: 'e', には: 'ni wa', では: 'de wa' };

/** A line in romaji, spaced into words, with particles as they sound. */
export function rubyToRomaji(text: RubyText): string {
  const segmenter = new Intl.Segmenter('ja', { granularity: 'word' });
  const words = rubyPieces(text).flatMap((piece) =>
    piece.reading ? [kanaToRomaji(piece.reading)] : [...segmenter.segment(piece.base)].map((s) => particles[s.segment] ?? kanaToRomaji(s.segment)),
  );
  return words
    .join(' ')
    .replace(/ ([.,?!])/g, '$1')
    .replace(/o (negai)/g, 'o$1')
    .replace(/(shi|i) (masu|masen|mashita)\b/g, '$1$2')
    .replace(/\s+/g, ' ')
    .trim();
}
