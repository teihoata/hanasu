/**
 * Recording her voice, in memory. Only one recording runs at a time, and never while speech is being
 * checked: some phones can't do both, and on those that can, checking may hear less well.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { hushPlace } from './ambience.js';
import { hush } from './voice.js';

export interface Recorded {
  sound: Blob;
  /** Whether anything louder than a quiet room was heard. */
  heard: boolean;
}

interface Options {
  /** Ends the recording by itself after this long. */
  maxMs?: number;
  onStart?: (startedAt: number) => void;
  /** Milliseconds from the start to the first sound. */
  onSound?: (ms: number) => void;
  onLevel?: (level: number) => void;
}

/** The one kind both iPhones and Androids play, for a diary that moves with her. */
const ANY_PHONE = 'audio/mp4;codecs=mp4a.40.2';

export const canRecord = () => typeof MediaRecorder !== 'undefined' && !!navigator.mediaDevices?.getUserMedia;

let current: { cancel: AbortController; stop: AbortController } | null = null;

/** Throws away whatever is being recorded and lets go of the microphone. */
export const stopRecording = () => current?.cancel.abort();

/** Null when it was cancelled. Throws when there is no microphone, or it isn't allowed. */
async function record(run: { cancel: AbortController; stop: AbortController }, { maxMs, onStart, onSound, onLevel }: Options): Promise<Recorded | null> {
  hush();
  stopRecording();
  current = run;
  hushPlace(true);
  let stream: MediaStream | undefined;
  let audio: AudioContext | undefined;
  let meter: ReturnType<typeof setInterval> | undefined;
  let limit: ReturnType<typeof setTimeout> | undefined;
  // Never from a pocket. Watched only once it has begun, since the phone's own question can hide the page.
  const away = () => document.hidden && run.cancel.abort();
  try {
    stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    if (run.cancel.signal.aborted) return null;
    // Speech needs no more than this, and it keeps the files small.
    const media = new MediaRecorder(stream, { audioBitsPerSecond: 32_000, ...(MediaRecorder.isTypeSupported(ANY_PHONE) ? { mimeType: ANY_PHONE } : {}) });
    audio = new AudioContext();
    const analyser = audio.createAnalyser();
    audio.createMediaStreamSource(stream).connect(analyser);
    const data = new Uint8Array(analyser.fftSize);
    const chunks: Blob[] = [];
    const ended = new Promise<void>((resolve, reject) => {
      media.ondataavailable = (event) => chunks.push(event.data);
      media.onstop = () => resolve();
      media.onerror = () => reject(new Error('Recording stopped'));
    });
    const end = () => media.state !== 'inactive' && media.stop();
    run.stop.signal.addEventListener('abort', end);
    run.cancel.signal.addEventListener('abort', end);
    const startedAt = Date.now();
    let heard = false;
    media.start();
    document.addEventListener('visibilitychange', away);
    onStart?.(startedAt);
    if (maxMs) limit = setTimeout(end, maxMs);
    meter = setInterval(() => {
      analyser.getByteTimeDomainData(data);
      const peak = data.reduce((max, v) => Math.max(max, Math.abs(v - 128) / 128), 0);
      // Louder than a quiet room.
      if (peak > 0.08 && !heard) {
        heard = true;
        onSound?.(Date.now() - startedAt);
      }
      onLevel?.(Math.min(1, peak * 2.5));
    }, 80);
    if (run.stop.signal.aborted) end();
    await ended;
    return run.cancel.signal.aborted ? null : { sound: new Blob(chunks, { type: media.mimeType }), heard };
  } finally {
    document.removeEventListener('visibilitychange', away);
    clearInterval(meter);
    clearTimeout(limit);
    stream?.getTracks().forEach((track) => track.stop());
    void audio?.close().catch(() => {});
    // Another recording may have taken over: then the place stays quiet for that one.
    if (current === run) {
      current = null;
      hushPlace(false);
    }
  }
}

/** A recording for a screen: it is thrown away if she leaves before stopping it. */
export function useRecorder() {
  const [recording, setRecording] = useState(false);
  const [levels, setLevels] = useState<number[]>([]);
  const mine = useRef<{ cancel: AbortController; stop: AbortController } | null>(null);
  useEffect(() => () => mine.current?.cancel.abort(), []);

  const start = useCallback(async (options: Options = {}): Promise<Recorded | null> => {
    const run = { cancel: new AbortController(), stop: new AbortController() };
    mine.current = run;
    setRecording(true);
    try {
      return await record(run, { ...options, onLevel: (level) => setLevels((before) => [...before.slice(-14), level]) });
    } finally {
      if (mine.current === run) {
        setRecording(false);
        setLevels([]);
      }
    }
  }, []);
  const stop = useCallback(() => mine.current?.stop.abort(), []);
  return { recording, levels, start, stop };
}
