import { useCallback, useEffect, useRef, useState } from 'react';
import { scenarios } from '../../content/index.js';
import { catalog } from '../../content/catalog.js';
import type { Utterance } from '../../core/types.js';
import { dueChunks, growth, recordPractice } from '../../core/progress.js';
import { bringBack, MAX_REVIEWS, nextTalk } from '../../core/today.js';
import { DiaryMoment } from '../components/Diary.js';
import { Icon } from '../components/Icon.js';
import { Japanese, Romaji } from '../components/Japanese.js';
import { Koto } from '../components/Koto.js';
import { HowItFelt } from '../components/Pace.js';
import { ReminderOffer } from '../components/Reminder.js';
import { Bar, Button, Doorway, Petals, Replay, TopBar } from '../components/ui.js';
import { spokenToday, streak } from '../game/progress.js';
import { canRecord } from '../game/record.js';
import { chime } from '../game/sound.js';
import { go, touched, useGame } from '../game/state.js';
import { prepare } from '../game/recordings.js';
import { planToday, titleOf } from '../game/today.js';
import { Drill, useTally } from './Drill.js';
import { ThenAndNow } from './Progress.js';
import type { Result } from './Summary.js';
import { Talk } from './Talk.js';

export function Today() {
  const [round, setRound] = useState(0);
  return <Session key={round} onAgain={() => setRound(round + 1)} />;
}

/** The daily session: phrases that are due, the next new thing, and a conversation to use them in. */
function Session({ onAgain }: { onAgain: () => void }) {
  const { progress, update } = useGame();
  // Planned once, so answering doesn't reshuffle what is left.
  const [plan] = useState(() => planToday(progress, Date.now()));
  const [steps, setSteps] = useState(plan.steps);
  const [index, setIndex] = useState(0);
  const [begun, setBegun] = useState(touched);
  const [door] = useState(!begun);
  const begin = useCallback(() => setBegun(true), []);
  const { tally, mark, meant, add } = useTally('Today');
  const before = useRef(steps);
  /** Lines that came out right, aloud: one of them may go in the voice diary. */
  const said = useRef<Utterance[]>([]);
  const [done, setDone] = useState<{ result: Result; said: Utterance[] } | null>(null);
  const step = steps[index];
  // The voices of the places ahead, in the order they come.
  useEffect(() => void prepare(plan.steps.map(({ sceneId }) => sceneId)), [plan]);

  // After one of the First steps, more of them is there for the asking.
  const basics = catalog.some((entry) => entry.level === 0 && entry.id === plan.talkId);
  if (done) return <Finished {...done} basics={basics} onAgain={onAgain} />;
  if (!step) return null;

  const next = () => {
    if (index + 1 < steps.length) return setIndex(index + 1);
    update((p) => recordPractice(p, { at: Date.now(), session: true }));
    setDone({ result: tally.current, said: said.current });
  };

  if (step.kind === 'talk') {
    return (
      <Talk
        key={index}
        id={step.sceneId}
        title={titleOf(step.sceneId)}
        twistId={step.twistId}
        back="/"
        onDone={(result) => {
          add(result);
          next();
        }}
      />
    );
  }

  const scene = plan.scenes.find((s) => s.id === step.sceneId);
  if (!scene) return null;
  const item = { scene, drill: step.drill, blind: step.blind };
  return (
    <div>
      {door && <Doorway id={step.sceneId} title="Today" onOpen={begin} />}
      <TopBar title="Today">
        <span className="pr-2 text-sm font-bold text-ink-soft">{step.why === 'review' ? 'Bringing it back' : `${step.why === 'new' ? 'New: ' : ''}${titleOf(step.sceneId)}`}</span>
      </TopBar>
      <main className="page-column space-y-4" data-step={index}>
        <Bar value={index / steps.length} label={`Step ${index + 1} of ${steps.length}`} />
        <Drill
          key={`${index}-${begun}`}
          ready={begun}
          item={item}
          last={index + 1 === steps.length}
          onResult={(outcome) => {
            mark(item, outcome);
            before.current = steps;
            if (outcome.success && outcome.spoken) said.current.push(step.drill.target);
            if (!outcome.success) setSteps(bringBack(steps, index));
          }}
          onMeant={() => {
            meant(item);
            setSteps(before.current);
          }}
          onNext={next}
        />
      </main>
    </div>
  );
}

