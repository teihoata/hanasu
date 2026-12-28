/**
 * What the game needs from the outside world. Each has a web version, a native (Capacitor) version
 * where the web one falls short, and a fake for tests. The game only ever sees these.
 */
import type { LearnerTurn, PartnerTurn, Scenario, SpeechEvaluation, UserProgress, Utterance } from './types.js';

export interface VoiceOutput {
  /** False when the device has no Japanese voice, so the screen can say how to add one. */
  hasJapaneseVoice(): Promise<boolean>;
  /** Resolves when the line has been said, or straight away if `signal` stops it. */
  say(line: Utterance, options: { rate: number; signal?: AbortSignal }): Promise<void>;
}

export type VoiceInputSupport =
  /** Works with no connection. */
  | 'on-device'
  /** The browser or phone sends audio to its maker's service. The learner is told so first. */
  | 'online'
  /** Fall back to typing, tiles, or recording and comparing by ear. */
  | 'none';

export type ListenState = 'wait' | 'ready' | 'again' | 'thinking';

export interface VoiceInput {
  support(): Promise<VoiceInputSupport>;
  /** Listens for one answer in Japanese. No guesses means nothing was heard. */
  listen(options: {
    /** Cancels: nothing is kept. */
    signal: AbortSignal;
    onPartial?: (text: string) => void;
    /**
     * For a listener that takes a while to open the microphone, as the Android app's may. `wait`: not
     * listening yet. `again`: listening, after something failed, so say it once more. `thinking`: done
     * listening. One that never says any of these is listening from the start.
     */
    onState?: (state: ListenState) => void;
    /** Push-to-talk: abort this on release, and what was heard so far is returned. */
    stop?: AbortSignal;
    /** Keep listening through short pauses, and end the turn after `silenceMs` of quiet. */
    continuous?: boolean;
    silenceMs?: number;
  }): Promise<HeardSpeech>;
}

export interface HeardSpeech {
  /** Best first. */
  guesses: { transcript: string; confidence?: number }[];
  /** From the start of listening to the first sound. */
  firstSoundMs?: number;
}

export interface ProgressStore {
  /** Null on first run. */
  load(): Promise<UserProgress | null>;
  save(progress: UserProgress): Promise<void>;
}

export interface ConversationPartner {
  /** Judges the answer and picks what the partner says next. Null ends the scene. */
  reply(input: {
    scenario: Scenario;
    turn: LearnerTurn;
    heard: HeardSpeech;
    signal: AbortSignal;
  }): Promise<{ evaluation: SpeechEvaluation; next: PartnerTurn | null }>;
}
