/**
 * Listening in the Android app, through the app's own plugin (android/.../speech/SpeechPlugin.java).
 * It tries the phone's speech services and has a recogniser of its own for when none will do.
 */
import { type PluginListenerHandle, registerPlugin } from '@capacitor/core';
import type { ListenState, VoiceInput } from '../../core/ports.js';
import { VoiceError, type VoiceErrorReason } from '../../core/speech.js';

interface HanasuSpeech {
  status(options: { offline: boolean }): Promise<{ engine: 'phone' | 'inside' | 'none' }>;
  listen(options: { offline: boolean }): Promise<{ matches: string[] }>;
  stop(): Promise<void>;
  cancel(): Promise<void>;
  addListener(event: 'partial', heard: (data: { matches: string[] }) => void): Promise<PluginListenerHandle>;
  addListener(event: 'state', changed: (data: { state: ListenState }) => void): Promise<PluginListenerHandle>;
  removeAllListeners(): Promise<void>;
}

const Speech = registerPlugin<HanasuSpeech>('HanasuSpeech');

const REASONS: VoiceErrorReason[] = ['denied', 'no-microphone', 'memory'];

export const androidInput: VoiceInput = {
  async support() {
    const { engine } = await Speech.status({ offline: !navigator.onLine }).catch(() => ({ engine: 'none' as const }));
    return engine === 'phone' ? 'online' : engine === 'inside' ? 'on-device' : 'none';
  },

  async listen({ signal, stop, onPartial, onState }) {
    if (signal.aborted) return { guesses: [] };
    const started = performance.now();
    let firstSoundMs: number | undefined;
    const cancel = () => void Speech.cancel().catch(() => {});
    const release = () => void Speech.stop().catch(() => {});
    await Speech.removeAllListeners();
    await Speech.addListener('partial', ({ matches }) => {
      firstSoundMs ??= Math.round(performance.now() - started);
      onPartial?.(matches[0] ?? '');
    });
    await Speech.addListener('state', ({ state }) => onState?.(state));
    signal.addEventListener('abort', cancel);
    stop?.addEventListener('abort', release);
    try {
      const listening = Speech.listen({ offline: !navigator.onLine });
      if (stop?.aborted) release();
      const { matches } = await listening;
      return { guesses: signal.aborted ? [] : matches.map((transcript) => ({ transcript })), firstSoundMs };
    } catch (error) {
      const code = (error as { code?: string }).code;
      throw new VoiceError(REASONS.find((reason) => reason === code) ?? 'failed');
    } finally {
      signal.removeEventListener('abort', cancel);
      stop?.removeEventListener('abort', release);
      await Speech.removeAllListeners();
    }
  },
};
