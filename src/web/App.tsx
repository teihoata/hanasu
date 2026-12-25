import { useState } from 'react';
import { catalog } from '../content/catalog.js';
import { scenarios } from '../content/index.js';
import { Japanese } from './components/Japanese.js';

export function App() {
  const [furigana, setFurigana] = useState(true);

  return (
    <div data-furigana={furigana ? 'on' : 'off'}>
      <header>
        <div className="noren" lang="ja" aria-hidden="true">
          <span>は</span>
          <span>な</span>
          <span>す</span>
        </div>
        <div className="page-column !pb-0 pt-6">
          <h1 className="text-3xl font-bold">Hanasu</h1>
          <p className="mt-1 text-ink-soft">You know the words. Now say them to someone.</p>
        </div>
      </header>

      <main className="page-column pt-6">
        <FirstExchange furigana={furigana} onFurigana={setFurigana} />

        <h2 className="mt-10 text-xl font-bold">Places you’ll talk your way through</h2>
        <p className="mt-1 text-ink-soft">These scenes are being written now.</p>
        <ol className="mt-3 divide-y divide-thread border-y border-thread">
          {catalog.map((scene) => (
            <li key={scene.id} className="grid grid-cols-[1fr_auto] items-end gap-x-4 py-3">
              <div>
                <h3 className="font-bold">{scene.title}</h3>
                <p className="text-sm text-ink-soft">{scene.goal}</p>
              </div>
              <Japanese text={scene.titleJp} className="text-lg font-bold leading-loose text-ai-ink" />
            </li>
          ))}
        </ol>
      </main>
    </div>
  );
}

/** A taste of the game: the first thing a shop assistant says, and what people say back. */
function FirstExchange({ furigana, onFurigana }: { furigana: boolean; onFurigana: (on: boolean) => void }) {
  const [open, setOpen] = useState(false);
  const scene = scenarios.find((scenario) => scenario.id === 'konbini');
  const asked = scene?.turns.find((turn) => turn.id === scene.startTurnId);
  if (!scene || asked?.speaker !== 'partner') return null;
  const answer = scene.turns.find((turn) => turn.id === asked.next);
  if (answer?.speaker !== 'learner') return null;

  return (
    <section aria-labelledby="first-exchange" className="rounded-slip border border-thread bg-slip p-5">
      <div className="flex items-center justify-between gap-4">
        <h2 id="first-exchange" className="font-bold text-ai-ink">
          At the till
        </h2>
        <label className="flex min-h-11 items-center gap-2 text-sm">
          <input
            type="checkbox"
            className="size-5 accent-ai"
            checked={furigana}
            onChange={(event) => onFurigana(event.target.checked)}
          />
          Furigana
        </label>
      </div>

      <p className="spoken-line mt-1">
        <Japanese text={asked.line.jp} />
      </p>
      <p className="text-ink-soft">{asked.line.en}</p>

      {open ? (
        <ul className="mt-5 space-y-3">
          {answer.accepts.map((accepted) => (
            <li key={accepted.id} className="border-t border-thread pt-3">
              <Japanese text={accepted.utterance.jp} className="text-lg font-bold leading-loose" />
              <p className="text-sm text-ink-soft">{accepted.note ?? accepted.utterance.en}</p>
              <p
                className={`mt-2 w-fit rounded-full border px-3 py-0.5 text-sm ${
                  accepted.quality === 'natural' ? 'border-matcha bg-matcha text-matcha-ink' : 'border-thread text-ink-soft'
                }`}
              >
                {accepted.quality === 'natural' ? 'Sounds natural' : 'They’d understand'}
              </p>
            </li>
          ))}
        </ul>
      ) : (
        <>
          <p className="mt-5">Say your answer out loud first.</p>
          <button type="button" className="press mt-3 w-full bg-ai px-5 font-bold text-on-ai" onClick={() => setOpen(true)}>
            Show what people say
          </button>
        </>
      )}
    </section>
  );
}
