/**
 * Writes the recordings the recogniser is measured on as 16 kHz WAVs (needs ffmpeg).
 *
 *   npx tsx scripts/speech/sample.ts <folder> [learner lines] [partner lines]
 */
import { execFileSync } from 'node:child_process';
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { rubyToSpoken } from '../../src/core/ruby.js';
import { cases } from './cases.js';

const [, , folder = 'output/speech', learner = '200', partner = '60'] = process.argv;
mkdirSync(folder, { recursive: true });
const found = await cases(Number(learner), Number(partner));
for (const { id, parts } of found) {
  const inputs = parts.map((data, i) => {
    const file = `${folder}/${id}.${i}.mp3`;
    writeFileSync(file, data);
    return file;
  });
  const joined = `${inputs.map((_, i) => `[${i}:a]`).join('')}concat=n=${inputs.length}:v=0:a=1[a]`;
  execFileSync('ffmpeg', ['-v', 'error', '-y', ...inputs.flatMap((file) => ['-i', file]), '-filter_complex', joined, '-map', '[a]', '-ar', '16000', '-ac', '1', '-c:a', 'pcm_s16le', `${folder}/${id}.wav`]);
  inputs.forEach((file) => rmSync(file));
}
// For another voice to say the same lines.
writeFileSync(`${folder}/lines.tsv`, found.map(({ id, line }) => `${id}\t${rubyToSpoken(line.jp)}\n`).join(''));
console.log(`${found.length} lines in ${folder}`);
