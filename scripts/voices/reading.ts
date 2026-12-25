/**
 * Makes the engine read a line the way its furigana does. It is given the kanji, which it needs for
 * the right accent, and what it makes of them is compared with the furigana. Where the two differ,
 * only the words it misread are given to it in kana.
 */
import { rubyPieces, rubyToReading } from '../../src/core/ruby.js';

export interface Mora {
  text: string;
}
interface Read {
  accent_phrases: { moras: Mora[] }[];
}

const ROWS: Record<string, string> = {
  ア: 'アカサタナハマヤラワガザダバパァャヮ', イ: 'イキシチニヒミリギジヂビピィ', ウ: 'ウクスツヌフムユルグズヅブプゥュヴ', エ: 'エケセテネヘメレゲゼデベペェ', オ: 'オコソトノホモヨロヲゴゾドボポォョ',
};
const vowel = (kana: string) => Object.keys(ROWS).find((key) => ROWS[key]?.includes(kana));

const katakana = (text: string) => text.replace(/[ぁ-ゖ]/g, (c) => String.fromCharCode(c.charCodeAt(0) + 0x60));

/** Katakana as it sounds: long vowels written out, and は, へ and を as either reading of them. */
export function sounds(kana: string): string {
  const flat = katakana(kana)
    .replace(/[^ァ-ヶー]/g, '')
    .replace(/ヅ/g, 'ズ').replace(/ヂ/g, 'ジ').replace(/ヲ/g, 'オ').replace(/ヴ/g, 'ブ');
  let out = '';
  for (const c of flat) {
    const before = vowel(out.at(-1) ?? '');
    if (c === 'ー') out += before ?? '';
    else if (c === 'ウ' && before === 'オ') out += 'オ';
    else if (c === 'イ' && before === 'エ') out += 'エ';
    else out += c;
  }
  return out.replace(/ハ/g, 'ワ').replace(/ヘ/g, 'エ');
}

export const heard = (query: Read) => sounds(query.accent_phrases.flatMap((phrase) => phrase.moras.map((mora) => mora.text)).join(''));

/** Asks for a line, and asks again with kana for what was misread. */
export async function readAloud<Q extends Read>(jp: string, ask: (text: string) => Promise<Q>): Promise<Q> {
  const parts = rubyPieces(jp);
  const wanted = sounds(rubyToReading(jp));
  const text = (kana: (i: number) => boolean) =>
    parts
      .map(({ base, reading }, i) => {
        if (!reading) return base;
        // Figures and letters one by one. In hiragana it would look for words in them.
        if (/^[\w-]+$/.test(base)) return katakana(reading);
        return kana(i) ? reading : base;
      })
      .join('');
  const first = await ask(text(() => false));
  if (heard(first) === wanted) return first;
  const kanji = parts.flatMap(({ reading }, i) => (reading ? [i] : []));
  for (const one of kanji) {
    const query = await ask(text((i) => i === one));
    if (heard(query) === wanted) return query;
  }
  const query = await ask(text(() => true));
  if (heard(query) !== wanted) throw new Error(`It reads "${jp}" as ${heard(query)}, and the furigana says ${wanted}`);
  return query;
}
