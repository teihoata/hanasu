import { Icon } from './Icon.js';
import { useEffect, useRef, useState } from 'react';
import type { HeardSpeech, ListenState, VoiceInputSupport } from '../../core/ports.js';
import { rubyPieces, rubyToPlain } from '../../core/ruby.js';
import type { InputMode, RubyText, Utterance } from '../../core/types.js';
import { useGame, useOnline } from '../game/state.js';
import { chime } from '../game/sound.js';
import { stopRecording, useRecorder } from '../game/record.js';
import { hushPlace } from '../game/ambience.js';
import { hush, VoiceError, voiceInput } from '../game/voice.js';
import { Japanese } from './Japanese.js';
import { Koto } from './Koto.js';
import { Button, Replay, Wave } from './ui.js';

const NOTICE = 'hanasu.speech-notice';

const isPhoneFromApple = /iPhone|iPad/.test(navigator.userAgent);

/** What went wrong with the microphone, and what the learner can do about it. */
const problems: Record<VoiceError['reason'], string> = {
  denied: isPhoneFromApple
    ? 'The microphone is off for Hanasu. In Settings, allow the microphone and turn on Dictation (General, Keyboard), then try again.'
    : 'The microphone is off for Hanasu. Allow it in your browser or phone settings, then try again.',
  network: 'Checking speech needs a connection, and it dropped.',
  'no-microphone': 'No microphone was found.',
  unsupported: 'This phone can’t check speech.',
  memory: 'There isn’t enough free memory to check speech. Closing other apps may help.',
  failed: 'Listening isn’t working just now.',
};

/** Remembered for this visit only, where storage is blocked. */
let toldThisVisit = false;
const wasTold = () => {
  try {
    return toldThisVisit || localStorage.getItem(NOTICE) === 'yes';
  } catch {
    return toldThisVisit;
  }
};

/** Word-sized tiles from a line, keeping the readings. */
export function tilesFor(text: RubyText): RubyText[] {
  const segmenter = new Intl.Segmenter('ja', { granularity: 'word' });
  return rubyPieces(text).flatMap((piece) =>
    piece.reading
      ? [`{${piece.base}|${piece.reading}}`]
      : [...segmenter.segment(piece.base)].filter((s) => !/^[\s\p{P}]+$/u.test(s.segment)).map((s) => s.segment),
  );
}

const shuffle = <T,>(items: T[]) =>
  items
    .map((item) => [Math.random(), item] as const)
    .sort((a, b) => a[0] - b[0])
    .map(([, item]) => item);

export function Tiles({ tiles, extras = [], onDone }: { tiles: RubyText[]; extras?: RubyText[]; onDone: (text: string) => void }) {
  const [bank] = useState(() => shuffle([...tiles, ...extras]).map((text, id) => ({ id, text })));
  const [picked, setPicked] = useState<number[]>([]);
  return (
    <div className="space-y-4">
      <div className="flex min-h-19 flex-wrap items-end gap-2 border-b-2 border-dashed border-thread pb-3" role="group" aria-label="Your sentence">
        {picked.length === 0 && <span className="pb-3 text-ink-soft">Tap the pieces in order</span>}
        {picked.map((id) => (
          <button key={id} type="button" className="tile pop" onClick={() => setPicked(picked.filter((p) => p !== id))}>
            <Japanese text={bank[id]?.text ?? ''} />
          </button>
        ))}
      </div>
      <div className="flex flex-wrap justify-center gap-2.5">
        {bank.map((tile) => (
          <button
            key={tile.id}
            type="button"
            className="tile"
            data-used={picked.includes(tile.id)}
            disabled={picked.includes(tile.id)}
            onClick={() => setPicked([...picked, tile.id])}
          >
            <Japanese text={tile.text} />
          </button>
        ))}
      </div>
      <Button disabled={!picked.length} onClick={() => onDone(picked.map((id) => rubyToPlain(bank[id]?.text ?? '')).join(''))}>
        Check
      </Button>
    </div>
  );
}

type Way = 'speak' | 'type' | 'tiles';

/**
 * Where the learner answers: a push-to-talk microphone, with typing, tiles, and record-and-compare
 * for when the phone can't listen.
 */
