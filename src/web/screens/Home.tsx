import { useState } from 'react';
import { catalog } from '../../content/catalog.js';
import { scenarios } from '../../content/index.js';
import { rubyToPlain } from '../../core/ruby.js';
import type { ScenarioSummary } from '../../core/types.js';
import { Avatar } from '../components/Avatar.js';
import { Backdrop } from '../components/Backdrop.js';
import { Icon } from '../components/Icon.js';
import { Japanese } from '../components/Japanese.js';
import { Koto, type KotoMood } from '../components/Koto.js';
import { Street } from '../components/Street.js';
import { Button, Ring, Seals } from '../components/ui.js';
import { isDue, mastery, spokenToday, streak } from '../game/progress.js';
import { go, useGame, useOnline } from '../game/state.js';
import { planToday } from '../game/today.js';
import { startLevel } from '../../core/today.js';

export const chapters: { level: ScenarioSummary['level']; title: string; jp: string; blurb: string }[] = [
  { level: 0, title: 'First steps', jp: '{一歩|いっぽ}', blurb: 'From nothing: one new thing at a time.' },
  { level: 1, title: 'Your neighbourhood', jp: '{近所|きんじょ}', blurb: 'Quick questions, short answers.' },
  { level: 2, title: 'Out in town', jp: '{町|まち}', blurb: 'Ask for things and follow the reply.' },
  { level: 3, title: 'People and places', jp: '{旅|たび}', blurb: 'Chat, make friends, travel.' },
  { level: 4, title: 'When it matters', jp: '{本番|ほんばん}', blurb: 'No gestures, no second chances.' },
];

/** What Koto says at the door: the hour, then how the day is going. */
function greeting(spoken: number, goal: number, days: number): { jp: string; en: string; mood: KotoMood } {
  if (spoken >= goal) return { jp: 'やったね！', en: `${spoken} sentences today. That’s your goal.`, mood: 'cheer' };
  if (spoken > 0) return { jp: 'いい{調子|ちょうし}！', en: `${goal - spoken} more to today’s goal.`, mood: 'happy' };
  const hour = new Date().getHours();
  const jp = hour >= 4 && hour < 11 ? 'おはよう！' : hour >= 11 && hour < 18 ? 'こんにちは！' : 'こんばんは！';
  return { jp, en: days ? 'Good to see you. Shall we talk?' : 'I’m Koto, a word spirit. I live on things said out loud.', mood: 'idle' };
}

