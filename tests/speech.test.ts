import { expect, test, vi } from 'vitest';
import { createWebVoiceOutput, japaneseVoices, SLOW_RATE, type AudioGlobals, type Spoken } from '../src/core/audio.js';
import { createWebVoiceInput, inputModes, type Recognition, type RecognitionResultEvent } from '../src/core/speech.js';

class FakeRecognition implements Recognition {
  static last: FakeRecognition;
  lang = '';
  continuous = false;
  interimResults = false;
  maxAlternatives = 1;
  onresult: Recognition['onresult'] = null;
  onsoundstart: Recognition['onsoundstart'] = null;
  onspeechstart: Recognition['onspeechstart'] = null;
  onerror: Recognition['onerror'] = null;
  onend: Recognition['onend'] = null;
  stopped = false;
  constructor() {
    FakeRecognition.last = this;
  }
  start() {}
  stop() {
    this.stopped = true;
    this.onend?.();
  }
  abort() {}
  hear(transcripts: string[], isFinal = true) {
    const result = Object.assign(transcripts.map((transcript) => ({ transcript, confidence: 0.8 })), { isFinal });
    this.onresult?.({ resultIndex: 0, results: [result] } as RecognitionResultEvent);
  }
}

const input = () => createWebVoiceInput({ globals: { webkitSpeechRecognition: FakeRecognition }, now: () => 1000 });
const signal = () => new AbortController().signal;

test('push-to-talk hands back every guess on release', async () => {
  const release = new AbortController();
  const partial = vi.fn();
  const heard = input().listen({ signal: signal(), stop: release.signal, onPartial: partial });
  expect(FakeRecognition.last.lang).toBe('ja-JP');
  FakeRecognition.last.hear(['袋は大丈夫です', '袋は大丈夫']);
  release.abort();
  await expect(heard).resolves.toMatchObject({ guesses: [{ transcript: '袋は大丈夫です' }, { transcript: '袋は大丈夫' }], firstSoundMs: 0 });
  expect(partial).toHaveBeenCalledWith('袋は大丈夫です');
});

test('continuous listening ends the turn after a pause', async () => {
  vi.useFakeTimers();
  const heard = input().listen({ signal: signal(), continuous: true, silenceMs: 500 });
  FakeRecognition.last.hear(['はい']);
  await vi.advanceTimersByTimeAsync(500);
  expect(FakeRecognition.last.stopped).toBe(true);
  await expect(heard).resolves.toMatchObject({ guesses: [{ transcript: 'はい' }] });
  vi.useRealTimers();
});

test('cancelling keeps nothing, silence is not an error, a refused mic is', async () => {
  const cancel = new AbortController();
  const cancelled = input().listen({ signal: cancel.signal });
  FakeRecognition.last.hear(['はい']);
  cancel.abort();
  await expect(cancelled).resolves.toMatchObject({ guesses: [] });

  const quiet = input().listen({ signal: signal() });
  FakeRecognition.last.onerror?.({ error: 'no-speech' });
  await expect(quiet).resolves.toEqual({ guesses: [] });

  const refused = input().listen({ signal: signal() });
  FakeRecognition.last.onerror?.({ error: 'not-allowed' });
  await expect(refused).rejects.toMatchObject({ reason: 'denied' });
});

test('without a recogniser there is still a way to answer', async () => {
  const none = createWebVoiceInput({ globals: {} });
  await expect(none.support()).resolves.toBe('none');
  await expect(none.listen({ signal: signal() })).rejects.toMatchObject({ reason: 'unsupported' });
  expect(inputModes('none', false)).toEqual(['typing', 'tiles', 'self']);
  expect(inputModes('online', false, true)).not.toContain('speech');
  expect(inputModes('online', false)[0]).toBe('speech');
});

const voices = [
  { name: 'Samantha', lang: 'en-US' },
  { name: 'Basic', lang: 'ja_JP' },
  { name: 'Kyoko', lang: 'ja-JP' },
];

test('a Japanese voice is picked and the rate passed on', async () => {
  const spoken: Spoken[] = [];
  const globals: AudioGlobals = {
    speechSynthesis: {
      getVoices: () => voices,
      speak: (s) => {
        spoken.push(s);
        s.onend?.();
      },
      cancel: () => {},
    },
    SpeechSynthesisUtterance: class {
      lang = '';
      rate = 1;
      voice = null;
      onend = null;
      onerror = null;
      constructor(readonly text: string) {}
    },
  };
  expect(japaneseVoices(voices).map((v) => v.name)).toEqual(['Kyoko', 'Basic']);
  await createWebVoiceOutput({ globals }).say({ jp: '{駅|えき}です', en: '' }, { rate: SLOW_RATE });
  expect(spoken[0]).toMatchObject({ text: '駅です', lang: 'ja-JP', rate: 0.75, voice: { name: 'Kyoko' } });
});

test('with no voice it resolves quietly', async () => {
  const output = createWebVoiceOutput({ globals: {} });
  await expect(output.hasJapaneseVoice()).resolves.toBe(false);
  await expect(output.say({ jp: 'はい', en: '' }, { rate: 1 })).resolves.toBeUndefined();
});