export function AnswerPad({
  model,
  decoys,
  onAnswer,
}: {
  model: Utterance;
  /** Things it could have been, to go among the tiles, so they don't give away what was said. */
  decoys?: RubyText[];
  /** `startedAt` is when the microphone opened. */
  onAnswer: (heard: HeardSpeech, mode: InputMode, startedAt?: number) => void;
}) {
  const { settings } = useGame();
  const online = useOnline();
  const [support, setSupport] = useState<VoiceInputSupport>();
  const [way, setWay] = useState<Way>(settings.quietMode ? 'tiles' : 'speak');
  const [problem, setProblem] = useState('');
  const [text, setText] = useState('');

  // What can listen may change with the connection: the Android app has its own recogniser for without.
  useEffect(() => void voiceInput.support().then(setSupport), [online]);
  const canListen = support === 'on-device' || (support === 'online' && online);

  return (
    <div className="space-y-3">
      {way === 'speak' && support !== undefined && (
        canListen && !problem ? (
          <Mic
            sends={support === 'online'}
            onHeard={(heard, startedAt) => onAnswer(heard, 'speech', startedAt)}
            onProblem={(reason) => setProblem(problems[reason])}
          />
        ) : (
          <>
            <p className="text-center text-sm text-ink-soft" role="status">
              {problem || (online ? 'This phone can’t check speech.' : 'You’re offline.')} Record yourself and compare by ear, or type.
            </p>
            {problem && canListen && (
              <button type="button" className="chip mx-auto flex" onClick={() => setProblem('')}>
                <Icon name="repeat" /> Try the microphone again
              </button>
            )}
            <Recorder model={model} onSaid={(startedAt, firstSoundMs) => onAnswer({ guesses: [{ transcript: rubyToPlain(model.jp) }], firstSoundMs }, 'self', startedAt)} />
          </>
        )
      )}
      {way === 'type' && (
        <form
          className="flex gap-2"
          onSubmit={(event) => {
            event.preventDefault();
            if (text.trim()) onAnswer({ guesses: [{ transcript: text.trim() }] }, 'typing');
            setText('');
          }}
        >
          <input
            className="min-h-14 min-w-0 flex-1 rounded-slip border-2 border-thread bg-paper px-4 text-lg"
            aria-label="Type your answer in kana or romaji"
            placeholder="Kana or romaji"
            autoCapitalize="none"
            autoCorrect="off"
            autoComplete="off"
            spellCheck={false}
            enterKeyHint="send"
            value={text}
            onChange={(event) => setText(event.target.value)}
          />
          <button type="submit" className="press bg-ai px-5 font-bold text-on-ai">
            Say
          </button>
        </form>
      )}
      {way === 'tiles' && (
        <Tiles
          key={model.jp}
          tiles={tilesFor(model.jp)}
          extras={[...(decoys ?? []), ...['を', 'に', 'が'].filter((x) => !tilesFor(model.jp).includes(x))].slice(0, 3)}
          onDone={(said) => onAnswer({ guesses: [{ transcript: said }] }, 'tiles')}
        />
      )}
      <div className="flex justify-center gap-2">
        {(['speak', 'type', 'tiles'] as const)
          .filter((w) => w !== way)
          .map((w) => (
            <button key={w} type="button" className="chip" onClick={() => setWay(w)}>
              <Icon name={w === 'speak' ? 'mic' : w === 'type' ? 'keyboard' : 'tiles'} />
              {w === 'speak' ? 'Speak' : w === 'type' ? 'Type' : 'Tiles'}
            </button>
          ))}
      </div>
    </div>
  );
}

