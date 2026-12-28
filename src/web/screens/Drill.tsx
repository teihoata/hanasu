import { Avatar } from '../components/Avatar.js';
import { Icon } from '../components/Icon.js';
import { Koto } from '../components/Koto.js';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { HeardSpeech } from '../../core/ports.js';
import type { InputMode, Scenario, SentenceDrill, UserProgress, Utterance } from '../../core/types.js';
import { AnswerHelp } from '../components/AnswerHelp.js';
import { AnswerPad, Tiles } from '../components/AnswerPad.js';
import { Japanese, Romaji } from '../components/Japanese.js';
import { Bar, Button, Doorway, MeantTheSame, Replay, TopBar, useSay, Wave } from '../components/ui.js';
import { drillMode, judgeDrill } from '../../core/drills.js';
import { buildLexicon } from '../../core/normalize.js';
import { helpStage, supportOf } from '../../core/support.js';
import type { HelpStage } from '../../core/types.js';
import type { SpeechOutcome } from '../../core/types.js';
import { amend, hesitation, practise } from '../game/progress.js';
import { chime } from '../game/sound.js';
import { findChunk } from '../../content/index.js';
import { touched, useCanHear, useGame } from '../game/state.js';
import { Summary, type Result } from './Summary.js';

export interface DrillItem {
  scene: Scenario;
  drill: SentenceDrill;
  /** Ears only: the words stay hidden until the line has been said back. */
  blind?: boolean;
  /** A listening game: with no voice to hear, the words still wait for her answer. */
  hidden?: boolean;
}

const kinds: Record<SentenceDrill['kind'], string> = {
  catch: 'Catch it',
  shadow: 'Shadow it',
  build: 'Build it',
  swap: 'Swap a part',
  respond: 'Answer in time',
  recall: 'Say it cold',
};

interface DrillRun {
  items: DrillItem[];
  title: string;
  minutes?: number;
  back: string;
  onward?: { label: string; path: string };
}

/** A run of short drills with a bar that fills, then the look back. `minutes` time-boxes it. */
export function Drills({ items, title, minutes, back, onward }: DrillRun) {
  const [round, setRound] = useState(0);
  return <Run key={round} items={items} title={title} minutes={minutes} back={back} onward={onward} onAgain={() => setRound(round + 1)} />;
}

