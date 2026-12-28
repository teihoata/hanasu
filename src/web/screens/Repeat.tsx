/**
 * Listen and repeat: a place's phrases one after another, hands free. Nothing is judged and nothing
 * is saved. The order and the timing are in core/repeat.ts.
 */
import { useEffect, useRef, useState } from 'react';
import { findChunk } from '../../content/index.js';
import { createRepeater, gapMs, type Repeater, type RepeatState } from '../../core/repeat.js';
import type { Scenario, Utterance } from '../../core/types.js';
import { speaker } from '../../core/voices.js';
import { Icon } from '../components/Icon.js';
import { Japanese, Romaji } from '../components/Japanese.js';
import { Bar, Button, TopBar, useSay, Wave } from '../components/ui.js';
import { go, touched, useGame } from '../game/state.js';
import { prepare } from '../game/recordings.js';
import { dismissUnheard, hush } from '../game/voice.js';

/** The first example of each phrase on the place's page, as that page lists them. */
const phrases = (scene: Scenario): Utterance[] =>
  (scene.introduces.length ? scene.introduces : scene.reviews.flatMap((id) => findChunk(id) ?? [])).flatMap((chunk) => chunk.examples.slice(0, 1));

export function RepeatScreen({ scene }: { scene: Scenario }) {
  const { settings } = useGame();
  const say = useSay();
  const [lines] = useState(() => phrases(scene));
  const [state, setState] = useState<RepeatState>({ at: 0, phase: 'ready', playing: false, finished: false });
  const [started, setStarted] = useState(false);
  const repeater = useRef<Repeater>(null);
  // The repeater outlives a render, and must speak at today's speed.
  const now = useRef({ say, rate: settings.speechRate });
  useEffect(() => {
    now.current = { say, rate: settings.speechRate };
  });

  useEffect(() => {
    const made = createRepeater({
      count: lines.length,
      say: (at) => now.current.say(lines[at] as Utterance),
      hush,
      gap: (at) => gapMs((lines[at] as Utterance).jp, now.current.rate),
      changed: (next) => {
        setState(next);
        if (next.playing) setStarted(true);
      },
    });
    repeater.current = made;
    // Phrases from another place have their voices in its pack: fetch them all now, for later offline.
    void prepare(lines.flatMap((line) => (line.by ? [speaker(line.by).pack] : [])));
    // A tick later, so a screen that is gone at once says nothing. A page just opened waits for a tap.
    let here = true;
    void Promise.resolve().then(() => {
      if (here && touched() && !document.hidden) made.play();
    });
    const away = () => {
      if (document.hidden) made.pause();
    };
    document.addEventListener('visibilitychange', away);
    window.addEventListener('pagehide', made.pause);
    return () => {
      here = false;
      made.pause();
      document.removeEventListener('visibilitychange', away);
      window.removeEventListener('pagehide', made.pause);
    };
  }, [lines]);

  useKeptAwake(state.playing);

  const { at, phase, playing, finished } = state;
  const line = lines[at];
  const yours = playing && phase === 'turn';
  const hearing = playing && (phase === 'listen' || phase === 'again');
  const sign = !playing ? (started ? 'Paused' : 'Ready when you are') : yours ? 'Your turn: say it' : phase === 'ready' ? 'Get ready' : phase === 'again' ? 'Listen again' : 'Listen';

  const toggle = () => {
    if (playing) return repeater.current?.pause();
    dismissUnheard();
    repeater.current?.play();
  };

  return (
    <div>
      <TopBar title="Listen and repeat" back={`/scene/${scene.id}`} />
      <main className="page-column space-y-5">
        {/* One region that stays, and speaks only where it won't talk over the Japanese. */}
        <p className="sr-only" role="status">
          {finished ? 'That’s all of them' : yours ? 'Your turn' : !playing && started ? 'Paused' : ''}
        </p>
        {finished || !line ? (
          <div className="enter space-y-5 text-center">
            <h2 className="text-2xl font-bold">
              That’s all of them
            </h2>
            <p>Go round again as often as you like. It gets easier to say.</p>
            <Button autoFocus onClick={toggle}>
              <Icon name="repeat" /> Again
            </Button>
            <Button kind="quiet" onClick={() => go(`/scene/${scene.id}`)}>
              Back to the scene
            </Button>
          </div>
        ) : (
          <>
            <Bar value={at / lines.length} label={`Phrase ${at + 1} of ${lines.length}`} />
            <p className="text-center text-sm font-bold text-ink-soft" aria-hidden="true">
              {at + 1} of {lines.length}
            </p>
            <div className="slip space-y-2 p-5 text-center">
              <p className="text-xl font-bold">{line.en}</p>
              <Japanese text={line.jp} className="spoken-line block" />
              <Romaji text={line.jp} romaji={line.romaji} />
            </div>
            {/* Told apart by the words, the picture and the edge, not by colour alone. */}
            <div
              data-phase={playing ? phase : 'paused'}
              className={`flex min-h-24 items-center justify-center gap-3 rounded-[1.25rem] p-4 text-2xl font-bold ${
                yours ? 'border-4 border-on-shu bg-shu text-on-shu outline-4 outline-shu' : hearing ? 'border-4 border-dashed border-ai-ink text-ai-ink' : 'border-4 border-thread text-ink-soft'
              }`}
            >
              <Icon name={!playing ? (started ? 'pause' : 'play') : yours ? 'mic' : 'ear'} size={36} />
              <span>{sign}</span>
              {hearing && <Wave on bars={5} />}
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Button onClick={toggle}>
                <Icon name={playing ? 'pause' : 'play'} /> {playing ? 'Pause' : started ? 'Continue' : 'Start'}
              </Button>
              <Button kind="quiet" onClick={() => repeater.current?.skip()}>
                <Icon name="next" /> Skip
              </Button>
            </div>
          </>
        )}
      </main>
    </div>
  );
}

/** Keeps the screen on while it plays, where the phone allows it. A hidden page loses the lock by itself. */
function useKeptAwake(on: boolean) {
  useEffect(() => {
    if (!on || !('wakeLock' in navigator)) return;
    let lock: WakeLockSentinel | undefined;
    let over = false;
    void navigator.wakeLock.request('screen').then(
      (got) => {
        if (over) void got.release();
        else lock = got;
      },
      // Low battery, or not allowed: the screen may sleep, and then it pauses.
      () => {},
    );
    return () => {
      over = true;
      void lock?.release().catch(() => {});
    };
  }, [on]);
}
