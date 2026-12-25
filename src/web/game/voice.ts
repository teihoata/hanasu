/**
 * The voice in and out, for browsers and for the Capacitor apps (whose web views can't be relied on
 * for either). Aborting `listen` means "I'm done talking": it resolves with what was heard.
 */
import { SpeechRecognition } from '@capacitor-community/speech-recognition';
import { TextToSpeech } from '@capacitor-community/text-to-speech';
import { Capacitor } from '@capacitor/core';
import type { HeardSpeech, VoiceInput, VoiceOutput } from '../../core/ports.js';
import { rubyToPlain } from '../../core/ruby.js';

const native = Capacitor.isNativePlatform();
const synth = () => ('speechSynthesis' in window ? window.speechSynthesis : undefined);

function japaneseVoice(): Promise<SpeechSynthesisVoice | undefined> {
  const s = synth();
  if (!s) return Promise.resolve(undefined);
  const find = () => s.getVoices().find((voice) => voice.lang.replace('_', '-').startsWith('ja'));
  if (s.getVoices().length) return Promise.resolve(find());
  // Voices arrive late on the first call.
  return new Promise((resolve) => {
    const done = () => resolve(find());
    s.addEventListener('voiceschanged', done, { once: true });
    setTimeout(done, 700);
  });
}

/** iPhones only speak once something has been said from a tap. Call this from the tap. */
export function unlockVoice(): void {
  if (!native) synth()?.speak(new SpeechSynthesisUtterance(''));
}

export const voiceOutput: VoiceOutput = {
  async hasJapaneseVoice() {
    if (native) return (await TextToSpeech.isLanguageSupported({ lang: 'ja-JP' })).supported;
    return !!(await japaneseVoice());
  },

  async say(line, { rate, signal }) {
    if (signal?.aborted) return;
    const text = rubyToPlain(line.jp);
    if (line.audio) {
      const audio = new Audio(`/audio/${line.audio}`);
      audio.playbackRate = rate;
      signal?.addEventListener('abort', () => audio.pause());
      await new Promise<void>((resolve) => {
        audio.onended = audio.onerror = audio.onpause = () => resolve();
        audio.play().catch(() => resolve());
      });
      return;
    }
    if (native) {
      signal?.addEventListener('abort', () => void TextToSpeech.stop());
      await TextToSpeech.speak({ text, lang: 'ja-JP', rate, category: 'playback' }).catch(() => {});
      return;
    }
    const s = synth();
    const voice = await japaneseVoice();
    if (!s || !voice || signal?.aborted) return;
    s.cancel();
    await new Promise<void>((resolve) => {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'ja-JP';
      utterance.voice = voice;
      utterance.rate = rate;
      // Some browsers never fire `end`, so don't wait for ever.
      const timer = setTimeout(resolve, 2000 + (text.length * 350) / rate);
      utterance.onend = utterance.onerror = () => {
        clearTimeout(timer);
        resolve();
      };
      signal?.addEventListener('abort', () => {
        s.cancel();
        clearTimeout(timer);
        resolve();
      });
      s.speak(utterance);
    });
  },
};

/** The parts of the Web Speech API we use; TypeScript doesn't ship them. */
interface Recogniser {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string; confidence: number }> & { isFinal: boolean }> }) => void) | null;
  onsoundstart: (() => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
  start(): void;
  stop(): void;
  abort(): void;
}

function recogniserClass(): (new () => Recogniser) | undefined {
  const w = window as unknown as { SpeechRecognition?: new () => Recogniser; webkitSpeechRecognition?: new () => Recogniser };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition;
}

export class VoiceError extends Error {
  constructor(readonly reason: 'denied' | 'network' | 'failed') {
    super(`Voice input ${reason}`);
  }
}

export const voiceInput: VoiceInput = {
  async support() {
    if (native) {
      const { available } = await SpeechRecognition.available().catch(() => ({ available: false }));
      return available ? 'online' : 'none';
    }
    return recogniserClass() ? 'online' : 'none';
  },

  listen(options) {
    return native ? listenNative(options) : listenWeb(options);
  },
};

function listenWeb({ signal, onPartial }: Parameters<VoiceInput['listen']>[0]): Promise<HeardSpeech> {
  const Recognition = recogniserClass();
  if (!Recognition) return Promise.reject(new VoiceError('failed'));
  return new Promise((resolve, reject) => {
    const recogniser = new Recognition();
    const started = performance.now();
    let firstSoundMs: number | undefined;
    let guesses: HeardSpeech['guesses'] = [];
    const heardSound = () => (firstSoundMs ??= Math.round(performance.now() - started));
    const stop = () => recogniser.stop();
    const giveUp = setTimeout(stop, 12_000);
    recogniser.lang = 'ja-JP';
    recogniser.interimResults = true;
    recogniser.maxAlternatives = 5;
    recogniser.onsoundstart = heardSound;
    recogniser.onresult = (event) => {
      heardSound();
      const results = Array.from(event.results);
      const count = Math.max(...results.map((result) => result.length));
      guesses = Array.from({ length: count }, (_, i) => ({
        transcript: results.map((result) => (result[i] ?? result[0])?.transcript ?? '').join(''),
        confidence: results.at(-1)?.[i]?.confidence || undefined,
      }));
      onPartial?.(guesses[0]?.transcript ?? '');
    };
    const finish = () => {
      clearTimeout(giveUp);
      signal.removeEventListener('abort', stop);
    };
    recogniser.onerror = ({ error }) => {
      if (error === 'no-speech' || error === 'aborted') return;
      finish();
      reject(new VoiceError(error === 'not-allowed' || error === 'service-not-allowed' ? 'denied' : error === 'network' ? 'network' : 'failed'));
    };
    recogniser.onend = () => {
      finish();
      resolve({ guesses, firstSoundMs });
    };
    signal.addEventListener('abort', stop);
    try {
      recogniser.start();
    } catch {
      finish();
      reject(new VoiceError('failed'));
    }
  });
}

async function listenNative({ signal, onPartial }: Parameters<VoiceInput['listen']>[0]): Promise<HeardSpeech> {
  const permission = await SpeechRecognition.requestPermissions();
  if (permission.speechRecognition !== 'granted') throw new VoiceError('denied');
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
  const giveUp = setTimeout(stop, 12_000);
  try {
    await SpeechRecognition.start({ language: 'ja-JP', maxResults: 5, partialResults: true, popup: false });
    if (signal.aborted) stop();
    await finished;
  } catch {
    throw new VoiceError('failed');
  } finally {
    clearTimeout(quiet);
    clearTimeout(giveUp);
    signal.removeEventListener('abort', stop);
    await SpeechRecognition.removeAllListeners();
  }
  return { guesses: matches.map((transcript) => ({ transcript })), firstSoundMs };
}
