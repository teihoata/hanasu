import { Icon } from '../components/Icon.js';
import { useEffect, useRef, useState } from 'react';
import type { HeardSpeech } from '../../core/ports.js';
import type { InputMode, Scenario, SentenceDrill, Utterance } from '../../core/types.js';
import { AnswerPad, Tiles } from '../components/AnswerPad.js';
import { Japanese, Romaji } from '../components/Japanese.js';
import { Bar, Button, Replay, TopBar, useSay } from '../components/ui.js';
import { drillMode, judgeDrill } from '../../core/drills.js';
import { buildLexicon } from '../../core/normalize.js';
import type { SpeechOutcome } from '../../core/types.js';
import { practise } from '../game/progress.js';
import { chime } from '../game/sound.js';
import { useGame } from '../game/state.js';
import { Summary, type Result } from './Summary.js';

export interface DrillItem {
  scene: Scenario;
  drill: SentenceDrill;
}

const kinds: Record<SentenceDrill['kind'], string> = {
  catch: 'Catch it',
  shadow: 'Shadow it',
  build: 'Build it',
  swap: 'Swap a part',
  respond: 'Answer in time',
};

/** A run of short drills with a bar that fills, then the look back. `minutes` time-boxes it. */
export function Drills({ items, title, minutes, back }: { items: DrillItem[]; title: string; minutes?: number; back: string }) {
  const [round, setRound] = useState(0);
  return <Run key={round} items={items} title={title} minutes={minutes} back={back} onAgain={() => setRound(round + 1)} />;
}

