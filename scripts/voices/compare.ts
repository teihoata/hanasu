/**
 * Checks the recordings against the furigana. `list` prints every recording and its line, for
 * listen.py. Given what was heard, it reads that back into kana with VOICEVOX's own dictionary and
 * prints every line that sounded like something else.
 *
 *   npx tsx scripts/voices/compare.ts list > output/clips.tsv
 *   npx tsx scripts/voices/compare.ts output/clips.tsv output/heard.tsv
 */
import { appendFileSync, existsSync, readFileSync } from 'node:fs';
import { rubyToPlain, rubyToReading } from '../../src/core/ruby.js';
import { everyPack, recordingOf } from './build.js';
import { heard as kanaOf, sounds } from './reading.js';

const ENGINE = (process.env.VOICEVOX ?? 'http://127.0.0.1:50921').split(',')[0];
const rows = (path: string) => readFileSync(path, 'utf8').split('\n').filter(Boolean).map((line) => line.split('\t'));

/** 四百十七 and 417 as the same figures. A recogniser writes “four one seven” as a sum, zeros and all left out. */
function figures(text: string): string {
  const digits = '〇一二三四五六七八九';
  return text
    .normalize('NFKC')
    .replace(/[〇一二三四五六七八九十百千万]+/g, (run) => {
      if (!/[十百千万]/.test(run)) return [...run].map((c) => digits.indexOf(c)).join('');
      let all = 0;
      let part = 0;
      let last = 0;
      for (const c of run) {
        const unit = { 十: 10, 百: 100, 千: 1000 }[c];
        if (c === '万') {
          all += (part + last || 1) * 10_000;
          part = last = 0;
        } else if (unit) {
          part += (last || 1) * unit;
          last = 0;
        } else last = digits.indexOf(c);
      }
      return String(all + part + last);
    })
    .replace(/(?<!\d)0+(?=\d)/g, '')
    .replace(/[^\p{L}\p{N}ー]/gu, '');
}

if (process.argv[2] === 'list') {
  const seen = new Set<string>();
  for (const [name, clips] of await everyPack()) {
    for (const clip of clips) {
      const file = recordingOf(name, clip);
      if (!seen.has(file)) console.log([file, clip.who, clip.jp].join('\t'));
      seen.add(file);
    }
  }
} else {
  const [, , list = '', out = ''] = process.argv;
  const words = new Map(rows(out).map(([file = '', text = '']) => [file, text]));
  const todo = rows(list).filter(([file = '']) => words.has(file));
  const wrong: string[] = [];
  let same = 0;
  let kana = 0;
  const plain = (text: string) => text.normalize('NFKC').replace(/[^\p{L}\p{N}ー]/gu, '');
  // Kept as it goes, so a second run only asks about what is new.
  const KNOWN = 'output/kana.tsv';
  const known = new Map((existsSync(KNOWN) ? rows(KNOWN) : []).map(([text = '', kana = '']) => [text, kana]));
  const read = async (text: string) => {
    const before = known.get(text);
    if (before !== undefined) return before;
    const answer = await fetch(`${ENGINE}/accent_phrases?speaker=2&text=${encodeURIComponent(text)}`, { method: 'POST' });
    if (!answer.ok) throw new Error(`${text}: ${answer.status}`);
    const kana = kanaOf({ accent_phrases: (await answer.json()) as Parameters<typeof kanaOf>[0]['accent_phrases'] });
    known.set(text, kana);
    appendFileSync(KNOWN, `${text}\t${kana}\n`);
    return kana;
  };
  await Promise.all(
    Array.from({ length: 6 }, async () => {
      for (let row = todo.shift(); row; row = todo.shift()) {
        const [file = '', who = '', jp = ''] = row;
        const text = words.get(file) ?? '';
        if (plain(text) === plain(rubyToPlain(jp)) || figures(text) === figures(rubyToPlain(jp))) {
          same++;
          continue;
        }
        // Spelled another way: the same sounds are the same answer.
        const wanted = sounds(rubyToReading(jp));
        // 開いて is read ひらいて or あいて, and a recogniser writes it for 空いて too.
        const spellings = [...new Set([text, text.replace(/[開空]い/g, 'あい'), text.replace(/cm/g, 'センチ').replace(/mm/g, 'ミリ').replace(/PASMO/g, 'パスモ')])].filter(Boolean);
        const got = await Promise.all(spellings.map(read));
        if (got.includes(wanted)) kana++;
        else wrong.push([who, rubyToPlain(jp), rubyToReading(jp), text].join('\t'));
      }
    }),
  );
  console.log(wrong.sort().join('\n'));
  console.error(`${same} heard as written, ${kana} the same in kana, ${wrong.length} heard as something else`);
}
