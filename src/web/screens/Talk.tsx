import { Icon } from '../components/Icon.js';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { HeardSpeech } from '../../core/ports.js';
import { catalog } from '../../content/catalog.js';
import { findChunk } from '../../content/index.js';
import type { AcceptedResponse, InputMode, LearnerTurn, Scenario, SpeechEvaluation, TurnId, Utterance } from '../../core/types.js';
import { AnswerPad } from '../components/AnswerPad.js';
import { Avatar, type Mood } from '../components/Avatar.js';
import { Backdrop } from '../components/Backdrop.js';
import { Koto } from '../components/Koto.js';
import { Japanese, Romaji } from '../components/Japanese.js';
import { Bar, Button, Doorway, Replay, TopBar, useSay, Wave } from '../components/ui.js';
import { judge } from '../../core/judge.js';
import { buildLexicon } from '../../core/normalize.js';
import { rubyToPlain } from '../../core/ruby.js';
import { answersLeft, partnerLine } from '../../core/session.js';
import { practise, recordScene } from '../game/progress.js';
import { chime } from '../game/sound.js';
import { useGame, useJapaneseVoice } from '../game/state.js';
import { canSpeakJapanese, hush } from '../game/voice.js';
import { Summary, type Result } from './Summary.js';

type Entry = { key: number } & (
  | { who: 'partner'; line: Utterance }
  | { who: 'you'; evaluation: SpeechEvaluation }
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
  const { settings, update, progress } = useGame();
  const say = useSay();
  const voice = useJapaneseVoice();
  const [stampsBefore] = useState(progress.scenarios[scene.id]?.stamps ?? 0);
  const twist = scene.twists.find((t) => t.id === twistId);
  const turnOf = useCallback((id: TurnId | null) => scene.turns.find((t) => t.id === id), [scene]);

  /** Nobody speaks until the curtain is open. */
  const [begun, setBegun] = useState(false);
  const begin = useCallback(() => setBegun(true), []);
  const [turnId, setTurnId] = useState<TurnId | null>(twist?.startTurnId ?? scene.startTurnId);
  const [log, setLog] = useState<Entry[]>([]);
  const [talking, setTalking] = useState(false);
  const [mood, setMood] = useState<Mood>('idle');
  const [hints, setHints] = useState(0);
  /** A judged answer waiting on the learner: carry on, or try again. */
  const [verdict, setVerdict] = useState<{ next: TurnId | null; evaluation: SpeechEvaluation; note?: string } | null>(null);
  /** The partner is saying the learner's line for them. */
  const [helping, setHelping] = useState(false);
  const [done, setDone] = useState<Result | null>(null);
  const tally = useRef<Result>({ title, spoken: 0, right: 0, total: 0, hesitations: [], lines: [] });
  const hintsUsed = useRef(0);
  const count = useRef(0);
  const asked = useRef<Utterance | null>(null);
  const [simpler, setSimpler] = useState<Utterance | null>(null);
  /** Learner turns already answered, for the bar. */
  const [cleared, setCleared] = useState(0);
  const turnStarted = useRef(0);
  const scroller = useRef<HTMLElement>(null);
  const alive = useRef(true);
  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);
  const turn = turnOf(turnId);

  const push = useCallback((entry: Entry extends infer E ? (E extends Entry ? Omit<E, 'key'> : never) : never) => {
    const key = ++count.current;
    setLog((before) => [...before, { ...entry, key } as Entry]);
  }, []);

  const voices = useRef(0);
  const speak = useCallback(
    async (line: Utterance) => {
      const mine = ++voices.current;
      setTalking(true);
      if (await canSpeakJapanese()) {
        if (alive.current) await say(line);
      } else {
        // Nothing to hear: time to read it instead.
        await new Promise((resolve) => setTimeout(resolve, 700 + rubyToPlain(line.jp).length * 70));
      }
      // A newer line may be talking by now.
      if (mine === voices.current) setTalking(false);
    },
    // `say` changes with every render; the line only needs the newest speed.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [settings.speechRate],
  );

  // The partner's turns play themselves. Each is shown once, however often React runs this.
  const shown = useRef<TurnId | null>(null);
  useEffect(() => {
    if (turnId === null || !begun) return;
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
  }, [turnId, turnOf, push, speak, begun]);

  useEffect(() => {
    if (turnId !== null || done) return;
    update((p) => recordScene(p, { id: scene.id, twistId: twist?.id, hintsUsed: hintsUsed.current, at: Date.now() }));
    // A beat, so the goodbye can be read.
    const timer = setTimeout(() => setDone(tally.current), 900);
    return () => clearTimeout(timer);
  }, [turnId, done, scene.id, twist?.id, update]);

  useEffect(() => {
    const log = scroller.current;
    log?.scrollTo({ top: log.scrollHeight, behavior: 'smooth' });
  }, [log.length, verdict, hints, turnId]);

  if (done) {
    const first = scene.twists[0];
    return (
      <Summary
        result={done}
        partner={scene.id}
        stampsBefore={stampsBefore}
        onward={!twist && first ? { label: 'Try the twist', path: `/talk/${scene.id}/${first.id}` } : undefined}
        onAgain={onAgain}
      />
    );
  }

  /** もう一度: the same question again, simpler. Asking is a skill, so it costs nothing. */
  const repeat = (line: Utterance) => {
    push({ who: 'partner', line });
    void speak(line);
  };

  const answer = (current: LearnerTurn, heard: HeardSpeech, mode: InputMode) => {
    // Later lines win where a kanji reads two ways, so the accepted answers go last.
    const lexicon = buildLexicon([
      ...(asked.current ? [asked.current.jp] : []),
      ...scene.introduces.flatMap((c) => c.examples.map((e) => e.jp)),
      ...current.accepts.map((accepted) => accepted.utterance.jp),
    ]);
    const evaluation = judge(current, heard, { lexicon, inputMode: mode, hesitationMs: heard.firstSoundMs });
    const ok = evaluation.outcome === 'natural' || evaluation.outcome === 'understood';
    // “Say that again, please” works in every scene.
    if (!ok && simpler && heard.guesses.some((g) => /もう(一|1|いち)(度|ど)|もういっかい|ゆっくり|mou ?ichido/i.test(g.transcript))) {
      return repeat(simpler);
    }
    if (evaluation.outcome === 'unheard') {
      setMood('puzzled');
      setVerdict({ next: current.id, evaluation });
      return;
    }
    const match = current.accepts.find((a) => a.id === evaluation.matchedResponseId);
    const spoken = mode === 'speech' || mode === 'self';
    push({ who: 'you', evaluation });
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
    // `match.next` may be null: that is the end of the scene, not a missing answer.
    setVerdict({ next: match ? match.next : current.rescue.next, evaluation, note: match?.quality === 'understood' ? match.note : undefined });
  };

  const moveOn = (next: TurnId | null) => {
    hush();
    setCleared((n) => n + 1);
    setVerdict(null);
    setHints(0);
    setMood('idle');
    setTurnId(next);
  };

  const learner = turn?.speaker === 'learner' ? turn : null;
  const model = learner && preferred(learner, settings.focus);
  const outcome = verdict?.evaluation.outcome;
  const landed = outcome === 'natural' || outcome === 'understood';
  const ahead = answersLeft(scene, turnId);

  const rescue = async (current: LearnerTurn) => {
    const t = tally.current;
    hintsUsed.current++;
    // A miss was counted when it was said.
    if (!verdict) t.total++;
    if (model && !t.lines.some((l) => l.line === model.utterance)) t.lines.push({ line: model.utterance });
    setVerdict(null);
    setHelping(true);
    push({ who: 'partner', line: current.rescue.line });
    // Let them finish: the next line would talk over this one.
    await speak(current.rescue.line);
    if (!alive.current) return;
    setHelping(false);
    moveOn(current.rescue.next);
  };

  return (
    <div className="talk">
      <Doorway
        id={scene.id}
        title={twist ? `${title}, another day` : title}
        jp={catalog.find((entry) => entry.id === scene.id)?.titleJp}
        note={twist?.briefing}
        onOpen={begin}
      />
      <div className="talk-stage">
        <TopBar title={twist ? `${title}: the twist` : title} back={`/scene/${scene.id}`}>
          <span className="w-24">
            <Bar value={turnId === null ? 1 : cleared / Math.max(1, cleared + ahead)} label="Scene progress" />
          </span>
        </TopBar>
        <div className="scene-header">
          <Backdrop id={scene.id} />
          <Avatar id={scene.id} mood={talking ? 'talking' : learner && !verdict && !helping ? 'listening' : mood} size={138} />
        </div>
      </div>

      <main ref={scroller} className="talk-log">
        <ol className="page-column space-y-3 !pb-0" aria-live="polite">
          {log.map((entry, i) =>
            entry.who === 'partner' ? (
              <li key={entry.key} className="mr-8">
                <Heard line={entry.line} live={talking && i === log.length - 1} />
              </li>
            ) : (
              <li key={entry.key} className="ml-12 flex justify-end">
                <Said evaluation={entry.evaluation} />
              </li>
            ),
          )}
        </ol>
      </main>

      <section className="turn-dock" data-tone={landed ? 'good' : undefined} aria-label={learner ? 'Your turn' : 'Their turn'}>
        {!learner || helping ? (
          <p key="theirs" className="flex min-h-20 items-center justify-center gap-3 font-bold text-ink-soft" role="status">
            {turnId === null ? (
              <Japanese text="お{疲|つか}れさま！" className="text-lg text-ai-ink" />
            ) : (
              <>
                <Wave on={talking} bars={7} /> {voice === false ? 'Read what they say' : 'Listen to them'}
              </>
            )}
          </p>
        ) : verdict && outcome !== 'unheard' ? (
          <div key={`verdict-${log.length}`} className="space-y-3">
            <div className="flex items-center gap-3" role="status">
              <Koto mood={outcome === 'natural' ? 'cheer' : landed ? 'happy' : 'puzzled'} size={58} className="shrink-0" />
              <div>
                <p className="text-xl font-bold">{outcome && badge[outcome]}</p>
                {verdict.evaluation.feedback.map((f) => (
                  <p key={f.message}>{f.message}</p>
                ))}
                {verdict.note && <p className="text-sm">{verdict.note}</p>}
                {verdict.evaluation.inputMode === 'self' && <p className="text-sm text-ink-soft">Marked by you, not checked.</p>}
              </div>
            </div>
            {outcome !== 'natural' && model && (
              <div className="rounded-slip border-2 border-thread bg-paper p-4 text-ink">
                <p className="text-sm font-bold text-ai-ink">A local would say</p>
                <Japanese text={model.utterance.jp} className="text-xl leading-loose font-bold" />
                <Romaji text={model.utterance.jp} romaji={model.utterance.romaji} />
                <p className="mb-2 text-sm">{model.utterance.en}</p>
                <Replay line={model.utterance} />
              </div>
            )}
            {outcome !== 'missed' && (
              <Button autoFocus onClick={() => moveOn(verdict.next)}>
                Continue
              </Button>
            )}
            {outcome !== 'natural' && (
              <Button kind={outcome === 'missed' ? 'main' : 'quiet'} onClick={() => setVerdict(null)}>
                Try again
              </Button>
            )}
            {outcome === 'missed' && (
              <Button kind="quiet" onClick={() => void rescue(learner)}>
                Let them help
              </Button>
            )}
          </div>
        ) : (
          model && (
            <div key={learner.id} className="space-y-3">
              <div className="text-center">
                <p className="text-xs font-bold tracking-widest text-shu-ink uppercase">Your turn</p>
                <p className="text-xl leading-snug font-bold text-balance">{learner.intent}</p>
              </div>
              {outcome === 'unheard' && (
                <p role="status" className="text-center text-sm">
                  I didn’t hear that. No harm done: try again.
                </p>
              )}
              {learner.hints.slice(0, hints).map((hint, i) => (
                <p key={i} className="pop rounded-slip bg-matcha px-4 py-2 text-matcha-ink">
                  <Icon name="bulb" />{' '}
                  {hint.kind === 'idea' ? hint.text : hint.kind === 'first-words' ? <Japanese text={hint.jp} className="font-bold" /> : <ChunkHint id={hint.chunkId} />}
                </p>
              ))}
              <AnswerPad key={`${learner.id}-${log.length}`} model={model.utterance} onAnswer={(heard, mode) => answer(learner, heard, mode)} />
              <div className="flex flex-wrap justify-center gap-2 border-t border-dashed border-thread pt-3">
                <button
                  type="button"
                  className="chip"
                  onClick={() => {
                    if (hints >= learner.hints.length) return void rescue(learner);
                    hintsUsed.current++;
                    chime('hint');
                    setHints(hints + 1);
                  }}
                >
                  <Icon name="bulb" />
                  {hints >= learner.hints.length ? 'Let them help' : 'Hint'}
                </button>
                {simpler && (
                  <button type="button" className="chip" onClick={() => repeat(simpler)}>
                    <Icon name="repeat" /> <span lang="ja">もう一度</span> Again
                  </button>
                )}
              </div>
            </div>
          )
        )}
      </section>
    </div>
  );
}

