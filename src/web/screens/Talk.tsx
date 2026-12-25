import { Icon } from '../components/Icon.js';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { HeardSpeech } from '../../core/ports.js';
import type { AcceptedResponse, InputMode, LearnerTurn, Scenario, SpeechEvaluation, TurnId, Utterance } from '../../core/types.js';
import { AnswerPad } from '../components/AnswerPad.js';
import { Avatar, Backdrop, type Mood } from '../components/Avatar.js';
import { Japanese, Romaji } from '../components/Japanese.js';
import { Bar, Button, Replay, TopBar, useSay } from '../components/ui.js';
import { judge } from '../../core/judge.js';
import { buildLexicon } from '../../core/normalize.js';
import { partnerLine } from '../../core/session.js';
import { practise, recordScene } from '../game/progress.js';
import { chime } from '../game/sound.js';
import { useGame } from '../game/state.js';
import { Summary, type Result } from './Summary.js';

type Entry = { key: number } & (
  | { who: 'partner'; line: Utterance }
  | { who: 'you'; said: string; evaluation: SpeechEvaluation; answer?: AcceptedResponse }
);

const badge: Record<SpeechEvaluation['outcome'], string> = {
  natural: 'Sounds natural',
  understood: 'They’d understand',
  close: 'So close',
  missed: 'Not quite',
  unheard: 'I didn’t hear that',
};

export function Talk({ scene, title, twistId }: { scene: Scenario; title: string; twistId?: string }) {
  const [round, setRound] = useState(0);
  return <Run key={`${twistId}-${round}`} scene={scene} title={title} twistId={twistId} onAgain={() => setRound(round + 1)} />;
}

