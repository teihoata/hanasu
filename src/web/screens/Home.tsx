import { Icon } from '../components/Icon.js';
import { catalog } from '../../content/catalog.js';
import { scenarios } from '../../content/index.js';
import type { ScenarioSummary } from '../../core/types.js';
import { Avatar } from '../components/Avatar.js';
import { Japanese } from '../components/Japanese.js';
import { Ring } from '../components/ui.js';
import { isDue, mastery, spokenToday, streak } from '../game/progress.js';
import { go, useGame, useOnline } from '../game/state.js';
import { unlockVoice } from '../game/voice.js';

export const chapters: { level: ScenarioSummary['level']; title: string; jp: string; blurb: string }[] = [
  { level: 1, title: 'Your neighbourhood', jp: '{近所|きんじょ}', blurb: 'Quick questions, short answers.' },
  { level: 2, title: 'Out in town', jp: '{町|まち}', blurb: 'Ask for things and follow the reply.' },
  { level: 3, title: 'People and places', jp: '{旅|たび}', blurb: 'Chat, make friends, travel.' },
  { level: 4, title: 'When it matters', jp: '{本番|ほんばん}', blurb: 'No gestures, no second chances.' },
];

export function Home() {
  const { progress, settings } = useGame();
  const online = useOnline();
  const spoken = spokenToday(progress);
  const run = streak(progress);
  const written = catalog.filter((entry) => scenarios.some((s) => s.id === entry.id));
  const next = written.find((entry) => !progress.scenarios[entry.id]?.stamps) ?? written[0];

  return (
    <div>
      <header>
        <div className="noren" lang="ja" aria-hidden="true">
          <span>は</span>
          <span>な</span>
          <span>す</span>
        </div>
        <div className="page-column !pb-0 pt-4">
          <div className="flex items-center justify-between gap-3">
            <h1 className="text-3xl font-bold">Hanasu</h1>
            <a href="#/settings" aria-label="Settings" className="grid size-11 place-items-center rounded-full border-2 border-thread text-xl">
              <Icon name="gear" size={22} />
            </a>
          </div>
          {!online && <p className="mt-2 w-fit rounded-full bg-matcha px-3 py-1 text-sm text-matcha-ink">Offline: everything still works</p>}
          <div className="mt-3 grid grid-cols-2 gap-3">
            <div className="stat">
              <Icon name={run ? 'flame' : 'sprout'} size={34} className="text-ai-ink" />
              <span>
                <b className="block text-xl leading-tight">{run}</b>
                <span className="text-sm text-ink-soft">day streak</span>
              </span>
            </div>
            <div className="stat">
              <Ring value={spoken / settings.dailyGoalSentences} size={44}>
                <Icon name="talk" className="text-ai-ink" />
              </Ring>
              <span>
                <b className="block text-xl leading-tight">
                  {spoken}/{settings.dailyGoalSentences}
                </b>
                <span className="text-sm text-ink-soft">said today</span>
              </span>
            </div>
          </div>
          <button
            type="button"
            className="press mt-4 flex w-full items-center justify-center gap-3 bg-ai px-5 py-3 text-lg font-bold text-on-ai"
            onClick={() => {
              unlockVoice();
              go('/quick');
            }}
          >
            <Icon name="mic" size={24} /> Speak for 3 mins
          </button>
        </div>
      </header>

      <main className="page-column pt-8">
        {chapters.map((chapter, c) => {
          const stops = catalog.filter((entry) => entry.level === chapter.level);
          return (
            <section key={chapter.level} aria-labelledby={`chapter-${chapter.level}`} className="mb-6">
              <div className="chapter">
                <div>
                  <p className="text-xs font-bold tracking-widest uppercase opacity-80">Chapter {c + 1}</p>
                  <h2 id={`chapter-${chapter.level}`} className="text-xl font-bold">
                    {chapter.title}
                  </h2>
                  <p className="text-sm opacity-90">{chapter.blurb}</p>
                </div>
                <Japanese text={chapter.jp} className="text-2xl font-bold leading-loose" />
              </div>
              <ol className="path">
                {stops.map((entry, i) => {
                  const scene = scenarios.find((s) => s.id === entry.id);
                  const stamps = progress.scenarios[entry.id]?.stamps ?? 0;
                  const body = (
                    <>
                      <span className="relative">
                        <Ring value={scene ? mastery(progress, scene) : 0}>
                          <span className={scene ? '' : 'opacity-40 grayscale'}>
                            <Avatar id={entry.id} size={56} mood={stamps ? 'happy' : 'idle'} />
                          </span>
                        </Ring>
                        {entry.id === next?.id && <span className="here">Next</span>}
                      </span>
                      <span className="min-w-0 flex-1">
                        <Japanese text={entry.titleJp} className="block font-bold leading-loose text-ai-ink" />
                        <span className="block font-bold">{entry.title}</span>
                        <span className="block text-sm text-ink-soft">{scene ? entry.goal : 'Opening soon'}</span>
                        {scene && (
                          <span className="mt-1 flex items-center gap-1" aria-label={`${stamps} of 3 stamps`} role="img">
                            {[1, 2, 3].map((n) => (
                              <span key={n} className="seal" data-on={stamps >= n}>
                                済
                              </span>
                            ))}
                            {isDue(progress, scene) && <span className="ml-2 text-xs font-bold text-ai-ink">Review due</span>}
                          </span>
                        )}
                      </span>
                    </>
                  );
                  return (
                    <li key={entry.id} style={{ marginLeft: `${[0, 2.5, 1.25][i % 3]}rem` }}>
                      {scene ? (
                        <a className="stop" href={`#/scene/${entry.id}`}>
                          {body}
                        </a>
                      ) : (
                        <span className="stop" aria-disabled="true">
                          {body}
                        </span>
                      )}
                    </li>
                  );
                })}
              </ol>
            </section>
          );
        })}
      </main>
    </div>
  );
}