/** The model answer in the way of talking the learner is after, when the scene has one. */
function preferred(turn: LearnerTurn, focus: 'polite' | 'casual' = 'polite'): AcceptedResponse | undefined {
  return turn.accepts.find((a) => a.register === focus && a.quality === 'natural') ?? turn.accepts[0];
}

function ChunkHint({ id }: { id: string }) {
  const chunk = findChunk(id);
  if (!chunk) return null;
  return (
    <>
      <Japanese text={chunk.frame} className="font-bold" /> · {chunk.meaning}
    </>
  );
}

/** Listen first: a line is sound until it is tapped. Then the Japanese, then the English. */
function Heard({ line, live }: { line: Utterance; live: boolean }) {
  const voice = useJapaneseVoice();
  const [taps, setTaps] = useState(0);
  const [playing, setPlaying] = useState(false);
  // With no voice to listen to, the words are there from the start.
  const shown = voice === false ? 1 + (taps % 2) : taps % 3;
  return (
    <div className="bubble">
      <button type="button" className="block min-h-11 w-full text-left" onClick={() => setTaps(taps + 1)}>
        {shown === 0 ? (
          <span className="flex items-center gap-3">
            <Wave on={playing || live} bars={11} />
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
      <div className="mt-1 empty:hidden">
        <Replay line={line} onPlay={setPlaying} />
      </div>
    </div>
  );
}

/** What the learner said. A slip is marked in place, on what was meant. */
function Said({ evaluation }: { evaluation: SpeechEvaluation }) {
  return (
    <div className="bubble you">
      <p className="text-lg leading-relaxed font-bold" lang="ja">
        {evaluation.transcript}
      </p>
      {evaluation.outcome === 'close' && (
        <p className="border-t border-on-ai/30 pt-1" lang="ja">
          {evaluation.pieces.map((piece, i) => (
            <span key={i} className={piece.status === 'match' ? '' : 'mark font-bold'}>
              {piece.expected}
            </span>
          ))}
        </p>
      )}
    </div>
  );
}