function Run({ scene, title, twistId, onAgain }: { scene: Scenario; title: string; twistId?: string; onAgain: () => void }) {
  const { settings, update } = useGame();
  const { say } = useSay();
  const twist = scene.twists.find((t) => t.id === twistId);
  const turnOf = useCallback((id: TurnId | null) => scene.turns.find((t) => t.id === id), [scene]);

  const [turnId, setTurnId] = useState<TurnId | null>(twist?.startTurnId ?? scene.startTurnId);
  const [log, setLog] = useState<Entry[]>([]);
  const [talking, setTalking] = useState(false);
  const [mood, setMood] = useState<Mood>('idle');
  const [hints, setHints] = useState(0);
  /** A judged answer waiting on the learner: carry on, or try again. */
  const [verdict, setVerdict] = useState<{ next: TurnId | null; evaluation: SpeechEvaluation } | null>(null);
  const [done, setDone] = useState<Result | null>(null);
  const tally = useRef<Result>({ title, spoken: 0, right: 0, total: 0, hesitations: [], lines: [] });
  const hintsUsed = useRef(0);
  const count = useRef(0);
  const asked = useRef<Utterance | null>(null);
  const [simpler, setSimpler] = useState<Utterance | null>(null);
  /** Learner turns already answered, for the bar. */
  const [cleared, setCleared] = useState(0);
  const turnStarted = useRef(0);
  const bottom = useRef<HTMLDivElement>(null);
  const turn = turnOf(turnId);

  const push = useCallback((entry: Entry extends infer E ? (E extends Entry ? Omit<E, 'key'> : never) : never) => {
    const key = ++count.current;
    setLog((before) => [...before, { ...entry, key } as Entry]);
  }, []);

  const speak = useCallback(
    async (line: Utterance) => {
      setTalking(true);
      if (await say(line)) setTalking(false);
    },
    // `say` changes with every render; the line only needs the newest speed.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [settings.speechRate],
  );

  // The partner's turns play themselves. Each is shown once, however often React runs this.
  const shown = useRef<TurnId | null>(null);
  useEffect(() => {
    if (turnId === null) return;
    const current = turnOf(turnId);
    if (!current) return;
    if (current.speaker === 'learner') {
      turnStarted.current = Date.now();
      return;
    }
    if (shown.current === turnId) return;
    shown.current = turnId;
    const line = partnerLine(current);
    asked.current = line;
    setSimpler(current.simpler ?? line);
    push({ who: 'partner', line });
    void speak(line).then(() => {
      shown.current = null;
      setTurnId(current.next);
    });
  }, [turnId, turnOf, push, speak]);

  useEffect(() => {
    if (turnId !== null || done) return;
    update((p) => recordScene(p, { id: scene.id, twistId: twist?.id, hintsUsed: hintsUsed.current, at: Date.now() }));
    // A beat, so the goodbye can be read.
    const timer = setTimeout(() => setDone(tally.current), 900);
    return () => clearTimeout(timer);
  }, [turnId, done, scene.id, twist?.id, update]);

  useEffect(() => {
    bottom.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [log.length, verdict, hints, turnId]);

  if (done) return <Summary result={done} partner={scene.id} onAgain={onAgain} />;

  const answer = (current: LearnerTurn, heard: HeardSpeech, mode: InputMode) => {
    // Later lines win where a kanji reads two ways, so the accepted answers go last.
    const lexicon = buildLexicon([
      ...(asked.current ? [asked.current.jp] : []),
      ...scene.introduces.flatMap((c) => c.examples.map((e) => e.jp)),
      ...current.accepts.map((accepted) => accepted.utterance.jp),
    ]);
    const evaluation = judge(current, heard, { lexicon, inputMode: mode, hesitationMs: heard.firstSoundMs });
    const landed = evaluation.outcome === 'natural' || evaluation.outcome === 'understood';
    // “Say that again, please” works in every scene.
    if (!landed && simpler && heard.guesses.some((g) => /もう(一|1|いち)(度|ど)|もういっかい|ゆっくり|mou ?ichido/i.test(g.transcript))) {
      push({ who: 'partner', line: simpler });
      void speak(simpler);
      return;
    }
    if (evaluation.outcome === 'unheard') {
      setMood('puzzled');
      setVerdict({ next: current.id, evaluation });
      return;
    }
    const match = current.accepts.find((a) => a.id === evaluation.matchedResponseId);
    const ok = evaluation.outcome === 'natural' || evaluation.outcome === 'understood';
    const spoken = mode === 'speech' || mode === 'self';
    push({ who: 'you', said: evaluation.transcript, evaluation, answer: match });
    setMood(ok ? 'happy' : 'puzzled');
    chime(ok ? 'good' : 'nudge');

    const model = preferred(current, settings.focus);
    const t = tally.current;
    t.total++;
    if (ok) t.right++;
    if (spoken) t.spoken++;
    if (evaluation.hesitationMs !== undefined) t.hesitations.push(evaluation.hesitationMs);
    if (evaluation.outcome !== 'natural' && model && !t.lines.some((l) => l.line === model.utterance)) {
      t.lines.push({ line: model.utterance, said: evaluation.transcript, note: match?.note });
    }
    update((p) =>
      practise(p, {
        chunkIds: (match ?? model)?.chunkIds ?? [],
        // Typed and tiled answers show the sentence can be built, not that it can be said.
        mode: spoken ? 'speak' : 'form',
        outcome: evaluation.outcome,
        hintsUsed: hints,
        spoken,
        practiceMs: Math.min(60_000, Date.now() - turnStarted.current),
      }),
    );
    setVerdict({ next: match?.next ?? current.rescue.next, evaluation });
  };

  const moveOn = (next: TurnId | null) => {
    setCleared((n) => n + 1);
    setVerdict(null);
    setHints(0);
    setMood('idle');
    setTurnId(next);
  };

  const learner = turn?.speaker === 'learner' ? turn : null;
  const model = learner && preferred(learner, settings.focus);
  const outcome = verdict?.evaluation.outcome;
  const goals = scene.turns.filter((t) => t.speaker === 'learner').length;

  const rescue = (current: LearnerTurn) => {
    hintsUsed.current++;
    tally.current.total++;
    if (model) tally.current.lines.push({ line: model.utterance });
    push({ who: 'partner', line: current.rescue.line });
    void speak(current.rescue.line);
    moveOn(current.rescue.next);
  };

  return (
    <div className="talk">
      <div className="sticky top-0 z-10 bg-paper">
        <TopBar title={twist ? `${title}: the twist` : title} back={`/scene/${scene.id}`}>
          <span className="w-24">
            <Bar value={cleared / goals} label="Scene progress" />
          </span>
        </TopBar>
        <div className="scene-header !h-32">
          <Backdrop id={scene.id} />
          <div className="relative flex justify-center">
            <Avatar id={scene.id} mood={talking ? 'talking' : learner && !verdict ? 'listening' : mood} size={124} />
          </div>
        </div>
      </div>

      <main className="page-column space-y-4 pt-4">
        {twist && <p className="rounded-slip bg-matcha p-3 text-sm text-matcha-ink">{twist.briefing}</p>}
        <ol className="space-y-4" aria-live="polite">
          {log.map((entry) =>
            entry.who === 'partner' ? (
              <li key={entry.key} className="mr-6">
                <Heard line={entry.line} />
              </li>
            ) : (
              <li key={entry.key} className="ml-10">
                <Said entry={entry} />
              </li>
            ),
          )}
        </ol>

        {outcome === 'unheard' && (
          <p role="status" className="rounded-slip border border-thread bg-slip p-3 text-center">
            I didn’t hear that. No harm done: try again.
          </p>
        )}

        {learner && (
          <section className="space-y-3 border-t-2 border-dashed border-thread pt-4" aria-label="Your turn">
            <p className="text-center text-xs font-bold tracking-widest text-shu-ink uppercase">Your turn</p>
            <p className="text-center text-lg font-bold">{learner.intent}</p>

            {learner.hints.slice(0, hints).map((hint, i) => (
              <p key={i} className="rounded-slip bg-matcha p-3 text-matcha-ink">
                <Icon name="bulb" />{' '}
                {hint.kind === 'idea' ? (
                  hint.text
                ) : hint.kind === 'first-words' ? (
                  <Japanese text={hint.jp} className="font-bold" />
                ) : (
                  <ChunkHint scene={scene} id={hint.chunkId} />
                )}
              </p>
            ))}

            {verdict && outcome !== 'unheard' ? (
              <div className="space-y-3">
                {outcome !== 'natural' && model && (
                  <div className="rounded-slip border border-thread bg-slip p-4">
                    <p className="text-sm font-bold text-ai-ink">A local would say</p>
                    <Japanese text={model.utterance.jp} className="text-lg font-bold leading-loose" />
                    <Romaji text={model.utterance.jp} romaji={model.utterance.romaji} />
                    <p className="mb-2 text-sm text-ink-soft">{model.utterance.en}</p>
                    <Replay line={model.utterance} />
                  </div>
                )}
                {outcome !== 'missed' && <Button onClick={() => moveOn(verdict.next)}>Continue</Button>}
                {outcome !== 'natural' && (
                  <Button kind={outcome === 'missed' ? 'main' : 'quiet'} onClick={() => setVerdict(null)}>
                    Try again
                  </Button>
                )}
                {outcome === 'missed' && (
                  <Button kind="quiet" onClick={() => rescue(learner)}>
                    Let them help
                  </Button>
                )}
              </div>
            ) : (
              model && (
                <>
                  <AnswerPad key={`${learner.id}-${log.length}`} model={model.utterance} onAnswer={(heard, mode) => answer(learner, heard, mode)} />
                  <div className="flex flex-wrap justify-center gap-2">
                    <button
                      type="button"
                      className="chip"
                      onClick={() => {
                        if (hints >= learner.hints.length) return rescue(learner);
                        hintsUsed.current++;
                        setHints(hints + 1);
                      }}
                    >
                      <Icon name="bulb" />
                      {hints >= learner.hints.length ? 'Let them help' : 'Hint'}
                    </button>
                    {simpler && (
                      <button
                        type="button"
                        className="chip"
                        onClick={() => void speak(simpler)}
                      >
                        <span lang="ja">もう一度</span> Again
                      </button>
                    )}
                  </div>
                </>
              )
            )}
          </section>
        )}
        <div ref={bottom} />
      </main>
    </div>
  );
}

/** The model answer in the way of talking the learner is after, when the scene has one. */
function preferred(turn: LearnerTurn, focus: 'polite' | 'casual' = 'polite'): AcceptedResponse | undefined {
  return turn.accepts.find((a) => a.register === focus && a.quality === 'natural') ?? turn.accepts[0];
}

function ChunkHint({ scene, id }: { scene: Scenario; id: string }) {
  const chunk = scene.introduces.find((c) => c.id === id);
  if (!chunk) return <span>Think of a phrase you learned earlier: {id.replaceAll('-', ' ')}</span>;
  return (
    <>
      <Japanese text={chunk.frame} className="font-bold" /> · {chunk.meaning}
    </>
  );
}

/** Listen first: a line is sound until it is tapped. Then the Japanese, then the English. */
function Heard({ line }: { line: Utterance }) {
  const [shown, setShown] = useState(0);
  const [playing, setPlaying] = useState(false);
  return (
    <div className="bubble">
      <button type="button" className="block min-h-11 w-full text-left" onClick={() => setShown((shown + 1) % 3)}>
        {shown === 0 ? (
          <span className="flex items-center gap-3">
            <span className="wave !h-6" data-on={playing} aria-hidden="true">
              {Array.from({ length: 9 }, (_, i) => (
                <i key={i} style={{ animationDelay: `${(i % 4) * 0.12}s`, height: `${8 + ((i * 7) % 16)}px` }} />
              ))}
            </span>
            <span className="text-sm text-ink-soft">Tap to read</span>
          </span>
        ) : (
          <>
            <Japanese text={line.jp} className="spoken-line block" />
            <Romaji text={line.jp} romaji={line.romaji} />
            <span className="block text-sm text-ink-soft">{shown === 2 ? line.en : 'Tap for English'}</span>
          </>
        )}
      </button>
      <div className="mt-2">
        <Replay line={line} onPlay={setPlaying} />
      </div>
    </div>
  );
}

function Said({ entry }: { entry: Entry & { who: 'you' } }) {
  const { evaluation } = entry;
  const good = evaluation.outcome === 'natural';
  return (
    <div className="bubble you pop">
      <p className="text-lg font-bold" lang="ja">
        {entry.said}
      </p>
      <p className={`mt-1 w-fit rounded-full border px-3 py-0.5 text-sm font-bold ${good ? 'border-matcha bg-matcha text-matcha-ink' : 'border-thread'}`}>
        {good ? '✓ ' : ''}
        {badge[evaluation.outcome]}
      </p>
      {evaluation.outcome === 'close' && (
        <p className="mt-1" lang="ja">
          {evaluation.pieces.map((piece, i) => (
            <span key={i} className={piece.status === 'match' ? '' : 'rounded bg-matcha px-0.5 font-bold text-matcha-ink underline'}>
              {piece.expected}
            </span>
          ))}
        </p>
      )}
      {evaluation.feedback.map((f) => (
        <p key={f.message} className="mt-1 text-sm">
          {f.message}
        </p>
      ))}
      {evaluation.inputMode === 'self' && <p className="mt-1 text-xs text-ink-soft">Marked by you, not checked.</p>}
    </div>
  );
}
