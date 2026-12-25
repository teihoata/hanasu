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
  const { set, update } = useGame();
  const [index, setIndex] = useState(-1);
  const [tried, setTried] = useState<Tried[]>([]);
  const { tally, mark, meant } = useTally('First words');
  const answered = useRef<Tried['outcome']>('skipped');
  const over = index >= situations.length || enough(tried);
  const level = placeLevel(tried);
  // Braces: newer browsers return a promise from scrolling, which React would take for a cleanup.
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [index]);

  const place = (to: 1 | 2 | 3 | 4) => update((p) => ({ ...p, placement: { at: Date.now(), level: to } }));
  const leave = (to: string) => {
    onLeave();
    go(to);
  };

  if (index === -1) {
    return (
      <main className="page-column enter flex min-h-dvh flex-col justify-center gap-6 text-center">
        <Koto mood="happy" size={150} className="mx-auto" />
        <div>
          <Japanese text="{話|はな}しましょう！" className="block text-4xl leading-loose font-bold text-ai-ink" />
          <h1 className="text-2xl leading-snug font-bold text-balance">You know more Japanese than you can say. Let’s fix that.</h1>
          <p className="mt-3 text-ink-soft">I’m Koto. I’ll put you in a few everyday moments, and you say what you’d say. Two minutes, and I’ll know where to start. Nobody else is listening.</p>
        </div>
        <div className="space-y-3">
          <Button kind="lamp" className="min-h-16 text-xl" onClick={() => setIndex(0)}>
            <Icon name="mic" size={26} /> Start talking
          </Button>
          <Button
            kind="quiet"
            onClick={() => {
              set({ quietMode: true });
              setIndex(0);
            }}
          >
            <Icon name="keyboard" /> I can’t speak just now
          </Button>
          <button
            type="button"
            className="mx-auto flex min-h-11 items-center px-4 font-bold text-ink-soft"
            onClick={() => {
              place(1);
              leave('/');
            }}
          >
            Skip, start from the beginning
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
        last={false}
        skip="I don’t know this one yet"
        item={item}
        onResult={(outcome) => {
          answered.current = outcome.outcome;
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
        <p className="text-xl font-bold text-ai-ink">{chapter?.title}</p>
        <p className="text-sm text-ink-soft">First stop: {first?.title}. Everything else is open too.</p>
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
