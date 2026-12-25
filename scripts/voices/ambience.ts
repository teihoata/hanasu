/**
 * Makes the background sounds: a full izakaya, a café, a station, a shop, a taxi and a street. The
 * murmur is the recorded voices themselves, a dozen at once and muffled past understanding. All the
 * rest is made here from noise and tones, so there is nothing else to license.
 *
 *   npx tsx scripts/voices/ambience.ts     # after npm run voices
 *
 * Each loops after LOOP seconds. The file goes on a little longer, and ambience.ts loops inside it,
 * because an MP3 begins and ends with a scrap of silence.
 */
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync } from 'node:fs';
import { partners } from '../../src/content/cast.js';
import { hash, seeded } from '../../src/core/variation.js';
import { everyPack, recordingOf } from './build.js';

const RATE = 24_000;
export const LOOP = 16;
const LENGTH = LOOP * RATE;
const OUT = 'src/web/public/audio/ambience';
type Sound = Float32Array;

const silence = (): Sound => new Float32Array(LENGTH);
/** Lays a sound in, going round the end to the beginning so that the loop has no seam. */
function lay(into: Sound, sound: Sound, at: number, volume: number) {
  const from = Math.round(at * RATE);
  for (let i = 0; i < sound.length; i++) into[(from + i) % LENGTH] = (into[(from + i) % LENGTH] ?? 0) + (sound[i] ?? 0) * volume;
}
/** Runs a one-pole filter round the loop twice, so that it ends as it began. */
function lowpass(sound: Sound, hertz: number, times = 2): Sound {
  let out = sound;
  const a = 1 - Math.exp((-2 * Math.PI * hertz) / RATE);
  for (let t = 0; t < times; t++) {
    const next = new Float32Array(out.length);
    let y = 0;
    for (let i = 0; i < out.length * 2; i++) next[i % out.length] = y += a * ((out[i % out.length] ?? 0) - y);
    out = next;
  }
  return out;
}
const minus = (a: Sound, b: Sound) => a.map((v, i) => v - (b[i] ?? 0));
const highpass = (sound: Sound, hertz: number) => minus(sound, lowpass(sound, hertz, 1));
function level(sound: Sound, rms: number): Sound {
  const now = Math.sqrt(sound.reduce((sum, v) => sum + v * v, 0) / sound.length) || 1;
  return sound.map((v) => (v * rms) / now);
}
function mix(...sounds: Sound[]): Sound {
  return silence().map((_, i) => sounds.reduce((sum, sound) => sum + (sound[i] ?? 0), 0));
}
const noise = (random: () => number): Sound => silence().map(() => random() * 2 - 1);
/** Rises and falls a whole number of times in the loop. */
const swell = (sound: Sound, turns: number, depth: number, phase = 0): Sound =>
  sound.map((v, i) => v * (1 - depth / 2 + (depth / 2) * Math.sin((2 * Math.PI * turns * i) / LENGTH + phase)));
/** A small thing that rings: a glass, a cup, a chime. */
const ring = (hertz: number[], seconds: number): Sound =>
  Float32Array.from({ length: Math.round(seconds * RATE) }, (_, i) => hertz.reduce((sum, f, n) => sum + Math.sin((2 * Math.PI * f * i) / RATE) / (n + 1), 0) * Math.exp((-6 * i) / (seconds * RATE)) * Math.min(1, i / 40));

const packs = await everyPack();
const clips = [...packs].filter(([name]) => name in partners).flatMap(([name, all]) => all.filter(({ who, jp }) => who === name && jp.length > 18).slice(0, 14).map((clip) => recordingOf(name, clip))).filter((file) => existsSync(file));
const decoded = (file: string): Sound => {
  const { stdout } = spawnSync('ffmpeg', ['-v', 'error', '-i', file, '-f', 'f32le', '-ar', String(RATE), '-ac', '1', 'pipe:1'], { maxBuffer: 1e8 });
  return new Float32Array(stdout.buffer.slice(stdout.byteOffset, stdout.byteOffset + stdout.length));
};

