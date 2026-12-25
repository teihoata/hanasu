/**
 * Records every line with VOICEVOX, on this computer, and packs them for the app.
 *
 *   docker run --rm -d --name hanasu-voices --cpus 3 -p 127.0.0.1:50921:50021 voicevox/voicevox_engine:cpu-0.26.2
 *   npm run voices               # records what is new, then writes the packs
 *   npm run voices -- konbini    # only this scene
 *
 * Lines that are in the packs already are taken from there, so changing one line records one line.
 */
import { spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { NAMES, others, partners, type Voice, you } from '../../src/content/cast.js';
import { sample, situations } from '../../src/content/welcome.js';
import { type Clip, clipKey, OTHER, readPack, sceneClips, welcomeClips, writePack, YOU } from '../../src/core/voices.js';
import type { Scenario, ScenarioId, Surprises } from '../../src/core/types.js';
import { type Mora, readAloud } from './reading.js';

/** One or more engines, with commas between. Two small ones are quicker than one big one. */
const ENGINES = (process.env.VOICEVOX ?? 'http://127.0.0.1:50921').split(',');
const KEPT = 'output/voices';
const OUT = 'src/web/public/audio';
const INDEX = 'src/content/voices.json';
/** The voice each recording in the packs was made with, so that only what changes is made again. */
const MADE = 'scripts/voices/made.json';
const RATE = 24_000;
/** Goes into every recording's name: raise it when the sound itself is made differently. */
const MAKE = 1;

export interface Query {
  accent_phrases: { moras: Mora[] }[];
  speedScale: number;
  pitchScale: number;
  prePhonemeLength: number;
  postPhonemeLength: number;
}

const voiceOf = (who: string): Voice => {
  const voice = who === YOU ? you : who.endsWith(`/${OTHER}`) ? others[who.split('/')[0] as ScenarioId] : partners[who as ScenarioId];
  if (!voice) throw new Error(`Nobody plays "${who}"`);
  return voice;
};

async function engine(at: string, path: string, body = ''): Promise<Response> {
  const res = await fetch(at + path, { method: 'POST', body, headers: { 'Content-Type': 'application/json' } });
  if (!res.ok) throw new Error(`${path}: ${res.status} ${await res.text()}`);
  return res;
}

/** The same loudness for everyone, so a quiet voice isn't lost beside a loud one. */
function level(wav: Buffer): Buffer {
  const at = wav.indexOf('data') + 8;
  const pcm = new Int16Array(wav.buffer.slice(wav.byteOffset + at, wav.byteOffset + wav.length - ((wav.length - at) % 2)));
  const loud = pcm.filter((s) => Math.abs(s) > 400);
  const rms = Math.sqrt(loud.reduce((sum, s) => sum + s * s, 0) / Math.max(1, loud.length));
  const peak = pcm.reduce((max, s) => Math.max(max, Math.abs(s)), 1);
  const gain = Math.min(4200 / Math.max(1, rms), 30_000 / peak);
  return Buffer.from(pcm.map((s) => s * gain).buffer);
}

const mp3 = (pcm: Buffer): Promise<Buffer> =>
  new Promise((resolve, reject) => {
    const args = `-v error -f s16le -ar ${RATE} -ac 1 -i pipe:0 -c:a libmp3lame -b:a 24k -write_xing 0 -id3v2_version 0 -f mp3 pipe:1`.split(' ');
    const ffmpeg = spawn('ffmpeg', args, { stdio: ['pipe', 'pipe', 'inherit'] });
    const out: Buffer[] = [];
    ffmpeg.stdout.on('data', (chunk: Buffer) => out.push(chunk));
    ffmpeg.on('close', (code) => (code ? reject(new Error(`ffmpeg: ${code}`)) : resolve(Buffer.concat(out))));
    ffmpeg.stdin.end(pcm);
  });

const fileOf = (jp: string, voice: Voice) => `${KEPT}/${createHash('sha256').update(JSON.stringify([MAKE, jp, voice.style, voice.pitch, voice.speed])).digest('hex').slice(0, 24)}.mp3`;

async function record(at: string, jp: string, voice: Voice): Promise<void> {
  const file = fileOf(jp, voice);
  if (existsSync(file)) return;
  const { style, pitch = 0, speed = 1 } = voice;
  const query = await readAloud(jp, async (text) => (await (await engine(at, `/audio_query?speaker=${style}&text=${encodeURIComponent(text)}`)).json()) as Query);
  const sound = await engine(at, `/synthesis?speaker=${style}`, JSON.stringify({ ...query, pitchScale: pitch, speedScale: speed, prePhonemeLength: 0.04, postPhonemeLength: 0.06 }));
  const data = await mp3(level(Buffer.from(await sound.arrayBuffer())));
  writeFileSync(`${file}.part`, data);
  renameSync(`${file}.part`, file);
}

// ---------------------------------------------------------------------------------------------

/** Every pack, by name, with what is in it. Names have a small one each: only hers is fetched. */
export async function everyPack(): Promise<Map<string, Clip[]>> {
  const own = async <T>(folder: string, file: string) => ((await import(`../../src/content/${folder}/${file}`)) as { default: T }).default;
  const files = readdirSync('src/content/scenarios');
  const packs = new Map<string, Clip[]>([['welcome', welcomeClips(situations.map(({ drill }) => drill), [sample])]]);
  const called = new Map<string, Clip>();
  for (const file of files) {
    const scene = await own<Scenario>('scenarios', file);
    const surprises = existsSync(`src/content/surprises/${file}`) ? await own<Surprises>('surprises', file) : undefined;
    const clips = sceneClips({ ...scene, ...(surprises && { surprises }) });
    for (const clip of clips) if (clip.jp.includes('<me>')) called.set(`${clip.who}|${clip.jp}`, clip);
    packs.set(scene.id, clips.filter((clip) => !clip.jp.includes('<me>')));
  }
  for (const name of NAMES) packs.set(`names/${name}`, [...called.values()].map(({ who, jp }) => ({ who, jp: jp.replace('<me>', name) })));
  return packs;
}

/** `other` is a different person in each scene, so its voice depends on the pack. */
export const heardIn = (pack: string, { who, jp }: Clip) => ({ jp, voice: voiceOf(castName(pack, who)) });
export const recordingOf = (pack: string, clip: Clip) => {
  const { jp, voice } = heardIn(pack, clip);
  return fileOf(jp, voice);
};

/** Takes what is in the packs back out, where the voice is still the same. */
function unpack(packs: Map<string, Clip[]>) {
  const read = <T>(path: string) => (existsSync(path) ? (JSON.parse(readFileSync(path, 'utf8')) as T) : null);
  const index = read<Record<string, { file: string }>>(INDEX) ?? {};
  const made = read<Record<string, string>>(MADE) ?? {};
  for (const [name, clips] of packs) {
    const path = `${OUT}/${index[name]?.file}`;
    if (!index[name] || !existsSync(path)) continue;
    const { buffer, byteOffset, length } = readFileSync(path);
    const pack = readPack(buffer.slice(byteOffset, byteOffset + length) as ArrayBuffer);
    for (const clip of clips) {
      const data = pack.get(clipKey(clip));
      const file = recordingOf(name, clip);
      if (data && made[castName(name, clip.who)] === sign(heardIn(name, clip).voice) && !existsSync(file)) writeFileSync(file, data);
    }
  }
}
const castName = (pack: string, who: string) => (who === OTHER ? `${pack}/${OTHER}` : who);
const sign = ({ style, pitch = 0, speed = 1 }: Voice) => [MAKE, style, pitch, speed].join(' ');

async function main() {
  mkdirSync(KEPT, { recursive: true });
  const only = process.argv.slice(2);
  const packs = await everyPack();
  unpack(packs);
  const wanted = [...packs].filter(([name]) => !only.length || only.includes(name));
  const jobs = [...new Map(wanted.flatMap(([name, clips]) => clips.map((clip) => [recordingOf(name, clip), heardIn(name, clip)] as const)))].filter(([file]) => !existsSync(file));
  console.log(`${jobs.length} lines to record`);
  const began = Date.now();
  let done = 0;
  // Each engine keeps to its own voices while it can, so that neither has to hold them all in memory.
  const queues = ENGINES.map((_, i) => jobs.filter(([, { voice }]) => voice.style % ENGINES.length === i));
  await Promise.all(
    ENGINES.flatMap((at, i) =>
      Array.from({ length: Number(process.env.AT_ONCE ?? 2) }, async () => {
        const next = () => queues[i]?.shift() ?? queues.find((queue) => queue.length)?.pop();
        for (let job = next(); job; job = next()) {
          await record(at, job[1].jp, job[1].voice);
          if (++done % 200 === 0) console.log(`${done} of ${jobs.length}, ${Math.round((Date.now() - began) / 1000)} s`);
        }
      }),
    ),
  );
  if (only.length) return;

  // Named by what is in them, so a phone keeps a pack until it changes.
  for (const old of [...(existsSync(OUT) ? readdirSync(OUT) : []).filter((file) => file.endsWith('.bin')), 'names']) rmSync(`${OUT}/${old}`, { recursive: true, force: true });
  mkdirSync(`${OUT}/names`, { recursive: true });
  const index: Record<string, { file: string; bytes: number }> = {};
  for (const [name, clips] of packs) {
    const pack = writePack(clips.map((clip) => ({ ...clip, data: readFileSync(recordingOf(name, clip)) })));
    const mark = createHash('sha256').update(pack).digest('hex').slice(0, 8);
    const file = name.startsWith('names/') ? `names/${NAMES.indexOf(name.slice(6))}-${mark}.bin` : `${name}-${mark}.bin`;
    writeFileSync(`${OUT}/${file}`, pack);
    index[name] = { file, bytes: pack.length };
  }
  writeFileSync(INDEX, `${JSON.stringify(index, null, 1)}\n`);
  const made = Object.fromEntries([...packs].flatMap(([name, clips]) => clips.map((clip) => [castName(name, clip.who), sign(heardIn(name, clip).voice)])));
  writeFileSync(MADE, `${JSON.stringify(made, null, 1)}\n`);
  console.log(`${packs.size} packs, ${(Object.values(index).reduce((sum, { bytes }) => sum + bytes, 0) / 1e6).toFixed(1)} MB`);
}

if (import.meta.url === `file://${process.argv[1]}`) await main();
