import { Icon } from './Icon.js';
import { useEffect, useRef, useState } from 'react';
import type { HeardSpeech, VoiceInputSupport } from '../../core/ports.js';
import { rubyPieces, rubyToPlain } from '../../core/ruby.js';
import type { InputMode, RubyText, Utterance } from '../../core/types.js';
import { useGame, useOnline } from '../game/state.js';
import { VoiceError, voiceInput } from '../game/voice.js';
import { Japanese } from './Japanese.js';
import { Button, Replay } from './ui.js';

const NOTICE = 'hanasu.speech-notice';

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
    <div className="space-y-3">
      <div className="flex min-h-16 flex-wrap items-end gap-2 border-b-2 border-thread pb-2" aria-label="Your sentence">
        {picked.map((id) => (
          <button key={id} type="button" className="tile" onClick={() => setPicked(picked.filter((p) => p !== id))}>
            <Japanese text={bank[id]?.text ?? ''} />
          </button>
        ))}
      </div>
      <div className="flex flex-wrap justify-center gap-2">
        {bank.map((tile) => (
          <button
            key={tile.id}
            type="button"
            className={`tile ${picked.includes(tile.id) ? 'invisible' : ''}`}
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
export function AnswerPad({ model, onAnswer }: { model: Utterance; onAnswer: (heard: HeardSpeech, mode: InputMode) => void }) {
  const { settings } = useGame();
  const online = useOnline();
  const [support, setSupport] = useState<VoiceInputSupport>();
  const [way, setWay] = useState<Way>(settings.quietMode ? 'tiles' : 'speak');
  const [problem, setProblem] = useState('');
  const [text, setText] = useState('');

  useEffect(() => void voiceInput.support().then(setSupport), []);
  const canListen = support === 'on-device' || (support === 'online' && online);

  return (
    <div className="space-y-3">
      {way === 'speak' && support !== undefined && (
        canListen && !problem ? (
          <Mic
            onHeard={(heard) => onAnswer(heard, 'speech')}
            onProblem={(reason) =>
              setProblem(
                reason === 'denied'
                  ? 'The microphone is blocked. Allow it in your settings, or record, type or use tiles.'
                  : 'Listening isn’t working just now. Record yourself, type, or use tiles.',
              )
            }
          />
        ) : (
          <>
            <p className="text-center text-sm text-ink-soft" role="status">
              {problem || (online ? 'This phone can’t check speech, so compare by ear.' : 'You’re offline, so compare by ear.')}
            </p>
            <Recorder model={model} onSaid={() => onAnswer({ guesses: [{ transcript: rubyToPlain(model.jp) }] }, 'self')} />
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
            className="min-h-13 min-w-0 flex-1 rounded-slip border-2 border-thread bg-slip px-3 text-lg"
            aria-label="Type your answer in kana or romaji"
            placeholder="Kana or romaji"
            autoCapitalize="none"
            autoCorrect="off"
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
          extras={['を', 'に', 'が'].filter((x) => !tilesFor(model.jp).includes(x)).slice(0, 2)}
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

function Mic({ onHeard, onProblem }: { onHeard: (heard: HeardSpeech) => void; onProblem: (reason: VoiceError['reason']) => void }) {
  const [listening, setListening] = useState(false);
  const [partial, setPartial] = useState('');
  const [told, setTold] = useState(() => localStorage.getItem(NOTICE) === 'yes');
  const current = useRef<{ cancel: AbortController; release: AbortController } | null>(null);
  const pressedAt = useRef(0);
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
    const timer = setTimeout(() => run.release.abort(), 12_000);
    setPartial('');
    setListening(true);
    try {
      const heard = await voiceInput.listen({
        signal: run.cancel.signal,
        stop: run.release.signal,
        continuous: true,
        silenceMs: 1500,
        onPartial: setPartial,
      });
      if (alive.current) onHeard(heard);
    } catch (error) {
      if (alive.current) onProblem(error instanceof VoiceError ? error.reason : 'failed');
    } finally {
      clearTimeout(timer);
      if (alive.current) setListening(false);
    }
  };

  if (!told) {
    return (
      <div className="rounded-slip border border-thread bg-slip p-4 text-center">
        <p className="mb-3 text-sm">To hear you, your phone or browser may send the audio to its maker’s speech service. Hanasu keeps none of it.</p>
        <Button
          onClick={() => {
            localStorage.setItem(NOTICE, 'yes');
            setTold(true);
          }}
        >
          OK, use the microphone
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center gap-2">
      <p className="min-h-6 text-center" lang="ja" role="status">
        {partial}
      </p>
      <button
        type="button"
        className="mic"
        data-listening={listening}
        aria-label={listening ? 'Stop listening' : 'Speak'}
        aria-pressed={listening}
        // Tap to start and tap to stop, or hold while talking and let go.
        onPointerDown={() => {
          pressedAt.current = Date.now();
        }}
        onPointerUp={() => {
          if (listening && Date.now() - pressedAt.current > 600) current.current?.release.abort();
        }}
        onContextMenu={(event) => event.preventDefault()}
        onClick={() => {
          if (!listening) void start();
          else current.current?.release.abort();
        }}
      >
        <svg viewBox="0 0 24 24" width="36" height="36" fill="currentColor" aria-hidden="true">
          <rect x="9" y="2.5" width="6" height="12" rx="3" />
          <path d="M5 11a1 1 0 0 1 2 0 5 5 0 0 0 10 0 1 1 0 0 1 2 0 7 7 0 0 1-6 6.9V21a1 1 0 0 1-2 0v-3.1A7 7 0 0 1 5 11z" />
        </svg>
      </button>
      <Wave on={listening} />
      <p className="text-sm text-ink-soft">{listening ? 'Listening… tap when you’re done' : 'Tap and say it'}</p>
    </div>
  );
}

function Wave({ on, levels }: { on: boolean; levels?: number[] }) {
  return (
    <div className="wave" data-on={on && !levels} aria-hidden="true">
      {Array.from({ length: 15 }, (_, i) => (
        <i key={i} style={{ animationDelay: `${(i % 5) * 0.11}s`, ...(levels && { height: `${4 + (levels[i] ?? 0) * 24}px` }) }} />
      ))}
    </div>
  );
}

/** Record, listen back beside the model, and judge it yourself. Works with no connection. */
function Recorder({ model, onSaid }: { model: Utterance; onSaid: () => void }) {
  const [recorder, setRecorder] = useState<MediaRecorder | null>(null);
  const [url, setUrl] = useState('');
  const [levels, setLevels] = useState<number[]>([]);
  const cleanup = useRef<() => void>(() => {});
  useEffect(() => () => cleanup.current(), []);
  useEffect(() => () => URL.revokeObjectURL(url), [url]);

  const start = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const media = new MediaRecorder(stream);
      const audio = new AudioContext();
      const analyser = audio.createAnalyser();
      audio.createMediaStreamSource(stream).connect(analyser);
      const data = new Uint8Array(analyser.fftSize);
      const timer = setInterval(() => {
        analyser.getByteTimeDomainData(data);
        const peak = data.reduce((max, v) => Math.max(max, Math.abs(v - 128) / 128), 0);
        setLevels((before) => [...before.slice(-14), Math.min(1, peak * 2.5)]);
      }, 80);
      cleanup.current = () => {
        clearInterval(timer);
        stream.getTracks().forEach((track) => track.stop());
        void audio.close().catch(() => {});
        cleanup.current = () => {};
      };
      const chunks: Blob[] = [];
      media.ondataavailable = (event) => chunks.push(event.data);
      media.onstop = () => setUrl(URL.createObjectURL(new Blob(chunks, { type: media.mimeType })));
      media.start();
      setRecorder(media);
    } catch {
      // No microphone at all: say it aloud and mark it yourself.
      setUrl('none');
    }
  };

  const stop = () => {
    recorder?.stop();
    setRecorder(null);
    cleanup.current();
    setLevels([]);
  };

  return (
    <div className="flex flex-col items-center gap-3">
      <button type="button" className="mic" data-listening={!!recorder} aria-label={recorder ? 'Stop recording' : 'Record yourself'} onClick={() => (recorder ? stop() : void start())}>
        {recorder ? '■' : '●'}
      </button>
      {recorder && <Wave on levels={levels} />}
      {url && (
        <div className="w-full space-y-3 rounded-slip border border-thread bg-slip p-4 text-center">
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
      <Button kind="quiet" onClick={onSaid}>
        I said it
      </Button>
    </div>
  );
}