export function Home() {
  const { progress, settings } = useGame();
  const online = useOnline();
  const spoken = spokenToday(progress);
  const run = streak(progress);
  const hello = greeting(spoken, settings.dailyGoalSentences, progress.days.length);
  const written = catalog.filter((entry) => scenarios.some((s) => s.id === entry.id));
  const [plan] = useState(() => planToday(progress, Date.now()));
  const next = written.find((entry) => entry.id === plan.talkId);
  // Someone who started further on finds the basics folded away, until she opens one.
  const past = startLevel(progress, catalog) > 0 && !catalog.some((entry) => entry.level === 0 && progress.scenarios[entry.id]);
  const agenda = [
    plan.reviews ? `${plan.reviews} ${plan.reviews === 1 ? 'phrase' : 'phrases'} to bring back` : '',
    next ? `${progress.scenarios[next.id] ? '' : 'new: '}${next.title}` : '',
  ]
    .filter(Boolean)
    .join(', then ')
    .replace(/^n/, 'N');

  return (
    <div className="home with-nav">
      <header>
        <h1 className="sr-only">Hanasu</h1>
        <div className="hero">
          <Street />
          <div className="noren" lang="ja" aria-hidden="true">
            <span>は</span>
            <span>な</span>
            <span>す</span>
          </div>
          <div className="absolute inset-x-5 bottom-6 z-1 mx-auto flex max-w-sm items-end gap-3">
            <Koto mood={hello.mood} size={112} className="shrink-0" />
            <p className="speech mb-6">
              <Japanese text={hello.jp} className="block text-xl leading-relaxed font-bold" />
              <span className="block text-sm text-ink-soft">{hello.en}</span>
            </p>
          </div>
        </div>
        <div className="page-column !pb-0">
          {!online && <p className="mb-3 w-fit rounded-full bg-matcha px-3 py-1 text-sm font-bold text-matcha-ink">Offline: everything still works</p>}
          <Button kind={plan.sessions ? 'quiet' : 'lamp'} className="min-h-18" onClick={() => go('/today')}>
            <Icon name={plan.sessions ? 'check' : 'mic'} size={28} className="shrink-0" />
            <span className="text-left leading-tight">
              <span className="block text-xl">{plan.sessions ? 'Today is done' : `Today · ${plan.minutes} min`}</span>
              <span className="block text-sm font-medium">{plan.sessions ? 'Fancy one more round? 4 min' : agenda}</span>
            </span>
          </Button>
          <div className="mt-3 grid grid-cols-2 gap-3">
            <a href="#/progress" className="stat">
              <Icon name={run ? 'flame' : 'sprout'} size={34} className="text-ai-ink" />
              <span>
                <b className="block text-xl leading-tight">{run}</b>
                <span className="text-sm text-ink-soft">day streak</span>
              </span>
            </a>
            <a href="#/progress" className="stat">
              <Ring value={spoken / settings.dailyGoalSentences} size={46}>
                <Icon name="talk" className="text-ai-ink" />
              </Ring>
              <span>
                <b className="block text-xl leading-tight">
                  {spoken}/{settings.dailyGoalSentences}
                </b>
                <span className="text-sm text-ink-soft">said today</span>
              </span>
            </a>
          </div>
        </div>
      </header>

      <main className="page-column pt-8">
        {chapters.map((chapter) => {
          const shops = (
            <ol className="street">
              {catalog
                .filter((entry) => entry.level === chapter.level)
                .map((entry) => (
                  <li key={entry.id}>
                    <Shop entry={entry} next={entry.id === next?.id} />
                  </li>
                ))}
            </ol>
          );
          return (
            <section key={chapter.level} data-chapter={chapter.level} aria-labelledby={`chapter-${chapter.level}`} className="mb-10">
              <div className="chapter">
                <div>
                  <p className="text-xs font-bold tracking-widest uppercase opacity-85">{chapter.level ? `Chapter ${chapter.level}` : past ? 'Optional' : 'Start here'}</p>
                  <h2 id={`chapter-${chapter.level}`} className="text-xl font-bold">
                    {chapter.title}
                  </h2>
                  <p className="text-sm opacity-95">{chapter.blurb}</p>
                </div>
                <Japanese text={chapter.jp} className="shrink-0 text-3xl leading-loose font-bold" />
              </div>
              {chapter.level === 0 && past ? (
                <details>
                  <summary className="slip mt-3 min-h-11 content-center p-4 font-bold text-ai-ink">Open the basics: eight very short scenes, whenever you like</summary>
                  {shops}
                </details>
              ) : (
                shops
              )}
            </section>
          );
        })}
      </main>
    </div>
  );
}

function Shop({ entry, next }: { entry: ScenarioSummary; next: boolean }) {
  const { progress } = useGame();
  const scene = scenarios.find((s) => s.id === entry.id);
  if (!scene) return null;
  const stamps = progress.scenarios[entry.id]?.stamps ?? 0;
  const known = mastery(progress, scene);
  return (
    <a className="shop" data-next={next} href={`#/scene/${entry.id}`}>
      <span className="shop-window block">
        <Backdrop id={entry.id} align="YMid" />
        <span className="shop-noren" lang="ja" aria-hidden="true">
          {Array.from(rubyToPlain(entry.titleJp), (char, i) => (
            <span key={i}>{char}</span>
          ))}
        </span>
        <Avatar id={entry.id} size={104} mood={stamps ? 'happy' : 'idle'} />
        {next && <span className="here">{stamps ? 'Today' : 'Next'}</span>}
      </span>
      <span className="flex items-center gap-3 px-4 py-3">
        <span className="min-w-0 flex-1">
          <span className="block text-lg leading-snug font-bold">{entry.title}</span>
          <Japanese text={entry.titleJp} className="sr-only" />
          <span className="block text-sm text-ink-soft">{entry.goal}</span>
          {isDue(progress, scene) && (
            <span className="mt-1 inline-flex items-center gap-1 text-sm font-bold text-ai-ink">
              <Icon name="repeat" size={16} /> Ready to review
            </span>
          )}
        </span>
        <span className="grid justify-items-end gap-2">
          <Seals stamps={stamps} />
          <span className="h-1.5 w-full overflow-hidden rounded-full bg-thread" aria-hidden="true">
            <span className="block h-full rounded-full bg-matcha-ink" style={{ width: `${known * 100}%` }} />
          </span>
        </span>
      </span>
    </a>
  );
}