function Run({ items, title, minutes, back, onward, onAgain }: DrillRun & { onAgain: () => void }) {
  const { tally, mark, meant } = useTally(title);
  const { progress } = useGame();
  // Being shown the way, she copies before she is quizzed.
  const [ordered] = useState(() => (supportOf(progress) === 'full' ? [...items].sort((a, b) => Number(b.drill.kind === 'shadow') - Number(a.drill.kind === 'shadow')) : items));
  // Opened from a link or a reload, it needs a tap before it may make a sound.
  const [begun, setBegun] = useState(touched);
  const [door] = useState(!begun);
  const begin = useCallback(() => setBegun(true), []);
  const [index, setIndex] = useState(0);
  const [done, setDone] = useState<Result | null>(null);
  const [left, setLeft] = useState((minutes ?? 0) * 60);
  const item = ordered[index];

  useEffect(() => {
    if (!minutes || !begun) return;
    const timer = setInterval(() => setLeft((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(timer);
  }, [minutes, begun]);

  if (done) return <Summary result={done} partner={items[0]?.scene.id ?? 'konbini'} onward={onward} onAgain={onAgain} />;
  if (!item) return null;

  const next = () => {
    if (index + 1 >= items.length || (minutes && left === 0)) setDone(tally.current);
    else setIndex(index + 1);
  };

  return (
    <div>
      {door && <Doorway id={item.scene.id} title={title} onOpen={begin} />}
      <TopBar title={title} back={back}>
        {minutes && (
          <span className="text-sm font-bold text-ink-soft" role="timer">
            {Math.floor(left / 60)}:{String(left % 60).padStart(2, '0')}
          </span>
        )}
      </TopBar>
      <main className="page-column space-y-4">
        <Bar value={index / items.length} label={`Drill ${index + 1} of ${items.length}`} />
        <Drill key={`${index}-${item.drill.id}-${begun}`} ready={begun} item={item} onResult={(outcome) => mark(item, outcome)} onMeant={() => meant(item)} onNext={next} last={index + 1 === items.length} />
      </main>
    </div>
  );
}

/** Keeps count of a run, and tells the saved progress about each answer. */
export function useTally(title: string) {
  const { progress, update } = useGame();
  const tally = useRef<Result>({ title, spoken: 0, right: 0, total: 0, hesitations: [], lines: [] });
  const last = useRef<{ at: number; before: UserProgress; outcome: Outcome } | null>(null);
  const since = useRef(0);
  useEffect(() => {
    since.current = Date.now();
  }, []);

  const mark = ({ drill }: DrillItem, outcome: Outcome) => {
    const t = tally.current;
    const now = Date.now();
    last.current = { at: now, before: progress, outcome };
    t.total++;
    if (outcome.success) t.right++;
    else t.lines.push({ line: drill.target, said: outcome.said });
    if (outcome.spoken) t.spoken++;
    if (outcome.hesitationMs !== undefined) t.hesitations.push(outcome.hesitationMs);
    update((p) =>
      practise(p, {
        chunkIds: drill.chunkIds,
        mode: modeOf(drill, outcome),
        outcome: outcome.outcome,
        hintsUsed: outcome.hintsUsed,
        help: outcome.help && { keys: drill.chunkIds, ...outcome.help },
        spoken: outcome.spoken,
        hesitationMs: outcome.hesitationMs,
        practiceMs: Math.min(60_000, now - since.current),
      }),
    );
    since.current = now;
  };

  /** “Mine meant the same”: the last miss wasn't one. */
  const meant = ({ drill }: DrillItem) => {
    const was = last.current;
    if (!was) return;
    tally.current.right++;
    tally.current.lines.pop();
    update((p) => amend(p, was.before, drill.chunkIds, modeOf(drill, was.outcome), was.outcome.hintsUsed, undefined, was.outcome.help && { keys: drill.chunkIds, ...was.outcome.help }));
  };

  /** A conversation held along the way. */
  const add = (result: Result) => {
    const t = tally.current;
    t.spoken += result.spoken;
    t.right += result.right;
    t.total += result.total;
    t.hesitations.push(...result.hesitations);
    t.lines.push(...result.lines);
    since.current = Date.now();
  };

  return { tally, mark, meant, add };
}

/** Typed and tiled answers show the sentence can be built, not that it can be said. */
const modeOf = (drill: SentenceDrill, { spoken }: Outcome) => (drillMode(drill) === 'speak' && !spoken ? 'form' : drillMode(drill));

/** Particle and register hints for what's being practised. */
function Tips({ item, onOpen }: { item: DrillItem; onOpen: () => void }) {
  const chunks = item.drill.chunkIds.flatMap((id) => findChunk(id) ?? []);
  if (!chunks.length) return null;
  return (
    <details className="slip px-4" onToggle={(event) => event.currentTarget.open && onOpen()}>
      <summary className="flex min-h-12 items-center font-bold text-ai-ink">
        <Icon name="bulb" className="mr-2" /> Hint
      </summary>
      {chunks.map((chunk) => (
        <p key={chunk.id} className="pb-3 text-sm">
          <Japanese text={chunk.frame} className="font-bold" /> · {chunk.meaning}
          {chunk.usage && <span className="block text-ink-soft">{chunk.usage}</span>}
        </p>
      ))}
    </details>
  );
}

export interface Outcome {
  success: boolean;
  outcome: SpeechOutcome;
  spoken: boolean;
  said?: string;
  hesitationMs?: number;
  hintsUsed?: number;
  /** How much of the answer was on screen. */
  help?: { stage: HelpStage; shown: boolean };
}

export function Drill({
  item,
  ready,
  onResult,
  onMeant,
  onNext,
  last,
  calm,
  skip = 'Skip',
  test,
}: {
  item: DrillItem;
  /** False while the curtain is still closed. */
  ready: boolean;
  onResult: (outcome: Outcome) => void;
  /** She says a missed answer meant the same. */
  onMeant: () => void;
  onNext: () => void;
  last: boolean;
  /** No clock. */
  calm?: boolean;
  /** What the way past is called. */
  skip?: string;
  /** Finding out what she knows: nothing is shown unless `offer` and she asks. */
  test?: 'offer' | 'bare';
}) {
  const { drill, scene, blind, hidden } = item;
  const say = useSay();
  const { progress } = useGame();
  const guided = !test && supportOf(progress) === 'full';
  // As it stood when the question came up: answering it must not change the screen she answered on.
  const [stage] = useState<HelpStage>(() => (test ? 3 : helpStage(progress, drill.chunkIds)));
  const [shown, setShown] = useState(false);
  /** Where there is something to say, and so something to be shown. */
  const speaks = drill.kind !== 'catch' && drill.kind !== 'shadow' && !blind;
  const helping = shown ? 0 : stage;
  const calmly = calm || guided || (speaks && helping < 3);
  const [result, setResult] = useState<{ good: boolean; message: string; picked?: number; arguable?: boolean } | null>(null);
  const [unheard, setUnheard] = useState(false);
  const [left, setLeft] = useState(drill.kind === 'respond' ? drill.seconds : 0);
  const [cued, setCued] = useState(false);
  const [playing, setPlaying] = useState(false);
  const hinted = useRef(0);
  /** When it became her turn. */
  const turnAt = useRef(0);

  const cue: Utterance | null = drill.kind === 'respond' ? drill.cue : drill.kind === 'catch' || drill.kind === 'shadow' ? drill.target : null;
  const voice = useCanHear(cue ?? undefined);

  // Heard before it is read.
  useEffect(() => {
    if (!ready) return;
    turnAt.current = Date.now();
    if (!cue) return;
    let here = true;
    // A tick later, so a screen that is gone at once says nothing.
    void Promise.resolve().then(async () => {
      if (!here) return;
      setPlaying(true);
      await say(cue);
      if (!here) return;
      setPlaying(false);
      turnAt.current = Date.now();
      setCued(true);
    });
    return () => {
      here = false;
    };
    // Once per drill: the screen is keyed by it.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // The gentle clock starts when the line has been said. Running out costs nothing but the stamp.
  useEffect(() => {
    if (drill.kind !== 'respond' || calmly || !cued || result) return;
    const timer = setInterval(() => setLeft((s) => Math.max(0, s - 0.1)), 100);
    return () => clearInterval(timer);
  }, [drill.kind, calmly, cued, result]);

  const settle = (good: boolean, message: string, extra: Omit<Outcome, 'success'>, more: { picked?: number; arguable?: boolean } = {}) => {
    chime(good ? 'good' : 'nudge');
    setResult({ good, message, ...more });
    setUnheard(false);
    onResult({ success: good, hintsUsed: hinted.current, help: speaks || (drill.kind === 'shadow' && !blind) ? { stage: drill.kind === 'shadow' ? 0 : stage, shown } : undefined, ...extra });
  };

  const answer = (heard: HeardSpeech, mode: InputMode, startedAt?: number) => {
    const lexicon = buildLexicon([...scene.introduces.flatMap((c) => c.examples.map((e) => e.jp)), drill.target.jp]);
    const evaluation = judgeDrill(drill, heard, { lexicon, inputMode: mode, hesitationMs: hesitation(turnAt.current, startedAt, heard.firstSoundMs) });
    if (evaluation.outcome === 'unheard') return setUnheard(true);
    const good = evaluation.outcome === 'natural' || evaluation.outcome === 'understood';
    const slow = drill.kind === 'respond' && !calmly && left === 0;
    const praise = mode === 'self' ? 'Said it. You be the judge.' : slow ? 'Right, a touch slow.' : mode === 'speech' ? 'Nicely said!' : 'That’s it!';
    settle(good, good ? praise : (evaluation.feedback[0]?.message ?? 'Not quite. Compare it with this.'), {
      outcome: evaluation.outcome,
      spoken: mode === 'speech' || mode === 'self',
      said: evaluation.transcript,
      // Saying a line along with the voice is not looking for words.
      hesitationMs: drill.kind === 'shadow' ? undefined : evaluation.hesitationMs,
    }, { arguable: evaluation.outcome === 'missed' && drill.kind !== 'shadow' && mode !== 'tiles' });
  };

  const readable = !!result || (voice === false && !hidden) || (drill.kind === 'shadow' && !blind) || (drill.kind === 'respond' && helping < 3);

  return (
    <div className="enter space-y-5">
      <div>
        <p className="w-fit rounded-full bg-ai px-3 py-0.5 text-sm font-bold text-on-ai">{blind ? 'By ear' : calm ? 'Your turn' : guided ? (drill.kind === 'catch' ? 'Listen' : drill.kind === 'shadow' ? 'Listen and copy' : 'Say it') : kinds[drill.kind]}</p>
        <h2 className="mt-2 text-2xl leading-snug font-bold">{drill.prompt}</h2>
        {guided && !result && (
          <p className="mt-1 text-sm font-bold text-ink-soft">
            {drill.kind === 'catch' ? 'Now: listen, then tap what they mean.' : helping === 0 ? 'Now: listen, then tap the microphone and say it.' : 'Now: tap the microphone and say it.'}
          </p>
        )}
      </div>

      {cue && (
        <div className="flex items-end gap-1">
          <Avatar id={scene.id} size={92} mood={playing ? 'talking' : result ? (result.good ? 'happy' : 'puzzled') : 'listening'} />
          <div className="bubble min-w-0 flex-1 !rounded-bl-[0.35rem] !rounded-tl-[1.35rem]">
            {readable ? (
              <>
                <Japanese text={cue.jp} className="spoken-line block" />
                <Romaji text={cue.jp} romaji={cue.romaji} />
                {/* The meaning is the question in a catch drill, so it waits for the answer. */}
                {(result || drill.kind !== 'catch') && <span className="block text-sm text-ink-soft">{cue.en}</span>}
              </>
            ) : (
              <p className="flex min-h-11 items-center gap-3 font-bold">
                <Wave on={playing} bars={11} /> {playing ? 'Listen…' : ''}
              </p>
            )}
            <div className="mt-2 empty:hidden">
              <Replay line={cue} onPlay={setPlaying} />
            </div>
          </div>
        </div>
      )}

      {drill.kind === 'swap' && (
        <div className="slip p-4">
          <p className="text-sm font-bold text-ink-soft">You said</p>
          <Japanese text={drill.from.jp} className="text-xl leading-loose font-bold" />
          {/* Where the whole line changes there is no frame to keep. */}
          {drill.frame !== '〜' && (
            <p className="text-sm text-ink-soft">
              Keep the frame <Japanese text={drill.frame} className="font-bold text-ai-ink" />
            </p>
          )}
        </div>
      )}

      {drill.kind === 'respond' && !calmly && !result && <Bar value={left / drill.seconds} label="Time to answer" />}

      {!result && speaks && (test === 'offer' || !test) && (
        <AnswerHelp
          stage={helping}
          model={drill.target}
          frames={drill.chunkIds.flatMap((id) => findChunk(id)?.frame ?? [])}
          // Where they speak first, theirs is heard first: two voices at once teach nothing.
          autoplay={!cue}
          onShow={() => {
            chime('hint');
            setShown(true);
          }}
        />
      )}

      {!result && !test && !guided && drill.kind !== 'catch' && !blind && <Tips item={item} onOpen={() => (hinted.current = 1)} />}

      {unheard && (
        <p role="status" className="text-center">
          I didn’t hear that. Try again.
        </p>
      )}

      {drill.kind === 'catch' && (
        <div className="space-y-2.5">
          {drill.choices.map((choice, i) => (
            <button
              key={choice}
              type="button"
              className="choice"
              disabled={!!result}
              data-state={!result ? undefined : i === drill.answerIndex ? 'right' : 'other'}
              onClick={() => {
                const good = i === drill.answerIndex;
                settle(good, good ? 'You caught it!' : `It was: ${drill.choices[drill.answerIndex]}`, { outcome: good ? 'natural' : 'missed', spoken: false }, { picked: i });
              }}
            >
              <i aria-hidden="true">{result && i === drill.answerIndex ? <Icon name="check" /> : i + 1}</i> {choice}
            </button>
          ))}
        </div>
      )}

      {result ? (
        <div className="space-y-4" role="status">
          <div className={`pop flex items-center gap-3 rounded-[1.25rem] p-4 ${result.good ? 'bg-matcha text-matcha-ink [&_rt]:text-inherit' : 'slip'}`}>
            <Koto mood={result.good ? 'cheer' : 'puzzled'} size={64} className="shrink-0" />
            <div className="min-w-0">
              <p className="text-lg font-bold">{result.message}</p>
              {!cue || drill.kind === 'respond' ? (
                <>
                  <Japanese text={drill.target.jp} className="block text-xl leading-loose font-bold" />
                  <Romaji text={drill.target.jp} romaji={drill.target.romaji} />
                  <span className="block text-sm">{drill.target.en}</span>
                </>
              ) : null}
            </div>
          </div>
          {drill.coaching && (
            <p className="slip p-4 text-sm">
              <Icon name="bulb" className="text-ai-ink" /> {drill.coaching}
            </p>
          )}
          {(!cue || drill.kind === 'respond') && <Replay line={drill.target} />}
          <Button autoFocus onClick={onNext}>
            {last ? 'Finish' : 'Next'}
          </Button>
          {result.arguable && (
            <MeantTheSame
              onClick={() => {
                onMeant();
                chime('good');
                setResult({ good: true, message: 'Fair enough. Here is another way to put it.' });
              }}
            />
          )}
        </div>
      ) : (
        <>
          {drill.kind === 'build' && !guided && <Tiles tiles={drill.tiles} extras={drill.extras} onDone={(said) => answer({ guesses: [{ transcript: said }] }, 'tiles')} />}
          {drill.kind !== 'catch' && (drill.kind !== 'build' || guided) && <AnswerPad model={drill.target} onAnswer={answer} />}
          <button type="button" className="mx-auto flex min-h-11 items-center px-4 font-bold text-ink-soft" onClick={onNext}>
            {skip}
          </button>
        </>
      )}
    </div>
  );
}
