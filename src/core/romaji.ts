/** Kana and romaji, both ways. Hepburn, with long vowels spelled out (ou, not ō). */

const BASE: Record<string, string> = {
  あ: 'a', い: 'i', う: 'u', え: 'e', お: 'o',
  か: 'ka', き: 'ki', く: 'ku', け: 'ke', こ: 'ko', が: 'ga', ぎ: 'gi', ぐ: 'gu', げ: 'ge', ご: 'go',
  さ: 'sa', し: 'shi', す: 'su', せ: 'se', そ: 'so', ざ: 'za', じ: 'ji', ず: 'zu', ぜ: 'ze', ぞ: 'zo',
  た: 'ta', ち: 'chi', つ: 'tsu', て: 'te', と: 'to', だ: 'da', ぢ: 'ji', づ: 'zu', で: 'de', ど: 'do',
  な: 'na', に: 'ni', ぬ: 'nu', ね: 'ne', の: 'no', は: 'ha', ひ: 'hi', ふ: 'fu', へ: 'he', ほ: 'ho',
  ば: 'ba', び: 'bi', ぶ: 'bu', べ: 'be', ぼ: 'bo', ぱ: 'pa', ぴ: 'pi', ぷ: 'pu', ぺ: 'pe', ぽ: 'po',
  ま: 'ma', み: 'mi', む: 'mu', め: 'me', も: 'mo', や: 'ya', ゆ: 'yu', よ: 'yo',
  ら: 'ra', り: 'ri', る: 'ru', れ: 're', ろ: 'ro', わ: 'wa', を: 'wo', ん: 'n', ゔ: 'vu',
  ぁ: 'a', ぃ: 'i', ぅ: 'u', ぇ: 'e', ぉ: 'o', ゃ: 'ya', ゅ: 'yu', ょ: 'yo', ゎ: 'wa',
};

const PAIRS: Record<string, string> = {};
for (const [kana, romaji] of Object.entries(BASE)) {
  if (!romaji.endsWith('i') || romaji.length < 2) continue;
  const stem = romaji.slice(0, -1);
  const glide = ['sh', 'ch', 'j'].includes(stem) ? '' : 'y';
  for (const [small, vowel] of [['ゃ', 'a'], ['ゅ', 'u'], ['ょ', 'o']] as const) PAIRS[kana + small] = stem + glide + vowel;
}
Object.assign(PAIRS, {
  ふぁ: 'fa', ふぃ: 'fi', ふぇ: 'fe', ふぉ: 'fo', てぃ: 'ti', でぃ: 'di', しぇ: 'she', じぇ: 'je', ちぇ: 'che',
  うぃ: 'wi', うぇ: 'we', うぉ: 'wo', でゅ: 'dyu', とぅ: 'tu',
});

export function toHiragana(text: string): string {
  return text.replace(/[\u30a1-\u30f6]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60));
}

/** Anything that isn't kana is passed through unchanged. */
export function kanaToRomaji(text: string): string {
  const kana = toHiragana(text);
  let out = '';
  let double = false;
  for (let i = 0; i < kana.length; i++) {
    const char = kana[i] as string;
    if (char === 'っ') {
      double = true;
      continue;
    }
    if (char === 'ー') {
      out += /[aiueo]$/.exec(out)?.[0] ?? '';
      continue;
    }
    const pair = PAIRS[kana.slice(i, i + 2)];
    const romaji = pair ?? BASE[char] ?? char;
    if (pair) i++;
    if (double) out += romaji.startsWith('ch') ? 't' : (romaji[0] ?? '');
    double = false;
    out += romaji;
  }
  return out;
}

const TO_KANA = new Map<string, string>();
for (const [kana, romaji] of [...Object.entries(BASE), ...Object.entries(PAIRS)]) {
  if (!TO_KANA.has(romaji)) TO_KANA.set(romaji, kana);
}
// Other ways people type the same sounds.
for (const [typed, kana] of Object.entries({
  si: 'し', ti: 'ち', tu: 'つ', hu: 'ふ', zi: 'じ', sya: 'しゃ', syu: 'しゅ', syo: 'しょ', tya: 'ちゃ',
  tyu: 'ちゅ', tyo: 'ちょ', jya: 'じゃ', jyu: 'じゅ', jyo: 'じょ',
})) TO_KANA.set(typed, kana);

/** Typed romaji as hiragana. Letters that make no kana are kept, so a typo still counts against it. */
export function romajiToKana(text: string): string {
  const input = text.toLowerCase().replace(/ā/g, 'aa').replace(/ī/g, 'ii').replace(/ū/g, 'uu').replace(/ē/g, 'ee').replace(/ō/g, 'ou');
  let out = '';
  let i = 0;
  while (i < input.length) {
    const char = input[i] as string;
    const next = input[i + 1] ?? '';
    if (char === 'n' && !/[aiueoy]/.test(next)) {
      out += 'ん';
      i += next === "'" ? 2 : 1;
      continue;
    }
    if ((/[bcdfghjkmpqrstvwz]/.test(char) && char === next) || (char === 't' && next === 'c')) {
      out += 'っ';
      i++;
      continue;
    }
    // Tea ends in ティー. Elsewhere "ti" is how some people type ち.
    if (input.slice(i) === 'tii') return out + 'てぃい';
    const size = [3, 2, 1].find((n) => TO_KANA.has(input.slice(i, i + n)));
    out += size ? TO_KANA.get(input.slice(i, i + size)) : char;
    i += size ?? 1;
  }
  return out;
}
