/**
 * Listen and repeat: each phrase is shown with its meaning, said, left a gap for her to say it, said
 * again, and then the next. It only moves on while it is playing, and only a tap starts it again.
 */
import { rubyToReading } from './ruby.js';
import type { RubyText } from './types.js';

/** `ready` is the moment with the meaning before the voice, `turn` is the gap that is hers. */
export type RepeatPhase = 'ready' | 'listen' | 'turn' | 'again';

export interface RepeatState {
  /** Which phrase, from 0. */
  at: number;
  phase: RepeatPhase;
  playing: boolean;
  finished: boolean;
}

export const READY_MS = 1500;
/** After the second hearing, before the next phrase comes up. */
export const AFTER_MS = 1500;
/** The shortest gap: long enough for a beginner to find even こんにちは. */
export const LEAST_GAP_MS = 4500;

/** How long she has: longer for a longer phrase, and when the voice is set slower. */
export function gapMs(jp: RubyText, rate: number): number {
  const sounds = rubyToReading(jp).replace(/[\s。、？！…「」ゃゅょャュョ]/g, '').length;
  return Math.max(LEAST_GAP_MS, Math.round((2500 + sounds * 450) / Math.min(1, rate)));
}

export interface Repeater {
  state(): RepeatState;
  /** Starts, or continues from the start of the phrase it stopped on. After the finish, starts over. */
  play(): void;
  pause(): void;
  /** On to the next phrase, still playing or still paused as it was. */
  skip(): void;
}

export function createRepeater(options: {
  count: number;
  /** Resolves when phrase `at` has been said. Anything but `said` means nobody heard it, or it was cut off. */
  say: (at: number) => Promise<'said' | 'stopped' | 'silent'>;
  /** Stops the voice. */
  hush: () => void;
  gap: (at: number) => number;
  changed: (state: RepeatState) => void;
}): Repeater {
  const { count, say, hush, gap, changed } = options;
  let state: RepeatState = { at: 0, phase: 'ready', playing: false, finished: false };
  /** Whatever was waiting from before a pause or a skip finds this has moved on, and does nothing. */
  let run = 0;
  let timer: ReturnType<typeof setTimeout> | undefined;

  const set = (now: Partial<RepeatState>) => {
    state = { ...state, ...now };
    changed(state);
  };
  const halt = () => {
    run++;
    clearTimeout(timer);
    hush();
  };
  const wait = (ms: number) => new Promise<void>((resolve) => (timer = setTimeout(resolve, ms)));

  async function from(start: number) {
    const mine = run;
    for (let at = start; at < count; at++) {
      set({ at, phase: 'ready', playing: true, finished: false });
      await wait(READY_MS);
      if (run !== mine) return;
      for (const phase of ['listen', 'again'] as const) {
        set({ phase });
        const said = await say(at);
        if (run !== mine) return;
        // Never on in silence: she would be repeating after nothing.
        if (said !== 'said') return set({ playing: false });
        if (phase === 'listen') set({ phase: 'turn' });
        await wait(phase === 'listen' ? gap(at) : AFTER_MS);
        if (run !== mine) return;
      }
    }
    set({ playing: false, finished: true });
  }

  return {
    state: () => state,
    play() {
      if (state.playing || !count) return;
      halt();
      void from(state.finished ? 0 : state.at);
    },
    pause() {
      if (!state.playing) return;
      halt();
      set({ playing: false });
    },
    skip() {
      if (state.finished) return;
      const { playing } = state;
      halt();
      if (state.at + 1 >= count) return set({ playing: false, finished: true });
      if (playing) void from(state.at + 1);
      else set({ at: state.at + 1, phase: 'ready' });
    },
  };
}