function Mic({
  sends,
  onHeard,
  onProblem,
}: {
  /** What is said may leave the phone, so the learner is told first. */
  sends: boolean;
  onHeard: (heard: HeardSpeech, startedAt: number) => void;
  onProblem: (reason: VoiceError['reason']) => void;
}) {
  const [listening, setListening] = useState(false);
  const [state, setState] = useState<ListenState>('ready');
  const [partial, setPartial] = useState('');
  const [told, setTold] = useState(wasTold);
  const current = useRef<{ cancel: AbortController; release: AbortController } | null>(null);
  const alive = useRef(true);
  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
      current.current?.cancel.abort();
    };
  }, []);

  const start = async () => {
    const run = { cancel: new AbortController(), release: new AbortController() };
    current.current = run;
    const startedAt = Date.now();
    let timer = setTimeout(() => run.release.abort(), 12_000);
    // The partner stops talking when you start, and the microphone never hears the phone.
    hush();
    // Some phones can't record and check speech at once, so checking always has the microphone to itself.
    stopRecording();
    hushPlace(true);
    chime('listen');
    setPartial('');
    setState('ready');
    setListening(true);
    try {
      const heard = await voiceInput.listen({
        signal: run.cancel.signal,
        stop: run.release.signal,
        continuous: true,
        silenceMs: 1500,
        onPartial: setPartial,
        onState: (now) => {
          if (!alive.current) return;
          setState(now);
          // The time to answer starts when the microphone does.
          clearTimeout(timer);
          if (now === 'ready' || now === 'again') timer = setTimeout(() => run.release.abort(), 12_000);
          if (now === 'again') {
            setPartial('');
            chime('listen');
          }
        },
      });
      if (alive.current) onHeard(heard, startedAt);
    } catch (error) {
      if (alive.current) onProblem(error instanceof VoiceError ? error.reason : 'failed');
    } finally {
      clearTimeout(timer);
      hushPlace(false);
      if (alive.current) setListening(false);
    }
  };

  if (sends && !told) {
    return (
      <div className="text-center">
        <Koto mood="listening" size={76} className="mx-auto" />
        <p className="mt-1 mb-3 text-sm">To hear you, your phone or browser may send the audio to its maker’s speech service. Hanasu keeps none of it.</p>
        <Button
          onClick={() => {
            toldThisVisit = true;
            try {
              localStorage.setItem(NOTICE, 'yes');
            } catch {
              // Blocked storage: it is asked again next time.
            }
            setTold(true);
            // One tap, not two: the phone's own question follows straight away.
            void start();
          }}
        >
          OK, use the microphone
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center gap-2">
      <p className="min-h-7 text-center text-lg font-bold" lang="ja" role="status">
        {partial}
      </p>
      <button
        type="button"
        className="mic"
        data-listening={listening}
        aria-label={listening ? 'Stop listening' : 'Speak'}
        aria-pressed={listening}
        onContextMenu={(event) => event.preventDefault()}
        onClick={() => {
          if (!listening) void start();
          else current.current?.release.abort();
        }}
      >
        <span className="ripple" data-on={listening} />
        <span className="ripple" data-on={listening} />
        <svg viewBox="0 0 24 24" width="40" height="40" fill="currentColor" aria-hidden="true">
          <rect x="9" y="2.5" width="6" height="12" rx="3" />
          <path d="M5 11a1 1 0 0 1 2 0 5 5 0 0 0 10 0 1 1 0 0 1 2 0 7 7 0 0 1-6 6.9V21a1 1 0 0 1-2 0v-3.1A7 7 0 0 1 5 11z" />
        </svg>
      </button>
      <p className="flex min-h-8 items-center gap-2 text-sm font-bold text-ink-soft">
        {listening ? (
          <>
            <Wave on you bars={9} />{' '}
            {state === 'wait'
              ? 'Getting ready…'
              : state === 'again'
                ? 'Say it once more, please'
                : state === 'thinking'
                  ? 'One moment…'
                  : 'Listening… tap when you’re done'}
          </>
        ) : (
          'Tap and say it'
        )}
      </p>
    </div>
  );
}

export function Levels({ levels }: { levels: number[] }) {
  return (
    <span className="wave" data-you="true" aria-hidden="true">
      {Array.from({ length: 15 }, (_, i) => (
        <i key={i} style={{ height: `${4 + (levels[i] ?? 0) * 24}px` }} />
      ))}
    </span>
  );
}

/** Record, listen back beside the model, and judge it yourself. Works with no connection. */
function Recorder({ model, onSaid }: { model: Utterance; onSaid: (startedAt?: number, firstSoundMs?: number) => void }) {
  const [url, setUrl] = useState('');
  /** The first take is the one that shows how long the words took to come. */
  const first = useRef<{ startedAt: number; soundMs?: number } | null>(null);
  const { recording, levels, start, stop } = useRecorder();
  useEffect(() => () => URL.revokeObjectURL(url), [url]);

  const take = async () => {
    const isFirst = !first.current;
    try {
      const recorded = await start({
        onStart: (startedAt) => (first.current ??= { startedAt }),
        onSound: (ms) => {
          if (isFirst && first.current) first.current.soundMs = ms;
        },
      });
      if (recorded) setUrl(URL.createObjectURL(recorded.sound));
    } catch {
      // No microphone at all: say it aloud and mark it yourself.
      setUrl('none');
    }
  };

  return (
    <div className="flex flex-col items-center gap-3">
      <button type="button" className="mic" data-listening={recording} aria-label={recording ? 'Stop recording' : 'Record yourself'} onClick={() => (recording ? stop() : void take())}>
        <Icon name={recording ? 'stop' : 'mic'} size={38} />
      </button>
      {recording && <Levels levels={levels} />}
      {url && (
        <div className="w-full space-y-3 rounded-slip border-2 border-thread bg-paper p-4 text-center">
          {url !== 'none' && <audio controls src={url} className="w-full" />}
          <p className="text-sm text-ink-soft">Now hear how a local says it:</p>
          <p className="text-lg font-bold leading-loose">
            <Japanese text={model.jp} />
          </p>
          <div className="flex justify-center">
            <Replay line={model} />
          </div>
        </div>
      )}
      <Button kind="quiet" onClick={() => onSaid(first.current?.startedAt, first.current?.soundMs)}>
        I said it
      </Button>
    </div>
  );
}
