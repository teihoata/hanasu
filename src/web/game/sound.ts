/**
 * The game's sounds, made on the phone so there is nothing to download or license: a plucked koto
 * for a good answer, a wood block for a tap, a glass wind bell for a hint.
 */
export type Sound = 'tap' | 'tile' | 'good' | 'done' | 'nudge' | 'hint' | 'listen' | 'heard' | 'stamp';

let context: AudioContext | undefined;
let enabled = true;
const strings = new Map<number, AudioBuffer>();

/** From the settings. Voices are not affected: they are the lesson. */
export const allowSounds = (on: boolean) => {
  enabled = on;
};

/** iPhones keep sound off until something plays from a tap, so this is called from the first one. */
export function unlockSound(): void {
  try {
    if (context?.state === 'closed') context = undefined;
    context ??= new AudioContext();
    // 'interrupted' is Safari's own state, after a call or a trip to another app.
    if (context.state !== 'running') void context.resume().catch(() => {});
  } catch {
    // No sound is fine.
  }
}

/** Throws away a context that has stopped working and starts another. Call it from a tap. */
export function freshSound(): void {
  void context?.close().catch(() => {});
  context = undefined;
  unlockSound();
}

/** What everything is played through, once a tap has allowed it. */
export function audioContext(): AudioContext | undefined {
  try {
    context ??= new AudioContext();
  } catch {
    // No sound is fine.
  }
  return context;
}

/** One plucked string (Karplus-Strong): noise going round a loop that softens it each time. */
function pluck(audio: AudioContext, frequency: number): AudioBuffer {
  const known = strings.get(frequency);
  if (known) return known;
  const rate = audio.sampleRate;
  const buffer = audio.createBuffer(1, Math.floor(rate * 1.1), rate);
  const data = buffer.getChannelData(0);
  const loop = Math.round(rate / frequency);
  for (let i = 0; i < data.length; i++) {
    data[i] = i < loop ? Math.random() * 2 - 1 : 0.4975 * ((data[i - loop] ?? 0) + (data[i - loop - 1] ?? 0));
  }
  // Fade the tail, so it never ends in a click.
  const tail = Math.floor(rate * 0.3);
  for (let i = 0; i < tail; i++) data[data.length - 1 - i] = (data[data.length - 1 - i] ?? 0) * (i / tail);
  strings.set(frequency, buffer);
  return buffer;
}

function koto(audio: AudioContext, frequency: number, at: number, volume = 0.3) {
  const source = audio.createBufferSource();
  const gain = audio.createGain();
  source.buffer = pluck(audio, frequency);
  gain.gain.value = volume;
  source.connect(gain).connect(audio.destination);
  source.start(at);
}

function tone(audio: AudioContext, options: { from: number; to?: number; at: number; length: number; volume: number; type?: OscillatorType }) {
  const { from, to = from, at, length, volume, type = 'sine' } = options;
  const osc = audio.createOscillator();
  const gain = audio.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(from, at);
  osc.frequency.exponentialRampToValueAtTime(to, at + length);
  gain.gain.setValueAtTime(0.0001, at);
  gain.gain.exponentialRampToValueAtTime(volume, at + 0.005);
  gain.gain.exponentialRampToValueAtTime(0.0001, at + length);
  osc.connect(gain).connect(audio.destination);
  osc.start(at);
  osc.stop(at + length + 0.02);
}

// D, E flat, G, A, B flat: the in scale, which is what makes a koto sound like one.
const D = 293.66, G = 392, A = 440, D5 = 587.33, E5 = 622.25, G5 = 783.99, A5 = 880, D6 = 1174.66;

const plays: Record<Sound, (audio: AudioContext, at: number) => void> = {
  tap: (audio, at) => tone(audio, { from: 900, to: 500, at, length: 0.045, volume: 0.07, type: 'triangle' }),
  tile: (audio, at) => {
    tone(audio, { from: 1250, to: 760, at, length: 0.05, volume: 0.1, type: 'triangle' });
    tone(audio, { from: 2600, to: 1800, at, length: 0.02, volume: 0.03 });
  },
  good: (audio, at) => [A, D5, G5].forEach((f, i) => koto(audio, f, at + i * 0.085)),
  done: (audio, at) => {
    [D, G, A, D5, E5, G5, A5, D6].forEach((f, i) => koto(audio, f, at + i * 0.09, 0.28));
    [D, A, D5].forEach((f) => koto(audio, f, at + 0.9, 0.24));
  },
  nudge: (audio, at) => {
    tone(audio, { from: 340, to: 230, at, length: 0.13, volume: 0.16, type: 'triangle' });
    tone(audio, { from: 300, to: 200, at: at + 0.13, length: 0.15, volume: 0.13, type: 'triangle' });
  },
  hint: (audio, at) => [2093, 2794, 5274].forEach((f, i) => tone(audio, { from: f, at: at + i * 0.012, length: 0.9 - i * 0.2, volume: 0.05 / (i + 1) })),
  // Only a buzz: the microphone is open, and would hear a note.
  listen: () => {},
  heard: (audio, at) => tone(audio, { from: 880, to: 587, at, length: 0.11, volume: 0.06 }),
  stamp: (audio, at) => {
    tone(audio, { from: 170, to: 60, at, length: 0.16, volume: 0.4 });
    tone(audio, { from: 900, to: 300, at, length: 0.04, volume: 0.08, type: 'triangle' });
  },
};

const buzz: Partial<Record<Sound, number | number[]>> = { good: [15, 40, 20], done: [20, 60, 20, 60, 40], nudge: 30, listen: 15, stamp: 25, tile: 6 };

export function chime(sound: Sound, delay = 0): void {
  if (!enabled) return;
  if (buzz[sound] && navigator.userActivation?.hasBeenActive !== false) navigator.vibrate?.(buzz[sound]);
  try {
    unlockSound();
    if (context) plays[sound](context, context.currentTime + 0.005 + delay);
  } catch {
    // No sound is fine.
  }
}
