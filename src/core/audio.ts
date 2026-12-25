/* eslint-disable @typescript-eslint/no-non-null-assertion -- every index and lookup here is in range by construction */
/**
 * Saying lines to the learner: a bundled recording if there is one, else the device's Japanese
 * voice, else silence after a moment, so the game can show the text instead. The browser's objects
 * are passed in (they default to the global ones), so this file needs no DOM.
 */
import type { VoiceOutput } from './ports.js';
import { rubyToSpoken } from './ruby.js';
import type { Utterance } from './types.js';

export const NATURAL_RATE = 1;
export const SLOW_RATE = 0.75;

export interface Voice {
  name: string;
  lang: string;
  localService?: boolean;
  default?: boolean;
}

export interface Spoken {
  lang: string;
  rate: number;
  voice: Voice | null;
  onend: (() => void) | null;
  onerror: (() => void) | null;
}

export interface Synthesis {
  getVoices(): Voice[];
  speak(spoken: Spoken): void;
  cancel(): void;
  addEventListener?(type: 'voiceschanged', listener: () => void): void;
}

export interface Player {
  playbackRate: number;
  onended: (() => void) | null;
  onerror: (() => void) | null;
  play(): Promise<void>;
  pause(): void;
}

export interface AudioGlobals {
  speechSynthesis?: Synthesis;
  SpeechSynthesisUtterance?: new (text: string) => Spoken;
  Audio?: new (src: string) => Player;
}

export interface VoiceOutputOptions {
  globals?: AudioGlobals;
  /** How long to wait for the voice list, which some browsers fill late. */
  voiceWaitMs?: number;
  /** The name of the voice the learner picked, if they did. */
  voiceName?: () => string | undefined;
}

/** Voices that sound most like a person, on the phones and computers that have them. */
const PREFERRED = ['nanami', 'kyoko', 'o-ren', 'otoya', 'hattori', 'google 日本語', 'haruka', 'ayumi'];

export function japaneseVoices(voices: Voice[]): Voice[] {
  const rank = (voice: Voice) => {
    const name = voice.name.toLowerCase();
    const liked = PREFERRED.findIndex((known) => name.includes(known));
    const enhanced = /natural|enhanced|premium|neural/.test(name) ? -100 : 0;
    return enhanced + (liked === -1 ? PREFERRED.length : liked);
  };
  return voices.filter((voice) => /^ja([-_]|$)/i.test(voice.lang)).sort((a, b) => rank(a) - rank(b));
}

export function createWebVoiceOutput(options: VoiceOutputOptions = {}): VoiceOutput {
  const globals = options.globals ?? (globalThis as AudioGlobals);
  const wait = options.voiceWaitMs ?? 1500;

  async function voices(): Promise<Voice[]> {
    const synth = globals.speechSynthesis;
    if (!synth) return [];
    const now = synth.getVoices();
    if (now.length || !synth.addEventListener) return japaneseVoices(now);
    await new Promise<void>((resolve) => {
      const timer = setTimeout(resolve, wait);
      synth.addEventListener?.('voiceschanged', () => {
        clearTimeout(timer);
        resolve();
      });
    });
    return japaneseVoices(synth.getVoices());
  }

  /** Runs `start` and resolves when it reports the end, is stopped, or has taken far too long. */
  function until(signal: AbortSignal | undefined, limitMs: number, start: (done: () => void) => () => void) {
    return new Promise<void>((resolve) => {
      if (signal?.aborted) return resolve();
      let finished = false;
      let stop = () => {};
      const done = () => {
        if (finished) return;
        finished = true;
        clearTimeout(timer);
        signal?.removeEventListener('abort', abort);
        resolve();
      };
      const abort = () => {
        stop();
        done();
      };
      // Some browsers never report the end of a line: don't leave the scene waiting.
      const timer = setTimeout(abort, limitMs);
      signal?.addEventListener('abort', abort);
      stop = start(done);
    });
  }

  async function speak(line: Utterance, rate: number, signal?: AbortSignal): Promise<void> {
    const synth = globals.speechSynthesis;
    const Spoken = globals.SpeechSynthesisUtterance;
    const text = rubyToSpoken(line.jp);
    const voice = await voices().then((all) => all.find((v) => v.name === options.voiceName?.()) ?? all[0]);
    // With no Japanese voice, an English one would read nonsense: better to stay quiet.
    if (!synth || !Spoken || !voice) return;
    await until(signal, 3000 + (text.length * 400) / rate, (done) => {
      const spoken = new Spoken(text);
      spoken.lang = 'ja-JP';
      spoken.voice = voice;
      spoken.rate = rate;
      spoken.onend = spoken.onerror = done;
      synth.cancel();
      synth.speak(spoken);
      return () => synth.cancel();
    });
  }

  return {
    hasJapaneseVoice: async () => !!globals.SpeechSynthesisUtterance && (await voices()).length > 0,

    async say(line, { rate, signal }) {
      if (signal?.aborted) return;
      const Audio = globals.Audio;
      if (!line.audio || !Audio) return speak(line, rate, signal);
      let failed = false;
      await until(signal, 60_000, (done) => {
        const player = new Audio(`/audio/${line.audio!.replace(/^\/?(audio\/)?/, '')}`);
        const fail = () => {
          failed = true;
          done();
        };
        player.playbackRate = rate;
        player.onended = done;
        player.onerror = fail;
        player.play().catch(fail);
        return () => player.pause();
      });
      if (failed) await speak(line, rate, signal);
    },
  };
}
