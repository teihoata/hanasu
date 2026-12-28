/* eslint-disable @typescript-eslint/no-non-null-assertion -- every index and lookup here is in range by construction */
/**
 * Hearing the learner with the Web Speech API. The browser's objects are passed in (they default to
 * the global ones), so this file needs no DOM and runs in tests.
 */
import type { HeardSpeech, VoiceInput, VoiceInputSupport } from './ports.js';
import type { InputMode } from './types.js';

export interface RecognitionResultEvent {
  resultIndex: number;
  results: ArrayLike<ArrayLike<{ transcript: string; confidence?: number }> & { isFinal: boolean }>;
}

/** The parts of the browser's SpeechRecognition that are used. */
export interface Recognition {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((event: RecognitionResultEvent) => void) | null;
  onsoundstart: (() => void) | null;
  onspeechstart: (() => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
  start(): void;
  stop(): void;
  abort(): void;
}

export interface SpeechGlobals {
  SpeechRecognition?: new () => Recognition;
  webkitSpeechRecognition?: new () => Recognition;
}

export type VoiceErrorReason = 'unsupported' | 'denied' | 'network' | 'no-microphone' | 'memory' | 'failed';

export class VoiceError extends Error {
  constructor(readonly reason: VoiceErrorReason) {
    super(`Voice input: ${reason}`);
    this.name = 'VoiceError';
  }
}

export interface VoiceInputOptions {
  globals?: SpeechGlobals;
  now?: () => number;
}

const REASONS: Record<string, VoiceErrorReason> = {
  'not-allowed': 'denied',
  'service-not-allowed': 'denied',
  network: 'network',
  'audio-capture': 'no-microphone',
};

export function createWebVoiceInput(options: VoiceInputOptions = {}): VoiceInput {
  const globals = options.globals ?? (globalThis as SpeechGlobals);
  const now = options.now ?? Date.now;
  const Engine = () => globals.SpeechRecognition ?? globals.webkitSpeechRecognition;

  return {
    support: async (): Promise<VoiceInputSupport> => (Engine() ? 'online' : 'none'),

    listen({ signal, onPartial, stop, continuous = false, silenceMs = 1200 }) {
      const Recogniser = Engine();
      if (!Recogniser) return Promise.reject(new VoiceError('unsupported'));
      if (signal.aborted) return Promise.resolve({ guesses: [] });

      return new Promise<HeardSpeech>((resolve, reject) => {
        const recognition = new Recogniser();
        recognition.lang = 'ja-JP';
        recognition.continuous = continuous;
        recognition.interimResults = true;
        recognition.maxAlternatives = 5;

        const startedAt = now();
        let firstSoundMs: number | undefined;
        let guesses: HeardSpeech['guesses'] = [];
        let settled: HeardSpeech['guesses'][] = [];
        let timer: ReturnType<typeof setTimeout> | undefined;
        const sound = () => (firstSoundMs ??= now() - startedAt);

        const finish = (error?: VoiceError) => {
          clearTimeout(timer);
          signal.removeEventListener('abort', cancel);
          stop?.removeEventListener('abort', release);
          recognition.onresult = recognition.onerror = recognition.onend = null;
          recognition.onsoundstart = recognition.onspeechstart = null;
          if (error) reject(error);
          else resolve({ guesses: signal.aborted ? [] : guesses, ...(firstSoundMs === undefined ? {} : { firstSoundMs }) });
        };
        const cancel = () => {
          recognition.abort();
          finish();
        };
        // Letting go of the button: the recogniser still gets to hand over its last words.
        const release = () => recognition.stop();

        recognition.onsoundstart = recognition.onspeechstart = sound;
        recognition.onresult = (event) => {
          sound();
          settled = [];
          let interim = '';
          for (let i = 0; i < event.results.length; i++) {
            const result = event.results[i]!;
            if (result.isFinal) settled.push(Array.from(result, ({ transcript, confidence }) => ({ transcript, confidence })));
            else interim += result[0]?.transcript ?? '';
          }
          // Phrases are joined in the order said. Each keeps its own alternatives, best first.
          const depth = Math.max(0, ...settled.map((phrase) => phrase.length));
          guesses = Array.from({ length: depth }, (_, n) => ({
            transcript: settled.map((phrase) => (phrase[n] ?? phrase[0])!.transcript).join('') + interim,
            confidence: settled[0]?.[n]?.confidence,
          }));
          if (!guesses.length && interim) guesses = [{ transcript: interim, confidence: undefined }];
          onPartial?.(guesses[0]?.transcript ?? '');
          // Turn detection: a pause after talking ends the turn.
          if (continuous) {
            clearTimeout(timer);
            timer = setTimeout(release, silenceMs);
          }
        };
        recognition.onerror = ({ error }) => {
          if (error === 'no-speech' || error === 'aborted') return finish();
          finish(new VoiceError(REASONS[error] ?? 'failed'));
        };
        recognition.onend = () => finish();
        signal.addEventListener('abort', cancel);
        stop?.addEventListener('abort', release);
        try {
          recognition.start();
          if (stop?.aborted) release();
        } catch {
          finish(new VoiceError('failed'));
        }
      });
    },
  };
}

/** The ways the learner can answer here and now, best first. There is always one that needs no mic. */
export function inputModes(support: VoiceInputSupport, quietMode: boolean, offline = false): InputMode[] {
  const canSpeak = !quietMode && support !== 'none' && !(offline && support === 'online');
  return canSpeak ? ['speech', 'typing', 'tiles', 'self'] : quietMode ? ['typing', 'tiles'] : ['typing', 'tiles', 'self'];
}
