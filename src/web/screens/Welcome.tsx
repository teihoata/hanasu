import { useEffect, useRef, useState } from 'react';
import { catalog } from '../../content/catalog.js';
import { scenarios } from '../../content/index.js';
import { situations } from '../../content/welcome.js';
import { enough, path, placeLevel, type Tried } from '../../core/today.js';
import { Icon } from '../components/Icon.js';
import { Japanese } from '../components/Japanese.js';
import { Koto } from '../components/Koto.js';
import { NameField } from '../components/NameField.js';
import { Bar, Button } from '../components/ui.js';
import { chime } from '../game/sound.js';
import { go, useGame } from '../game/state.js';
import { Drill, useTally } from './Drill.js';
import { chapters } from './Home.js';

/**
 * The first visit. A few things people would really say to her, answered out loud, and where they
 * stop coming out is where she starts. No quiz, no form, and she is speaking within half a minute.
 */
export function Welcome({ onLeave }: { onLeave: () => void }) {
  const { set, update, settings } = useGame();
  const [index, setIndex] = useState(-1);
  /** Whether a moment can be peeked at: not when she asked to be tested. */
  const [test, setTest] = useState<'offer' | 'bare'>('offer');
  const [tried, setTried] = useState<Tried[]>([]);
  const { tally, mark, meant } = useTally('First words');
  const answered = useRef<Tried['outcome']>('skipped');
  const over = index >= situations.length || enough(tried);
  const level = placeLevel(tried);
  // Braces: newer browsers return a promise from scrolling, which React would take for a cleanup.
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [index]);

  const place = (to: 0 | 1 | 2 | 3 | 4) => update((p) => ({ ...p, placement: { at: Date.now(), level: to } }));
  const leave = (to: string) => {
    onLeave();
    go(to);
  };

  if (index === -1) {
    const begin = (kind: 'offer' | 'bare') => {
      setTest(kind);
      setIndex(0);
    };
    return (
      <main className="page-column enter flex min-h-dvh flex-col justify-center gap-6 text-center">
        <Koto mood="happy" size={130} className="mx-auto" />
        <div>
          <Japanese text="{話|はな}しましょう！" className="block text-4xl leading-loose font-bold text-ai-ink" />
          <h1 className="text-2xl leading-snug font-bold text-balance">Hi, I’m Koto. Where are you with speaking?</h1>
          <p className="mt-3 text-ink-soft">Pick whichever sounds like you. Nothing is scored, and you can change your mind later.</p>
        </div>
        <div className="space-y-3">
          <Start
            kind="lamp"
            title="I’m still learning the basics"
            note="No test. I show you what to say, then you say it."
            onClick={() => {
              place(0);
              leave('/today');
            }}
          />
          <Start title="I know phrases but freeze" note="A few everyday moments. Peek at the answer whenever you like." onClick={() => begin('offer')} />
          <Start title="Test me" note="The same moments, with no peeking." onClick={() => begin('bare')} />
          <button
            type="button"
            aria-pressed={settings.quietMode}
            className="chip mx-auto flex"
            onClick={() => set({ quietMode: !settings.quietMode })}
          >
            <Icon name={settings.quietMode ? 'check' : 'keyboard'} /> I can’t speak just now
          </button>
        </div>
      </main>
    );
  }

  if (over) return <Placed level={level} spoken={tally.current.spoken} right={tried.filter((t) => t.outcome === 'natural' || t.outcome === 'understood').length} onPlace={() => place(level)} onLeave={leave} />;

  const now = situations[index];
  const scene = scenarios.find((s) => s.id === now?.sceneId);
  if (!now || !scene) return null;
  const item = { scene, drill: now.drill };
  return (
    <main className="page-column space-y-4 pt-[calc(1.25rem+var(--safe-top))]">
      <Bar value={index / situations.length} label={`Moment ${index + 1} of ${situations.length}`} />
      <Drill
        key={index}
        ready
        calm
        test={test}
        last={false}
        skip="I don’t know this one yet"
        item={item}
        onResult={(outcome) => {
          // Peeked at: no harm, but it says nothing about where to start.
          answered.current = outcome.help?.shown ? 'skipped' : outcome.outcome;
          mark(item, outcome);
        }}
        onMeant={() => {
          answered.current = 'understood';
          meant(item);
        }}
        onNext={() => {
          setTried([...tried, { level: now.level, outcome: answered.current }]);
          answered.current = 'skipped';
          setIndex(index + 1);
        }}
      />
    </main>
  );
}

function Start({ title, note, onClick, kind = 'quiet' }: { title: string; note: string; onClick: () => void; kind?: 'quiet' | 'lamp' }) {
  return (
    <Button kind={kind} className="min-h-18 flex-col !gap-0.5 py-3" onClick={onClick}>
      <span className="text-xl">{title}</span>
      <span className="text-sm font-medium">{note}</span>
    </Button>
  );
}

function Placed({ level, spoken, right, onPlace, onLeave }: { level: 1 | 2 | 3 | 4; spoken: number; right: number; onPlace: () => void; onLeave: (to: string) => void }) {
  const chapter = chapters.find((c) => c.level === level);
  const first = catalog.find((entry) => entry.id === path(catalog, level)[0]);
  useEffect(() => {
    chime('done');
    onPlace();
    // Once, when it opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <main className="page-column enter space-y-6 pt-[calc(2rem+var(--safe-top))] text-center">
      <Koto mood="cheer" size={132} className="mx-auto" />
      <div>
        <h1 className="text-2xl font-bold text-balance">{right ? 'You’re already talking' : 'Everyone starts here'}</h1>
        <p className="mt-2 text-ink-soft">
          {right
            ? `You got ${right} ${right === 1 ? 'thing' : 'things'} across${spoken ? ', out loud' : ''}. The ones that didn’t come out are what we’ll work on.`
            : 'Knowing words and saying them are two different skills. We’ll start with the shortest answers there are.'}
        </p>
      </div>
      <section className="slip p-4">
        <p className="text-sm font-bold text-ink-soft">Your path starts at</p>
        <p className="text-xl font-bold text-ai-ink">{chapter?.title ?? 'The basics'}</p>
        <p className="text-sm text-ink-soft">First stop: {first?.title}. Everything else is open too.</p>
        <p className="mt-2 text-sm text-ink-soft">I’ll show you what to say first. Change that in Settings any time.</p>
      </section>
      <section className="slip p-4">
        <NameField />
      </section>
      <div className="space-y-3">
        <Button kind="lamp" className="min-h-16 text-xl" onClick={() => onLeave('/today')}>
          <Icon name="mic" size={26} /> Start today’s session
        </Button>
        <Button kind="quiet" onClick={() => onLeave('/')}>
          Look around first
        </Button>
      </div>
    </main>
  );
}