function Finished({ result, said, basics, onAgain }: { result: Result; said: Utterance[]; basics: boolean; onAgain: () => void }) {
  const { progress, settings } = useGame();
  const [diaryAnswered] = useState(settings.voiceDiary !== undefined || settings.quietMode || !canRecord());
  const [now] = useState(() => Date.now());
  useEffect(() => {
    window.scrollTo(0, 0);
    chime('done');
  }, []);
  const tomorrow = now + 86_400_000;
  const talk = nextTalk(progress, scenarios, catalog, tomorrow);
  const twist = scenarios.find((s) => s.id === talk?.sceneId)?.twists.find((t) => t.id === talk?.twistId);
  // As many as a session has room for: the rest wait, and a pile is no way to say well done.
  const due = Math.min(MAX_REVIEWS, dueChunks(progress, tomorrow).length);
  const waits = result.hesitations;
  const wait = waits.length ? waits.reduce((a, b) => a + b, 0) / waits.length / 1000 : null;
  const days = streak(progress);

  return (
    <main className="page-column enter space-y-6 pt-[calc(2rem+var(--safe-top))] text-center">
      <Petals />
      <Koto mood="cheer" size={132} className="mx-auto" />
      <div>
        <Japanese text="{今日|きょう}もお{疲|つか}れさま！" className="block text-3xl leading-loose font-bold text-ai-ink" />
        <h1 className="text-xl font-bold">That’s today done</h1>
        <p className="text-ink-soft">
          {spokenToday(progress)} said out loud today{days > 1 && `, ${days} days running`}
        </p>
      </div>
      <dl className="grid grid-cols-3 gap-2">
        {[
          ['said aloud', String(result.spoken)],
          ['got across', `${result.right}/${result.total}`],
          ['to start talking', wait === null ? '–' : `${wait.toFixed(1)} s`],
        ].map(([label, value]) => (
          <div key={label} className="stat flex-col-reverse !gap-0 text-center">
            <dt className="text-xs text-ink-soft">{label}</dt>
            <dd className="text-2xl font-bold">{value}</dd>
          </div>
        ))}
      </dl>

      <HowItFelt />

      <ThenAndNow growth={growth(progress, now)} />

      {talk && (
        <section className="slip p-4 text-left">
          <h2 className="font-bold text-ai-ink">Tomorrow</h2>
          <p className="text-lg font-bold">
            {titleOf(talk.sceneId)}
            {talk.why === 'new' && ', for the first time'}
          </p>
          <p className="text-sm text-ink-soft">
            {twist?.briefing ?? `${catalog.find((entry) => entry.id === talk.sceneId)?.goal.replace(/\.$/, '')}.`}
            {due > 0 && ` And ${due} ${due === 1 ? 'phrase' : 'phrases'} to bring back.`}
          </p>
        </section>
      )}

      <DiaryMoment said={said} />
      {/* One question a visit. */}
      {diaryAnswered && <ReminderOffer />}

      <div className="space-y-3">
        <Button onClick={() => go('/')}>Done for today</Button>
        <Button kind="quiet" onClick={onAgain}>
          <Icon name={basics ? 'next' : 'repeat'} /> {basics ? 'Keep going: next step' : 'One more round, 4 min'}
        </Button>
      </div>

      {result.lines.length > 0 && (
        <section className="text-left">
          <h2 className="text-lg font-bold">Worth saying again</h2>
          <ul className="mt-2 space-y-3">
            {[...new Map(result.lines.map((entry) => [entry.line.jp, entry])).values()].map(({ line, said, note }) => (
              <li key={line.jp} className="slip p-4">
                {said && (
                  <p className="text-sm text-ink-soft">
                    You: <span lang="ja">{said}</span>
                  </p>
                )}
                <Japanese text={line.jp} className="text-xl leading-loose font-bold" />
                <Romaji text={line.jp} romaji={line.romaji} />
                <p className="text-sm text-ink-soft">{note ?? line.en}</p>
                <div className="mt-3">
                  <Replay line={line} />
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}
    </main>
  );
}