/** `people` talking at once, heard through a room. */
function murmur(people: number, dull: number, random: () => number): Sound {
  const all = silence();
  for (let person = 0; person < people; person++) {
    const volume = 0.4 + random() * 0.6;
    for (let at = random() * 2; at < LOOP; ) {
      const voice = decoded(clips[Math.floor(random() * clips.length)] ?? '');
      lay(all, voice, at, volume);
      // The same words off three walls, which is what blurs them.
      for (const late of [0.041, 0.083, 0.137]) lay(all, voice, at + late, volume * 0.6);
      at += voice.length / RATE + random() * 1.4;
    }
  }
  return highpass(lowpass(all, dull), 140);
}

const scatter = (times: number, random: () => number, make: () => Sound, volume: number): Sound => {
  const all = silence();
  for (let i = 0; i < times; i++) lay(all, make(), random() * LOOP, volume * (0.4 + random() * 0.6));
  return all;
};

const beds: Record<string, (random: () => number) => Sound> = {
  crowd: (r) => mix(level(murmur(13, 1500, r), 0.07), scatter(9, r, () => ring([2300 + r() * 900, 4100 + r() * 900], 0.25), 0.05), level(lowpass(noise(r), 300), 0.008)),
  cafe: (r) => mix(level(murmur(5, 1200, r), 0.045), scatter(7, r, () => ring([3000 + r() * 1200, 5200], 0.12), 0.035), swell(level(highpass(lowpass(noise(r), 5000), 1500), 0.006), 1, 1)),
  station: (r) => {
    const chime = silence();
    [659.3, 523.3, 587.3, 392].forEach((f, i) => lay(chime, ring([f, f * 2], 1.1), 9 + i * 0.42, 0.05));
    return mix(level(murmur(7, 1000, r), 0.04), swell(level(lowpass(noise(r), 160), 0.06), 1, 0.9), chime);
  },
  shop: (r) => {
    const door = silence();
    lay(door, ring([880, 1760], 0.7), 5, 0.035);
    lay(door, ring([698.5, 1397], 0.9), 5.35, 0.035);
    return mix(level(murmur(2, 900, r), 0.018), level(lowpass(noise(r), 420), 0.016), door);
  },
  car: (r) => mix(level(lowpass(noise(r), 110), 0.07), swell(level(lowpass(noise(r), 900), 0.012), 2, 0.8), swell(silence().map((_, i) => 0.02 * Math.sin((2 * Math.PI * 58 * i) / RATE)), 3, 0.3)),
  street: (r) => {
    const birds = scatter(6, r, () => Float32Array.from({ length: 2600 }, (_, i) => Math.sin((2 * Math.PI * (3600 + 500 * Math.sin(i / 260)) * i) / RATE) * Math.sin((Math.PI * i) / 2600)), 0.012);
    return mix(swell(level(lowpass(noise(r), 260), 0.045), 1, 0.9), swell(level(lowpass(noise(r), 700), 0.014), 2, 0.9, 2), level(murmur(2, 800, r), 0.01), birds);
  },
};

mkdirSync(OUT, { recursive: true });
for (const [name, make] of Object.entries(beds)) {
  const bed = make(seeded(hash(name)));
  const whole = Float32Array.from({ length: LENGTH + RATE / 2 }, (_, i) => Math.max(-0.95, Math.min(0.95, bed[i % LENGTH] ?? 0)));
  const { status } = spawnSync('ffmpeg', `-v error -y -f f32le -ar ${RATE} -ac 1 -i pipe:0 -c:a libmp3lame -b:a 32k ${OUT}/${name}.mp3`.split(' '), { input: Buffer.from(whole.buffer), stdio: ['pipe', 'inherit', 'inherit'] });
  if (status) throw new Error(`ffmpeg failed on ${name}`);
  console.log(name);
}
