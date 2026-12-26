/**
 * The sound of the place, if she wants it: a full izakaya, a station, a taxi. Off to begin with,
 * because a voice over noise is harder. It stops while the microphone is open.
 */
import type { ScenarioId } from '../../core/types.js';
import { audioContext } from './sound.js';

type Bed = 'crowd' | 'cafe' | 'station' | 'shop' | 'car' | 'street';

/** Places left out are quiet: a phone line, an inn, somebody's home. */
const beds: Partial<Record<ScenarioId, Bed>> = {
  'first-hello': 'street',
  'first-thanks': 'street',
  'first-again': 'street',
  'first-this': 'shop',
  'first-where': 'station',
  konbini: 'shop',
  cafe: 'cafe',
  taxi: 'car',
  'train-station': 'station',
  delivery: 'street',
  'post-office': 'shop',
  directions: 'street',
  restaurant: 'crowd',
  izakaya: 'crowd',
  shopping: 'shop',
  returns: 'shop',
  'hair-salon': 'shop',
  sightseeing: 'street',
  'making-friends': 'cafe',
  neighbour: 'street',
  clinic: 'shop',
  'lost-property': 'station',
};

export const hasBackground = (id: ScenarioId) => !!beds[id];
/** For the precache list: these are small, so they are saved with the app. */
export const bedUrl = (bed: Bed) => `/audio/ambience/${bed}.mp3`;

/** The loop, inside a file that goes on half a second longer. As in scripts/voices/ambience.ts. */
const LOOP = 16;
const START = 0.2;
const VOLUME = 0.55;

let playing: { gain: GainNode; source: AudioBufferSourceNode } | null = null;
let wanted: Bed | null = null;
let hushed = false;

const fade = (audio: AudioContext, gain: GainNode, to: number, seconds: number) => gain.gain.setTargetAtTime(to, audio.currentTime, seconds / 3);

function stop() {
  const audio = audioContext();
  if (!playing || !audio) return;
  const { gain, source } = playing;
  playing = null;
  fade(audio, gain, 0, 0.6);
  source.stop(audio.currentTime + 1);
}

/** Starts the sound of a place, or stops it with null. Fades both ways. */
export async function setPlace(id: ScenarioId | null): Promise<void> {
  const bed = (id && beds[id]) ?? null;
  if (bed === wanted) return;
  wanted = bed;
  stop();
  const audio = audioContext();
  if (!bed || !audio) return;
  try {
    const res = await fetch(bedUrl(bed));
    if (!res.ok) return;
    const buffer = await audio.decodeAudioData(await res.arrayBuffer());
    // She may have left while it was being fetched.
    if (wanted !== bed || playing) return;
    const source = audio.createBufferSource();
    const gain = audio.createGain();
    source.buffer = buffer;
    source.loop = true;
    source.loopStart = START;
    source.loopEnd = START + LOOP;
    gain.gain.value = 0;
    source.connect(gain).connect(audio.destination);
    source.start(0, START);
    playing = { gain, source };
    fade(audio, gain, hushed ? 0 : VOLUME, 1.5);
  } catch {
    // The scene is fine without it.
  }
}

/** Quiet while the microphone listens, so that it hears only her. */
export function hushPlace(on: boolean): void {
  hushed = on;
  const audio = audioContext();
  if (playing && audio) fade(audio, playing.gain, on ? 0 : VOLUME, on ? 0.12 : 0.8);
}
