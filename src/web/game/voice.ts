/**
 * The voice in and out. Browsers use the engine's Web Speech versions; the Capacitor apps use native
 * plugins, because their web views can't be relied on for either.
 */
import { SpeechRecognition } from '@capacitor-community/speech-recognition';
import { TextToSpeech } from '@capacitor-community/text-to-speech';
import { Capacitor } from '@capacitor/core';
import { createWebVoiceOutput } from '../../core/audio.js';
import type { HeardSpeech, VoiceInput, VoiceOutput } from '../../core/ports.js';
import { rubyToSpoken } from '../../core/ruby.js';
import type { Utterance } from '../../core/types.js';
import { createWebVoiceInput, VoiceError } from '../../core/speech.js';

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

/** Says one line, stopping any other first. True if it was said to the end. */
export async function sayLine(line: Utterance, rate: number): Promise<boolean> {
  hush();
  const mine = new AbortController();
  speaking = mine;
  await voiceOutput.say(line, { rate, signal: mine.signal }).catch(() => {});
  return !mine.signal.aborted;
}

let japanese: Promise<boolean> | undefined;
/** Whether this phone can say Japanese at all. Asked once: the answer takes a moment on some. */
export const canSpeakJapanese = () => (japanese ??= voiceOutput.hasJapaneseVoice().catch(() => false));

const nativeOutput: VoiceOutput = {
  hasJapaneseVoice: async () => (await TextToSpeech.isLanguageSupported({ lang: 'ja-JP' })).supported,
  async say(line, { rate, signal }) {
    if (signal?.aborted) return;
    const hush = () => void TextToSpeech.stop();
    signal?.addEventListener('abort', hush);
    await TextToSpeech.speak({ text: rubyToSpoken(line.jp), lang: 'ja-JP', rate, category: 'playback' }).catch(() => {});
    signal?.removeEventListener('abort', hush);
  },
};

export const voiceOutput: VoiceOutput = native ? nativeOutput : createWebVoiceOutput();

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

export const voiceInput: VoiceInput = native ? nativeInput : createWebVoiceInput();
