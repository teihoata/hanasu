import { Icon } from '../components/Icon.js';
import { useEffect } from 'react';
import type { Utterance } from '../../core/types.js';
import { Avatar } from '../components/Avatar.js';
import { Japanese, Romaji } from '../components/Japanese.js';
import { Button, Petals, Replay } from '../components/ui.js';
import { spokenToday, streak } from '../game/progress.js';
import { go, useGame } from '../game/state.js';
import { chime } from '../game/sound.js';
import type { ScenarioId } from '../../core/types.js';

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

export function Summary({ result, partner, onAgain }: { result: Result; partner: ScenarioId; onAgain: () => void }) {
  const { progress } = useGame();
  useEffect(() => {
    window.scrollTo(0, 0);
    chime('done');
  }, []);
  const wait = result.hesitations.length ? result.hesitations.reduce((a, b) => a + b, 0) / result.hesitations.length / 1000 : null;
  return (
    <main className="page-column space-y-5 pt-[max(2rem,env(safe-area-inset-top))] text-center">
      <Petals />
      <div className="pop flex justify-center">
        <Avatar id={partner} mood="happy" size={150} />
      </div>
      <div>
        <p lang="ja" className="text-2xl font-bold text-ai-ink">
          よくできました！
        </p>
        <h1 className="text-2xl font-bold">{result.title} done</h1>
      </div>
      <dl className="grid grid-cols-3 gap-2">
        {[
          ['Said aloud', String(result.spoken)],
          ['Landed', `${result.right}/${result.total}`],
          wait === null ? ['Day streak', String(streak(progress))] : ['To start talking', `${wait.toFixed(1)} s`],
        ].map(([label, value]) => (
          <div key={label} className="stat flex-col-reverse !gap-0 text-center">
            <dt className="text-xs text-ink-soft">{label}</dt>
            <dd className="text-2xl font-bold">{value}</dd>
          </div>
        ))}
      </dl>
      <p className="text-ink-soft">
        <Icon name="flame" /> {streak(progress)}-day streak · {spokenToday(progress)} sentences today
      </p>
      {result.lines.length > 0 && (
        <section className="text-left">
          <h2 className="text-lg font-bold">Look back</h2>
          <ul className="mt-2 space-y-3">
            {result.lines.map(({ line, said, note }, i) => (
              <li key={i} className="rounded-slip border border-thread bg-slip p-4">
                {said && (
                  <p className="text-sm text-ink-soft">
                    You: <span lang="ja">{said}</span>
                  </p>
                )}
                <Japanese text={line.jp} className="text-lg font-bold leading-loose" />
                <Romaji text={line.jp} romaji={line.romaji} />
                <p className="text-sm text-ink-soft">{note ?? line.en}</p>
                <div className="mt-2">
                  <Replay line={line} />
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}
      <Button onClick={() => go('/')}>Back to the street</Button>
      <Button kind="quiet" onClick={onAgain}>
        Go again
      </Button>
    </main>
  );
}
