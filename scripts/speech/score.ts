/**
 * Puts what a recogniser heard (`id<tab>text` lines, as made from sample.ts's WAVs) to the judge.
 *
 *   npx tsx scripts/speech/score.ts <heard.tsv> [learner lines] [partner lines] [--list]
 */
import { readFileSync } from 'node:fs';
import { judge } from '../../src/core/judge.js';
import { rubyToPlain } from '../../src/core/ruby.js';
import { cases } from './cases.js';

const [, , path = '', learner = '200', partner = '60', list] = process.argv;
const heard = new Map(
  readFileSync(path, 'utf8')
    .split('\n')
    .filter(Boolean)
    .map((line) => line.split('\t') as [string, ...string[]])
    .map(([id, ...guesses]) => [id, guesses.filter(Boolean)]),
);
const all = (await cases(Number(learner), Number(partner))).filter((item) => heard.has(item.id));

for (const voice of ['you', 'partner'] as const) {
  const mine = all.filter((item) => item.voice === voice);
  if (!mine.length) continue;
  const count = { right: {} as Record<string, number>, wrong: {} as Record<string, number> };
  for (const item of mine) {
    const speech = { guesses: (heard.get(item.id) ?? []).map((transcript) => ({ transcript })) };
    const right = judge(item.turn, speech).outcome;
    const wrong = judge(item.wrong, speech).outcome;
    count.right[right] = (count.right[right] ?? 0) + 1;
    count.wrong[wrong] = (count.wrong[wrong] ?? 0) + 1;
    if (list) {
      const expected = rubyToPlain(item.line.jp);
      if (right !== 'natural' && right !== 'understood') console.log(`own ${right}\t${expected}\t${speech.guesses[0]?.transcript ?? ''}`);
      if (wrong === 'natural' || wrong === 'understood' || wrong === 'close')
        console.log(`WRONG PASSED ${wrong}\t${expected}\t${speech.guesses[0]?.transcript ?? ''}\tasked: ${rubyToPlain(item.wrong.accepts[0]?.utterance.jp ?? '')}`);
    }
  }
  console.log(voice, mine.length, 'lines. Its own question:', JSON.stringify(count.right), ' Another question:', JSON.stringify(count.wrong));
}
