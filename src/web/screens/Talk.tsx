import { Icon } from '../components/Icon.js';
import { useCallback, useEffect, useEffectEvent, useRef, useState } from 'react';
import type { HeardSpeech } from '../../core/ports.js';
import { catalog } from '../../content/catalog.js';
import { findChunk, openScene } from '../../content/index.js';
import { hasWords } from '../../content/words.js';
import type { AcceptedResponse, InputMode, LearnerTurn, PartnerTurn, ScenarioId, SpeechEvaluation, TurnId, UserProgress, Utterance } from '../../core/types.js';
import { AnswerHelp } from '../components/AnswerHelp.js';
import { AnswerPad } from '../components/AnswerPad.js';
import { Avatar, type Mood } from '../components/Avatar.js';
import { Backdrop } from '../components/Backdrop.js';
import { Koto } from '../components/Koto.js';
import { Japanese, Romaji } from '../components/Japanese.js';
import { Bar, Button, Doorway, MeantTheSame, Replay, TopBar, useSay, Wave } from '../components/ui.js';
import { rubyToPlain } from '../../core/ruby.js';
import { withPicks } from '../../core/variation.js';
import { answersLeft, partnerLine } from '../../core/session.js';
import { helpStage, supportOf, type Helped } from '../../core/support.js';
import { type Memory, type Play, type Reply, type ReplyKind, respond } from '../../core/surprises.js';
import { amend, hesitation, practise, recordScene } from '../game/progress.js';
import { hasBackground, setPlace } from '../game/ambience.js';
import { chime } from '../game/sound.js';
import { useCanHear, useGame } from '../game/state.js';
import { hush } from '../game/voice.js';
import { Summary, type Result } from './Summary.js';

type Entry = { key: number } & (
  | { who: 'partner'; line: Utterance }
  | { who: 'you'; evaluation: SpeechEvaluation }
);

const badge: Record<SpeechEvaluation['outcome'], string> = {
  natural: 'Sounds natural',
  understood: 'They’d understand',
  close: 'So close',
  missed: 'They didn’t follow',
  unheard: 'I didn’t hear that',
};

/** What she did there, when it wasn't an answer yet. Every one of these is something people do. */
const notes: Partial<Record<ReplyKind, string>> = {
  again: 'Asked again. That is good Japanese, and it costs nothing.',
  slower: 'You asked, and they slow down.',
  word: 'You asked about a word, and they told you.',
  stuck: 'Not knowing is fine. They made it easier.',
  question: 'They answered you. It’s still your turn.',
  language: 'They’ll go slowly. Any words you have will do.',
  wait: 'They’ll wait.',
  social: 'Nicely said. It’s still your turn.',
  partial: 'Half of it is there. They need one more thing.',
  changed: 'You changed your mind, and they followed.',
  correction: 'Not quite what they said. Listen once more.',
  refusal: 'They took that as a no, and they still need an answer.',
  unplaced: 'They didn’t catch that, so they asked in another way.',
  silence: 'I didn’t hear that. No harm done: try again.',
};

/** How long this answer took, for the day's tally, up to a minute. */
const practisedSince = (at: number) => Math.min(60_000, Date.now() - at);

/** How long she may think before they say something, if she hasn't touched anything. */
const PATIENCE = 15_000;

interface TalkProps {
  id: ScenarioId;
  title: string;
  twistId?: string;
  /** Inside a daily session: what comes back when it is over, in place of the look back. */
  onDone?: (result: Result) => void;
  back?: string;
}

export function Talk(props: TalkProps) {
  const [round, setRound] = useState(0);
  return <Run key={`${props.twistId}-${round}`} {...props} onAgain={() => setRound(round + 1)} />;
}

