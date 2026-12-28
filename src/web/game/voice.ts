/**
 * The voice in and out. Lines are said from the recordings that come with the app (recordings.ts),
 * and by the phone's own voice where there is none. For that, and for listening, browsers use Web
 * Speech and the Capacitor apps native plugins (Android has its own, android.ts), because their web views can't be relied on for either.
 */
import { SpeechRecognition } from '@capacitor-community/speech-recognition';
import { TextToSpeech } from '@capacitor-community/text-to-speech';
import { Capacitor } from '@capacitor/core';
import { createWebVoiceOutput } from '../../core/audio.js';
import type { HeardSpeech, VoiceInput, VoiceOutput } from '../../core/ports.js';
import { rubyToSpoken } from '../../core/ruby.js';
import type { Utterance } from '../../core/types.js';
import { createWebVoiceInput, VoiceError } from '../../core/speech.js';
import { androidInput } from './android.js';
import { find, sayRecorded } from './recordings.js';
import { freshSound } from './sound.js';

export { VoiceError };

const native = Capacitor.isNativePlatform();

let unlocked = false;

/** iPhones only speak once something has been said from a tap. Called from the first tap anywhere. */
export function unlockVoice(): void {
  if (unlocked || native || !('speechSynthesis' in window)) return;
  unlocked = true;
  const silence = new SpeechSynthesisUtterance(' ');
  silence.volume = 0;
  window.speechSynthesis.speak(silence);
}

let speaking: AbortController | null = null;

/** Stops whatever is being said, whoever asked for it. The microphone must never hear the phone. */
export const hush = () => speaking?.abort();

/**
 * On an iPhone, sound like ours is silent while the ring switch is off unless the page says that it
 * is playback. It goes back to automatic afterwards, or the microphone would get nothing.
 */
const playback = (on: boolean) => {
  const session = (navigator as { audioSession?: { type: string } }).audioSession;
  if (session) session.type = on ? 'playback' : 'auto';
};

/** `silent`: there was nothing to hear it with, which the screen then says (components/Unheard.tsx). */
export type Said = 'said' | 'stopped' | 'silent';

let missed: { line: Utterance; rate: number } | null = null;
const watchers = new Set<() => void>();
const miss = (now: typeof missed) => {
  if (now === missed) return;
  missed = now;
  watchers.forEach((changed) => changed());
};
/** The last line that made no sound, until one does or the screen changes. */
export const unheard = () => missed?.line ?? null;
export const watchUnheard = (changed: () => void) => {
  watchers.add(changed);
  return () => void watchers.delete(changed);
};
export const dismissUnheard = () => miss(null);
/** From a tap, so the sound can be started over: a phone's can get stuck. */
export function sayAgain(): void {
  if (!missed) return;
  const { line, rate } = missed;
  miss(null);
  freshSound();
  void sayLine(line, rate);
}

/** Says one line, stopping any other first. */
export async function sayLine(line: Utterance, rate: number): Promise<Said> {
  hush();
  const mine = new AbortController();
  speaking = mine;
  playback(true);
  let heard = await sayRecorded(line, rate, mine.signal).catch(() => false);
  if (!heard && !mine.signal.aborted && (await phoneSpeaks())) {
    heard = true;
    await phoneVoice.say(line, { rate, signal: mine.signal }).catch(() => {});
  }
  // A newer line may be talking by now.
  if (speaking === mine) playback(false);
  if (mine.signal.aborted) return 'stopped';
  miss(heard ? null : { line, rate });
  return heard ? 'said' : 'silent';
}

let japanese: Promise<boolean> | undefined;
/** Whether the phone has a Japanese voice of its own. The answer takes a moment on some, and a no is asked again: voices can arrive late. */
const phoneSpeaks = () =>
  (japanese ??= phoneVoice
    .hasJapaneseVoice()
    .catch(() => false)
    .then((has) => {
      if (!has) japanese = undefined;
      return has;
    }));

/** Whether this line can be heard here, from a recording or the phone's own voice. */
export const canSay = async (line: Utterance): Promise<boolean> => !!(await find(line).catch(() => null)) || phoneSpeaks();

const nativeOutput: VoiceOutput = {
  hasJapaneseVoice: async () => (await TextToSpeech.isLanguageSupported({ lang: 'ja-JP' })).supported,
  async say(line, { rate, signal }) {
    if (signal?.aborted) return;
    const stop = () => void TextToSpeech.stop();
    signal?.addEventListener('abort', stop);
    await TextToSpeech.speak({ text: rubyToSpoken(line.jp), lang: 'ja-JP', rate, category: 'playback' }).catch(() => {});
    signal?.removeEventListener('abort', stop);
  },
};

/** For the few lines nobody recorded, such as an unusual name, and until a recording has been fetched. */
const phoneVoice: VoiceOutput = native ? nativeOutput : createWebVoiceOutput();

/** The iPhone app's. */
async function listenNative({ signal, stop: release, onPartial }: Parameters<VoiceInput['listen']>[0]): Promise<HeardSpeech> {
  const permission = await SpeechRecognition.requestPermissions();
  if (permission.speechRecognition !== 'granted') throw new VoiceError('denied');
  if (signal.aborted) return { guesses: [] };
  const started = performance.now();
  let firstSoundMs: number | undefined;
  let matches: string[] = [];
  let quiet: ReturnType<typeof setTimeout> | undefined;
  let done: () => void = () => {};
  const finished = new Promise<void>((resolve) => (done = resolve));
  const stop = () => {
    void SpeechRecognition.stop().catch(() => {});
    // The last partial result can trail the stop.
    setTimeout(done, 400);
  };
  await SpeechRecognition.removeAllListeners();
  await SpeechRecognition.addListener('partialResults', (data) => {
    matches = data.matches;
    firstSoundMs ??= Math.round(performance.now() - started);
    onPartial?.(matches[0] ?? '');
    clearTimeout(quiet);
    quiet = setTimeout(stop, 1800);
  });
  signal.addEventListener('abort', stop);
  release?.addEventListener('abort', stop);
  const giveUp = setTimeout(stop, 12_000);
  try {
    await SpeechRecognition.start({ language: 'ja-JP', maxResults: 5, partialResults: true, popup: false });
    if (signal.aborted || release?.aborted) stop();
    await finished;
  } catch {
    throw new VoiceError('failed');
  } finally {
    clearTimeout(quiet);
    clearTimeout(giveUp);
    signal.removeEventListener('abort', stop);
    release?.removeEventListener('abort', stop);
    await SpeechRecognition.removeAllListeners();
  }
  return { guesses: signal.aborted ? [] : matches.map((transcript) => ({ transcript })), firstSoundMs };
}

const nativeInput: VoiceInput = {
  async support() {
    const { available } = await SpeechRecognition.available().catch(() => ({ available: false }));
    return available ? 'online' : 'none';
  },
  listen: listenNative,
};

export const voiceInput: VoiceInput = !native ? createWebVoiceInput() : Capacitor.getPlatform() === 'android' ? androidInput : nativeInput;
