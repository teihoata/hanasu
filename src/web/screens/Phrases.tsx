import { useEffect, useState } from 'react';
import { catalog } from '../../content/catalog.js';
import { findChunk, scenarios } from '../../content/index.js';
import { phrasebook, practice, search } from '../../core/phrases.js';
import { skillMastery } from '../../core/progress.js';
import { rubyToPlain } from '../../core/ruby.js';
import { shuffled } from '../../core/variation.js';
import type { Chunk, PracticeMode, Scenario, UserProgress } from '../../core/types.js';
import { Icon } from '../components/Icon.js';
import { Japanese, Romaji } from '../components/Japanese.js';
import { Koto } from '../components/Koto.js';
import { Button, Replay } from '../components/ui.js';
import { prepare } from '../game/recordings.js';
import { go, useGame } from '../game/state.js';
import { hush } from '../game/voice.js';
import { Drills, type DrillItem } from './Drill.js';

const skills: [PracticeMode, string][] = [
  ['listen', 'Hear'],
  ['form', 'Build'],
  ['speak', 'Say'],
];

/** In words, so that it doesn't rest on the length of a bar. */
function howGoing(progress: UserProgress, id: string, mode: PracticeMode): { value: number; word: string } {
  const value = skillMastery(progress, id, mode);
  const tried = !!progress.mastery[id]?.[mode];
  return { value, word: !tried ? 'Not yet' : value >= 1 ? 'Strong' : value >= 0.45 ? 'Growing' : 'Started' };
}

/** An English note with Japanese in it: the Japanese is marked as such. */
function Note({ text }: { text: string }) {
  return text
    .split(/([{}|〜\u3040-\u30ff\u4e00-\u9fff]+)/)
    .map((part, i) => (i % 2 ? <Japanese key={i} text={part} /> : part));
}

const bare = (text: string) => rubyToPlain(text).replace(/[\s\p{P}]/gu, '');

function Phrase({ chunk }: { chunk: Chunk }) {
  const { progress } = useGame();
  // The frame may have a gap, so what is played is a whole line.
  const line = findChunk(chunk.id)?.examples[0];
  const heading = `phrase-${chunk.id}`;
  return (
    <li className="slip space-y-2 p-4" aria-labelledby={heading}>
      <div>
        <h3 id={heading} className="text-2xl leading-loose font-bold">
          <Japanese text={chunk.frame} />
        </h3>
        <p className="font-bold">{chunk.meaning}</p>
      </div>
      {line && (
        <div>
          {bare(line.jp) !== bare(chunk.frame) && (
            <>
              <p className="text-sm font-bold text-ink-soft">For example</p>
              <Japanese text={line.jp} className="block text-lg leading-loose font-bold" />
            </>
          )}
          <Romaji text={line.jp} romaji={line.romaji} />
          {bare(line.jp) !== bare(chunk.frame) && <p className="text-sm text-ink-soft">{line.en}</p>}
          <div className="mt-2" role="group" aria-label={chunk.meaning}>
            <Replay line={line} />
          </div>
        </div>
      )}
      {chunk.usage && (
        <p className="text-sm">
          <Icon name="bulb" className="mr-1 text-ai-ink" />
          <Note text={chunk.usage} />
        </p>
      )}
      <dl className="grid grid-cols-3 gap-2 border-t border-thread pt-2">
        {skills.map(([mode, label]) => {
          const { value, word } = howGoing(progress, chunk.id, mode);
          return (
            <div key={mode} className="min-w-0">
              <dt className="text-sm font-bold">{label}</dt>
              <dd className="text-sm text-ink-soft">
                <span aria-hidden="true" className="mb-1 block h-2 overflow-hidden rounded-full bg-thread">
                  <span className="block h-full rounded-full bg-matcha-ink" style={{ width: `${value * 100}%` }} />
                </span>
                {word}
              </dd>
            </div>
          );
        })}
      </dl>
    </li>
  );
}

export function Phrases() {
  const { progress } = useGame();
  const [query, setQuery] = useState('');
  const all = phrasebook(progress, scenarios, catalog);
  const found = search(all, query);
  const count = found.reduce((sum, place) => sum + place.phrases.length, 0);
  const places = all.map((place) => place.id).join(' ');
  // Their voices are fetched while there is a connection, so that they play without one.
  useEffect(() => void prepare(places.split(' ').filter(Boolean)), [places]);
  useEffect(() => hush, []);

  return (
    <main className="page-column with-nav enter space-y-5 pt-[calc(1.25rem+var(--safe-top))]">
      <h1 className="text-2xl font-bold">Your phrases</h1>
      {!all.length ? (
        <section className="slip grid justify-items-center gap-3 p-5 text-center">
          <Koto mood="idle" size={104} />
          <h2 className="text-lg font-bold">Nothing here yet, and that’s fine</h2>
          <p>Every phrase you meet is kept here, so you can look up what to say. Today gets you the first ones.</p>
          <Button onClick={() => go('/today')}>Start with Today</Button>
        </section>
      ) : (
        <>
          <search>
            <label htmlFor="phrase-search" className="block font-bold">
              What do you want to say?
            </label>
            <input
              id="phrase-search"
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              onKeyDown={(event) => event.key === 'Enter' && event.currentTarget.blur()}
              enterKeyHint="search"
              autoComplete="off"
              autoCapitalize="off"
              aria-describedby="phrase-search-help"
              className="mt-1 min-h-12 w-full rounded-full border-2 border-thread bg-slip px-4 text-lg"
            />
            <p id="phrase-search-help" className="mt-1 text-sm text-ink-soft">
              Type English, romaji or Japanese.
            </p>
          </search>
          <p role="status" className="text-sm font-bold text-ai-ink empty:hidden">
            {query.trim() ? (count ? `${count} ${count === 1 ? 'phrase' : 'phrases'} found` : 'None of your phrases match that. Try one word, such as “please”.') : ''}
          </p>
          {found.map((place) => (
            <section key={place.id} aria-labelledby={`place-${place.id}`} className="space-y-3">
              <div>
                <h2 id={`place-${place.id}`} className="text-xl font-bold">
                  {place.title}
                </h2>
                <Japanese text={place.titleJp} className="text-sm leading-loose text-ink-soft" />
              </div>
              <Button kind="quiet" aria-label={`Practise these: ${place.title}`} onClick={() => go(`/phrases/${place.id}`)}>
                <Icon name="mic" /> Practise these
              </Button>
              <ul className="space-y-3">
                {place.phrases.map((chunk) => (
                  <Phrase key={chunk.id} chunk={chunk} />
                ))}
              </ul>
            </section>
          ))}
        </>
      )}
    </main>
  );
}

/** One place's situations to say its phrases in, saved as any other drill is. */
export function PhrasePractice({ scene, title }: { scene: Scenario; title: string }) {
  const { progress } = useGame();
  // Chosen once: answering must not change what is left.
  const [items] = useState<DrillItem[]>(() => shuffled(practice(progress, scene), Math.random).map((drill) => ({ scene, drill })));
  if (!items.length) return <Phrases />;
  return <Drills items={items} title={`${title} phrases`} back="/phrases" onward={{ label: 'Back to your phrases', path: '/phrases' }} />;
}