function Run({ id, title, twistId, onDone, back = `/scene/${id}`, onAgain }: TalkProps & { onAgain: () => void }) {
  const { settings, set, update, progress } = useGame();
  // Set once: the count goes up at the end, and the scene on screen must not change with it.
  const [play] = useState(progress.scenarios[id]?.plays ?? 0);
  // What she chooses changes the rest of it: the drink they repeat, the time they write down.
  const [live, setLive] = useState<Play | undefined>(() => openScene(id, play, settings.name));
  if (!live) throw new Error(`There is no scene "${id}"`);
  const { scene } = live;
  const say = useSay();
  const [opening] = useState(() => scene.turns.find((t): t is PartnerTurn => t.speaker === 'partner')?.line);
  const voice = useCanHear(opening);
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
  const [verdict, setVerdict] = useState<{ next: TurnId | null; evaluation: SpeechEvaluation; line?: Utterance | null; note?: string } | null>(null);
  /** Something other than an answer: they replied, and it is still her turn. */
  const [aside, setAside] = useState<{ kind: ReplyKind; mode?: InputMode } | null>(null);
  /** Goes up with each thing said, for a fresh answer pad. */
  const [attempt, setAttempt] = useState(0);
  const memory = useRef<Memory>({});
  const history = useRef<NonNullable<Memory['history']>>([]);
  /** She asked to be shown what to say, on this turn. */
  const [peeked, setPeeked] = useState(false);
  /** One thing at a time, everything on view and no clock, for someone being shown the way. */
  const guided = supportOf(progress) === 'full';
  /** The partner is saying the learner's line for them. */
  const [helping, setHelping] = useState(false);
  const [done, setDone] = useState<Result | null>(null);
  const tally = useRef<Result>({ title, spoken: 0, right: 0, total: 0, hesitations: [], lines: [] });
  const hintsUsed = useRef(0);
  const count = useRef(0);
  const [askerId, setAskerId] = useState<TurnId | null>(null);
  /** Learner turns already answered, for the bar. */
  const [cleared, setCleared] = useState(0);
  const turnStarted = useRef(0);
  /** When it first became her turn, until she has answered once: a second try has had time to think. */
  const waiting = useRef(0);
  const beforeAnswer = useRef<{ progress: UserProgress; chunkIds: string[]; spoken: boolean; help?: Helped } | null>(null);
  const scroller = useRef<HTMLElement>(null);
  const alive = useRef(true);
  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);
  const background = settings.background === true;
  const over = done !== null;
  useEffect(() => {
    void setPlace(begun && background && !over ? id : null);
    return () => void setPlace(null);
  }, [begun, background, over, id]);
  const turn = turnOf(turnId);
  const asker = turnOf(askerId);
  const simpler = asker?.speaker === 'partner' ? (asker.simpler ?? asker.line) : null;

  const push = useCallback((entry: Entry extends infer E ? (E extends Entry ? Omit<E, 'key'> : never) : never) => {
    const key = ++count.current;
    setLog((before) => [...before, { ...entry, key } as Entry]);
  }, []);

  const voices = useRef(0);
  const speak = useCallback(
    async (line: Utterance, slow = false) => {
      const mine = ++voices.current;
      setTalking(true);
      if (alive.current && (await say(line, slow)) === 'silent') {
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
  const hers = useRef<TurnId | null>(null);
  useEffect(() => {
    if (turnId === null || !begun) return;
    const current = turnOf(turnId);
    if (!current) return;
    if (current.speaker === 'learner') {
      // A choice of hers can change the scene in the middle of her turn. It is the same turn.
      if (hers.current === turnId) return;
      hers.current = turnId;
      turnStarted.current = Date.now();
      waiting.current = turnStarted.current;
      return;
    }
    if (shown.current === turnId) return;
    shown.current = turnId;
    hers.current = null;
    const line = partnerLine(current);
    setAskerId(current.id);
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
    const timer = setTimeout(() => (onDone ? onDone(tally.current) : setDone(tally.current)), 900);
    return () => clearTimeout(timer);
    // `onDone` is a new function each time; the ending happens once.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [turnId, done, scene.id, twist?.id, update]);

  useEffect(() => {
    // No `return` of what scrolling gives back: newer browsers give a promise, which React would take for a cleanup.
    if (guided) {
      window.scrollTo(0, 0);
      return;
    }
    const log = scroller.current;
    log?.scrollTo({ top: log.scrollHeight, behavior: 'smooth' });
  }, [log.length, verdict, aside, hints, turnId, guided]);

  if (done) {
    const played = progress.scenarios[scene.id]?.finishedTwistIds ?? [];
    const first = scene.twists.find((t) => !played.includes(t.id));
    return (
      <Summary
        result={done}
        partner={scene.id}
        stampsBefore={stampsBefore}
        onward={first ? { label: twist ? 'Try another twist' : 'Try a twist', path: `/talk/${scene.id}/${first.id}` } : undefined}
        onAgain={onAgain}
      />
    );
  }

  /** もう一度: the same question again, simpler. Asking is a skill, so it costs nothing. */
  const repeat = (line: Utterance) => {
    push({ who: 'partner', line });
    void speak(line);
  };

  const about = (): Memory => ({ ...memory.current, asker: asker?.speaker === 'partner' ? asker : undefined, history: history.current });

  /** They say something to what she said, and it is still her turn. */
  const stay = (reply: Reply, mode?: InputMode) => {
    memory.current = { tries: (memory.current.tries ?? 0) + 1, helped: reply.helped, given: reply.given ?? memory.current.given };
    if (reply.picks) setLive({ ...live, picks: reply.picks, scene: withPicks(live.template, reply.picks) });
    if (reply.line) {
      push({ who: 'partner', line: reply.line });
      void speak(reply.line, reply.slow);
    }
    setAside({ kind: reply.kind, mode });
  };

  /** The help on screen for her turn, going by the phrases in its model answer. */
  const asked = turn?.speaker === 'learner' ? turn : null;
  const ids = (asked && preferred(asked, settings.focus)?.chunkIds) ?? [];
  const keys = ids.length || !asked ? ids : [`${id}/${asked.id}`];
  const help: Helped = { keys, stage: helpStage(progress, keys), shown: peeked };
  const stage = help.shown ? 0 : help.stage;

  const answer = (current: LearnerTurn, heard: HeardSpeech, mode: InputMode, startedAt?: number) => {
    const reply = respond(live, current, heard, about(), { inputMode: mode, hesitationMs: hesitation(waiting.current, startedAt, heard.firstSoundMs) });
    const { evaluation, kind } = reply;
    const spoken = mode === 'speech' || mode === 'self';
    setAttempt((n) => n + 1);
    if (kind === 'silence') {
      setMood('puzzled');
      return stay(reply, mode);
    }
    waiting.current = 0;
    push({ who: 'you', evaluation });
    const t = tally.current;
    if (spoken) t.spoken++;
    const practiceMs = practisedSince(turnStarted.current);

    // Asking, choosing half of it, changing her mind: she spoke, and nothing was right or wrong.
    if (reply.next === undefined && kind !== 'unplaced') {
      setMood('idle');
      update((p) => practise(p, { chunkIds: [], mode: spoken ? 'speak' : 'form', outcome: 'understood', hintsUsed: hints, spoken, practiceMs }));
      return stay(reply, mode);
    }

    // Her choice is part of the scene from here on, the model answer included.
    const now = reply.picks ? withPicks(live.template, reply.picks) : scene;
    const turnNow = now.turns.find((other): other is LearnerTurn => other.id === current.id && other.speaker === 'learner') ?? current;
    const ok = evaluation.outcome === 'natural' || evaluation.outcome === 'understood';
    const match = turnNow.accepts.find((a) => a.id === evaluation.matchedResponseId);
    const model = preferred(turnNow, settings.focus);
    setMood(ok ? 'happy' : 'puzzled');
    chime(ok ? 'good' : 'nudge');

    t.total++;
    if (ok) t.right++;
    if (evaluation.hesitationMs !== undefined) t.hesitations.push(evaluation.hesitationMs);
    // Where she said something else that works, there is nothing to put right.
    const elsewhere = ok && !match;
    if (evaluation.outcome !== 'natural' && !elsewhere && model && !t.lines.some((l) => l.line === model.utterance)) {
      t.lines.push({ line: model.utterance, said: evaluation.transcript, note: match?.note });
    }
    const chunkIds = elsewhere ? [] : ((match ?? model)?.chunkIds ?? []);
    // The stamps are for doing it without the answer in front of her.
    if (help.shown || help.stage < 3) hintsUsed.current++;
    const said = elsewhere ? undefined : help;
    beforeAnswer.current = { progress, chunkIds, spoken, help: said };
    update((p) =>
      practise(p, {
        chunkIds,
        // Typed and tiled answers show the sentence can be built, not that it can be said.
        mode: spoken ? 'speak' : 'form',
        outcome: evaluation.outcome,
        hintsUsed: hints,
        spoken,
        hesitationMs: evaluation.hesitationMs,
        practiceMs,
        help: said,
      }),
    );

    if (reply.next === undefined) {
      const before = aside?.kind === 'unplaced';
      stay(reply, mode);
      // They ask again first, as people do. The answer is shown only if that didn't help.
      if (before) setVerdict({ next: current.rescue.next, evaluation });
      return;
    }
    setAside(null);
    if (reply.picks) setLive({ ...live, picks: reply.picks, scene: now });
    setVerdict({ next: reply.next, evaluation, line: reply.line, note: match?.quality === 'understood' ? match.note : undefined });
  };

  /** A right answer that isn't on the list. The conversation goes on as if it were. */
  const meantTheSame = (current: LearnerTurn) => {
    const was = beforeAnswer.current;
    if (was) update((p) => amend(p, was.progress, was.chunkIds, was.spoken ? 'speak' : 'form', hints, undefined, was.help));
    const t = tally.current;
    t.right++;
    t.lines = t.lines.filter((entry) => entry.line !== preferred(current, settings.focus)?.utterance);
    chime('good');
    void moveOn((preferred(current, settings.focus) ?? current.rescue).next);
  };

  /** To the next turn, after anything they say to her answer first. */
  const moveOn = async (next: TurnId | null, line?: Utterance | null) => {
    hush();
    if (turnId) history.current.push({ turnId, responseId: verdict?.evaluation.matchedResponseId ?? '' });
    memory.current = {};
    setCleared((n) => n + 1);
    setVerdict(null);
    setAside(null);
    setHints(0);
    setPeeked(false);
    setMood('idle');
    if (line) {
      setHelping(true);
      push({ who: 'partner', line });
      await speak(line);
      if (!alive.current) return;
      setHelping(false);
    }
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
    if (!verdict && aside?.kind !== 'unplaced') t.total++;
    if (model && !t.lines.some((l) => l.line === model.utterance)) t.lines.push({ line: model.utterance });
    // Let them finish: the next line would talk over this one.
    await moveOn(current.rescue.next, current.rescue.line);
  };

  const quiet = !guided && begun && learner && !verdict && !helping && !aside && !talking;
  const frames = (model?.chunkIds ?? []).flatMap((chunk) => findChunk(chunk)?.frame ?? []);
  /** What they have just said: the last run of their lines. */
  const last = log.findLastIndex((entry) => entry.who === 'partner');
  let first = last;
  while (log[first - 1]?.who === 'partner') first--;
  const theirs = log.slice(Math.max(0, first), last + 1).flatMap((entry) => (entry.who === 'partner' ? [entry] : []));

  const sound = hasBackground(scene.id) && (
    <button type="button" aria-label="Background sound" aria-pressed={background} className="grid size-11 shrink-0 place-items-center rounded-full text-ai-ink" onClick={() => set({ background: !background })}>
              <Icon name={background ? 'sound' : 'mute'} size={24} />
            </button>
  );

  return (
    <div className={guided ? 'talk talk-guided' : 'talk'} data-play={play} data-scene={id} data-twist={twist?.id}>
      <Doorway
        id={scene.id}
        title={twist ? `${title}, another day` : title}
        jp={catalog.find((entry) => entry.id === scene.id)?.titleJp}
        note={twist?.briefing ?? (onDone && scene.briefing)}
        onOpen={begin}
      />
      {quiet && <Patience key={learner.id} onQuiet={() => stay(respond(live, learner, { guesses: [] }, about()))} />}
      {guided ? (
        <>
          <TopBar title={twist ? `${title}: the twist` : title} back={back}>
            {sound}
            <span className="w-24">
              <Bar value={turnId === null ? 1 : cleared / Math.max(1, cleared + ahead)} label="Scene progress" />
            </span>
          </TopBar>
          <div className="page-column !pb-2">
            <div className="flex items-end gap-1">
              <Avatar id={scene.id} mood={talking ? 'talking' : learner && !verdict && !helping ? 'listening' : mood} size={72} />
              <ol className="min-w-0 flex-1 space-y-2" aria-live="polite" aria-label="They said">
                {theirs.map((entry, i) => (
                  <li key={entry.key}>
                    <Heard line={entry.line} live={talking && i === theirs.length - 1} open={stage < 3} words={hasWords(scene.id)} />
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </>
      ) : (
        <>
      <div className="talk-stage">
        <TopBar title={twist ? `${title}: the twist` : title} back={back}>
          {sound}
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

        </>
      )}

      <section className={guided ? 'turn-card page-column' : 'turn-dock'} data-tone={landed ? 'good' : undefined} aria-label={learner ? 'Your turn' : 'Their turn'}>
        {!learner || helping ? (
          <p key="theirs" className="flex min-h-20 items-center justify-center gap-3 font-bold text-ink-soft" role="status">
            {turnId === null ? (
              <Japanese text="お{疲|つか}れさま！" className="text-lg text-ai-ink" />
            ) : (
              <>
                <Wave on={talking} bars={7} /> {voice === false ? 'Read what they say' : guided ? 'Now: just listen' : 'Listen to them'}
              </>
            )}
          </p>
        ) : verdict ? (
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
            {outcome !== 'natural' && (outcome === 'missed' || verdict.evaluation.matchedResponseId) && model && (
              <div className="rounded-slip border-2 border-thread bg-paper p-4 text-ink">
                <p className="text-sm font-bold text-ai-ink">A local would say</p>
                <Japanese text={model.utterance.jp} className="text-xl leading-loose font-bold" />
                <Romaji text={model.utterance.jp} romaji={model.utterance.romaji} />
                <p className="mb-2 text-sm">{model.utterance.en}</p>
                <Replay line={model.utterance} />
              </div>
            )}
            {outcome !== 'missed' && (
              <Button autoFocus onClick={() => void moveOn(verdict.next, verdict.line)}>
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
            {/* Where the answer was in what they said, there is a right one. */}
            {outcome === 'missed' && !learner.keys && verdict.evaluation.inputMode !== 'tiles' && <MeantTheSame onClick={() => meantTheSame(learner)} />}
          </div>
        ) : (
          model && (
            <div key={learner.id} className="space-y-3">
              <div className="text-center">
                <p className="text-xs font-bold tracking-widest text-shu-ink uppercase">Your turn</p>
                <p className="text-xl leading-snug font-bold text-balance">{learner.intent}</p>
                {stage === 0 && <p className="text-sm font-bold text-ink-soft">Now: listen, then tap the microphone and say it.</p>}
              </div>
              {aside && (
                <p role="status" className="text-center text-sm">
                  {/* They spoke up because she was quiet; nothing was said for the phone to miss. */}
                  {aside.kind === 'silence' && !aside.mode ? 'Take your time. Hints are below if you want one.' : notes[aside.kind]}
                </p>
              )}
              {learner.hints.slice(0, hints).map((hint, i) => (
                <p key={i} className="pop rounded-slip bg-matcha px-4 py-2 text-matcha-ink">
                  <Icon name="bulb" />{' '}
                  {hint.kind === 'idea' ? hint.text : hint.kind === 'first-words' ? <Japanese text={hint.jp} className="font-bold" /> : <ChunkHint id={hint.chunkId} />}
                </p>
              ))}
              <AnswerHelp
                key={`help-${learner.id}`}
                stage={stage}
                model={model.utterance}
                frames={frames}
                words={hasWords(scene.id)}
                // Not over their reply to something she said.
                autoplay={!talking && !aside}
                onShow={() => {
                  chime('hint');
                  setPeeked(true);
                }}
              />
              <AnswerPad key={`${learner.id}-${attempt}`} model={model.utterance} decoys={learner.decoys} onAnswer={(heard, mode, startedAt) => answer(learner, heard, mode, startedAt)} />
              {/* Where the answer was in what they said, there is a right one. */}
              {aside?.kind === 'unplaced' && !learner.keys && aside.mode !== 'tiles' && <MeantTheSame onClick={() => meantTheSame(learner)} />}
              <div className="flex flex-wrap justify-center gap-2 border-t border-dashed border-thread pt-3">
                {stage > 0 && <button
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
                </button>}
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

/** She may freeze. After a while they say something kind, once, and only if she has touched nothing. */
function Patience({ onQuiet }: { onQuiet: () => void }) {
  const speakUp = useEffectEvent(onQuiet);
  useEffect(() => {
    const since = Date.now();
    const timer = setInterval(() => {
      if (document.hidden || Date.now() - since < PATIENCE) return;
      leave();
      speakUp();
    }, 1000);
    const leave = () => {
      clearInterval(timer);
      document.removeEventListener('pointerdown', leave);
      document.removeEventListener('keydown', leave);
    };
    document.addEventListener('pointerdown', leave);
    document.addEventListener('keydown', leave);
    return leave;
  }, []);
  return null;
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

/**
 * Listen first: a line is sound until it is tapped. Then the Japanese, then the English. `open` shows both at once.
 * With `words`, the Japanese is for tapping word by word, and only the line under it moves on.
 */
function Heard({ line, live, open, words }: { line: Utterance; live: boolean; open?: boolean; words?: boolean }) {
  const voice = useCanHear(line);
  const [taps, setTaps] = useState(0);
  const [playing, setPlaying] = useState(false);
  // With no voice to listen to, the words are there from the start.
  const shown = open ? 2 : voice === false ? 1 + (taps % 2) : taps % 3;
  const english = shown === 2 ? line.en : 'Tap for English';
  return (
    <div className="bubble">
      {words && shown > 0 ? (
        <div className="min-h-11">
          <Japanese text={line.jp} words className="spoken-line block" />
          <Romaji text={line.jp} romaji={line.romaji} />
          {open ? (
            <span className="block text-sm text-ink-soft">{english}</span>
          ) : (
            <button type="button" autoFocus={taps > 0} className="block min-h-11 w-full text-left text-sm text-ink-soft" onClick={() => setTaps(taps + 1)}>
              {english}
            </button>
          )}
        </div>
      ) : (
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
            <span className="block text-sm text-ink-soft">{english}</span>
          </>
        )}
      </button>
      )}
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
