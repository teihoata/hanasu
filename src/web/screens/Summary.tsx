import { useEffect } from 'react';
import type { ScenarioId, Utterance } from '../../core/types.js';
import { Avatar } from '../components/Avatar.js';
import { Icon } from '../components/Icon.js';
import { Japanese, Romaji } from '../components/Japanese.js';
import { Koto } from '../components/Koto.js';
import { Button, Petals, Replay, Seals } from '../components/ui.js';
import { spokenToday, streak } from '../game/progress.js';
import { chime } from '../game/sound.js';
import { go, useGame } from '../game/state.js';

export interface Result {
  title: string;
  /** Sentences said aloud this run. */
  spoken: number;
  right: number;
  total: number;
  hesitations: number[];
  /** What to hear and say again, beside what was said. */
  lines: { line: Utterance; said?: string; note?: string }[];
}

export function Summary({
  result,
  partner,
  stampsBefore,
  onward,
  onAgain,
}: {
  result: Result;
  partner: ScenarioId;
  /** After a scene: the stamps it had, so the new ones can come down. */
  stampsBefore?: number;
  /** The natural next thing, when there is one. */
  onward?: { label: string; path: string };
  onAgain: () => void;
}) {
  const { progress } = useGame();
  const stamps = progress.scenarios[partner]?.stamps ?? 0;
  const earned = stampsBefore === undefined ? 0 : stamps - stampsBefore;
  const played = result.total > 0;
  useEffect(() => {
    window.scrollTo(0, 0);
    if (!played) return;
    chime('done');
    for (let i = 0; i < earned; i++) chime('stamp', 0.75 + i * 0.35);
    // Once, when it opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const wait = result.hesitations.length ? result.hesitations.reduce((a, b) => a + b, 0) / result.hesitations.length / 1000 : null;
  const days = streak(progress);
  return (
    <main className="page-column enter space-y-6 pt-[calc(2rem+var(--safe-top))] text-center">
      {played && <Petals />}
      <div className="flex items-end justify-center">
        <Avatar id={partner} mood={played ? 'happy' : 'idle'} size={150} />
        <Koto mood={played ? 'cheer' : 'idle'} size={92} className="-ml-3" />
      </div>
      <div>
        <Japanese text={played ? 'よくできました！' : 'またね！'} className="block text-3xl font-bold text-ai-ink" />
        <h1 className="mt-1 text-xl font-bold">{played ? `${result.title} done` : 'Nothing to mark this time'}</h1>
      </div>
      {stampsBefore !== undefined && (
        <div className="grid justify-items-center gap-2">
          <Seals stamps={stamps} fresh={stampsBefore} size="!size-14 !text-2xl !rounded-2xl" />
          <p className="text-sm text-ink-soft">
            {stamps === 3 ? 'All three stamps. This place knows you now.' : stamps === 2 ? 'Next stamp: the twist, with no hints.' : 'Next stamp: the scene with no hints.'}
          </p>
        </div>
      )}
      {played && (
        <dl className="grid grid-cols-3 gap-2">
          {[
            ['said aloud', String(result.spoken)],
            ['got across', `${result.right}/${result.total}`],
            wait === null ? ['day streak', String(days)] : ['to start talking', `${wait.toFixed(1)} s`],
          ].map(([label, value]) => (
            <div key={label} className="stat flex-col-reverse !gap-0 text-center">
              <dt className="text-xs text-ink-soft">{label}</dt>
              <dd className="text-2xl font-bold">{value}</dd>
            </div>
          ))}
        </dl>
      )}
      <p className="text-ink-soft">
        <Icon name="flame" /> {days}-day streak, {spokenToday(progress)} said today
      </p>
      <div className="space-y-3">
        {onward && (
          <Button kind="lamp" onClick={() => go(onward.path)}>
            {onward.label} <Icon name="next" />
          </Button>
        )}
        <Button kind={onward ? 'quiet' : 'main'} onClick={() => go('/')}>
          Back to the street
        </Button>
        <Button kind="quiet" onClick={onAgain}>
          Go again
        </Button>
      </div>
      {result.lines.length > 0 && (
        <section className="text-left">
          <h2 className="text-lg font-bold">Worth saying again</h2>
          <ul className="mt-2 space-y-3">
            {result.lines.map(({ line, said, note }, i) => (
              <li key={i} className="slip p-4">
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