function Run({ items, title, minutes, back, onAgain }: Parameters<typeof Drills>[0] & { onAgain: () => void }) {
  const { update } = useGame();
  const [index, setIndex] = useState(0);
  const [done, setDone] = useState<Result | null>(null);
  const [left, setLeft] = useState((minutes ?? 0) * 60);
  const tally = useRef<Result>({ title, spoken: 0, right: 0, total: 0, hesitations: [], lines: [] });
  const started = useRef(0);
  const item = items[index];

  useEffect(() => {
    started.current = Date.now();
  }, [index]);
  useEffect(() => {
    if (!minutes) return;
    const timer = setInterval(() => setLeft((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(timer);
  }, [minutes]);

  if (done) return <Summary result={done} partner={items[0]?.scene.id ?? 'konbini'} onAgain={onAgain} />;
  if (!item) return null;

  const finish = (outcome: Outcome) => {
    const { drill } = item;
    const t = tally.current;
    t.total++;
    if (outcome.success) t.right++;
    else t.lines.push({ line: drill.target, said: outcome.said });
    if (outcome.spoken) t.spoken++;
    if (outcome.hesitationMs !== undefined) t.hesitations.push(outcome.hesitationMs);
    update((p) =>
      practise(p, {
        chunkIds: drill.chunkIds,
        mode: drillMode(drill),
        outcome: outcome.outcome,
        spoken: outcome.spoken,
        practiceMs: Math.min(60_000, Date.now() - started.current),
      }),
    );
  };

  const next = () => {
    if (index + 1 >= items.length || (minutes && left === 0)) setDone(tally.current);
    else setIndex(index + 1);
  };

  return (
    <div>
      <TopBar title={title} back={back}>
        {minutes && (
          <span className="text-sm font-bold text-ink-soft" role="timer">
            {Math.floor(left / 60)}:{String(left % 60).padStart(2, '0')}
          </span>
        )}
      </TopBar>
      <main className="page-column space-y-4">
        <Bar value={index / items.length} label={`Drill ${index + 1} of ${items.length}`} />
        <Drill key={`${index}-${item.drill.id}`} item={item} onResult={finish} onNext={next} last={index + 1 === items.length} />
      </main>
    </div>
  );
}

/** Particle and register hints for what's being practised. */
function Tips({ item }: { item: DrillItem }) {
  const chunks = item.scene.introduces.filter((c) => item.drill.chunkIds.includes(c.id));
  if (!chunks.length) return null;
  return (
    <details className="rounded-slip border border-thread bg-slip px-4">
      <summary className="flex min-h-11 items-center font-bold text-ai-ink">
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

interface Outcome {
  success: boolean;
  outcome: SpeechOutcome;
  spoken: boolean;
  said?: string;
  hesitationMs?: number;
}

function Drill({
  item,
  onResult,
  onNext,
  last,
}: {
  item: DrillItem;
  onResult: (outcome: Outcome) => void;
  onNext: () => void;
  last: boolean;
}) {
  const { drill, scene } = item;
  const { say } = useSay();
  const [result, setResult] = useState<{ good: boolean; message: string } | null>(null);
  const [unheard, setUnheard] = useState(false);
  const [left, setLeft] = useState(drill.kind === 'respond' ? drill.seconds : 0);
  const [cued, setCued] = useState(false);

  const cue: Utterance | null = drill.kind === 'respond' ? drill.cue : drill.kind === 'catch' || drill.kind === 'shadow' ? drill.target : null;

  // Heard before it is read.
  useEffect(() => {
    if (cue) void say(cue).then((finished) => finished && setCued(true));
    // Once per drill: the screen is keyed by it.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // The gentle clock starts when the line has been said. Running out costs nothing but the stamp.
  useEffect(() => {
    if (drill.kind !== 'respond' || !cued || result) return;
    const timer = setInterval(() => setLeft((s) => Math.max(0, s - 0.1)), 100);
    return () => clearInterval(timer);
  }, [drill.kind, cued, result]);

  const settle = (good: boolean, message: string, extra: Omit<Outcome, 'success'>) => {
    chime(good ? 'good' : 'nudge');
    setResult({ good, message });
    setUnheard(false);
    onResult({ success: good, ...extra });
  };

  const answer = (heard: HeardSpeech, mode: InputMode) => {
    const lexicon = buildLexicon([...scene.introduces.flatMap((c) => c.examples.map((e) => e.jp)), drill.target.jp]);
    const evaluation = judgeDrill(drill, heard, { lexicon, inputMode: mode, hesitationMs: heard.firstSoundMs });
    if (evaluation.outcome === 'unheard') return setUnheard(true);
    const good = evaluation.outcome === 'natural' || evaluation.outcome === 'understood';
    const slow = drill.kind === 'respond' && left === 0;
    settle(good, good ? (slow ? 'Right, a touch slow.' : 'Nicely said!') : (evaluation.feedback[0]?.message ?? ''), {
      outcome: evaluation.outcome,
      spoken: mode === 'speech' || mode === 'self',
      said: evaluation.transcript,
      hesitationMs: evaluation.hesitationMs,
    });
  };

  return (
    <div className="space-y-4">
      <p className="text-xs font-bold tracking-widest text-ai-ink uppercase">{kinds[drill.kind]}</p>
      <h2 className="text-xl font-bold">{drill.prompt}</h2>

      {cue && (
        <div className="bubble">
          {drill.kind === 'shadow' || result ? (
            <>
              <Japanese text={cue.jp} className="spoken-line block" />
              <Romaji text={cue.jp} romaji={cue.romaji} />
              <span className="block text-sm text-ink-soft">{cue.en}</span>
            </>
          ) : (
            <p className="font-bold"><Icon name="ear" /> Listen…</p>
          )}
          <div className="mt-2">
            <Replay line={cue} />
          </div>
        </div>
      )}

      {drill.kind === 'swap' && (
        <p className="rounded-slip border border-thread bg-slip p-3">
          Last time: <Japanese text={drill.from.jp} className="font-bold" />
          <span className="block text-sm text-ink-soft">
            Keep the frame <Japanese text={drill.frame} />
          </span>
        </p>
      )}

      {drill.kind === 'respond' && !result && (
        <Bar value={left / drill.seconds} label="Time to answer" />
      )}

      {!result && drill.kind !== 'catch' && drill.kind !== 'build' && <Tips item={item} />}

      {unheard && (
        <p role="status" className="text-center">
          I didn’t hear that. Try again.
        </p>
      )}

      {result ? (
        <div className="space-y-3 pop" role="status">
          <div className={`rounded-slip p-4 ${result.good ? 'bg-matcha text-matcha-ink' : 'border-2 border-thread bg-slip'}`}>
            <p className="text-lg font-bold">
              {result.good ? '✓ ' : ''}
              {result.message}
            </p>
            {drill.kind !== 'catch' && drill.kind !== 'shadow' && (
              <>
                <Japanese text={drill.target.jp} className="block text-lg font-bold leading-loose" />
                <Romaji text={drill.target.jp} romaji={drill.target.romaji} />
                <span className="block text-sm">{drill.target.en}</span>
              </>
            )}
          </div>
          {drill.coaching && <p className="rounded-slip border border-thread bg-slip p-3 text-sm">{drill.coaching}</p>}
          {drill.kind !== 'catch' && <Replay line={drill.target} />}
          <Button onClick={onNext}>{last ? 'Finish' : 'Next'}</Button>
        </div>
      ) : (
        <>
          {drill.kind === 'catch' && (
            <div className="space-y-3">
              {drill.choices.map((choice, i) => (
                <Button
                  key={choice}
                  kind="quiet"
                  onClick={() => settle(i === drill.answerIndex, i === drill.answerIndex ? 'You caught it!' : `It was: ${drill.choices[drill.answerIndex]}`, { outcome: i === drill.answerIndex ? 'natural' : 'missed', spoken: false })}
                >
                  {choice}
                </Button>
              ))}
            </div>
          )}
          {drill.kind === 'build' && (
            <>
              <Tips item={item} />
              <Tiles tiles={drill.tiles} extras={drill.extras} onDone={(said) => answer({ guesses: [{ transcript: said }] }, 'tiles')} />
            </>
          )}
          {drill.kind !== 'catch' && drill.kind !== 'build' && <AnswerPad model={drill.target} onAnswer={answer} />}
          <button type="button" className="chip mx-auto" onClick={onNext}>
            Skip
          </button>
        </>
      )}
    </div>
  );
}
