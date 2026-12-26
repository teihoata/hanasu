import { useRef, useState } from 'react';
import { Capacitor } from '@capacitor/core';
import { catalog } from '../../content/catalog.js';
import { startLevel } from '../../core/today.js';
import { scenarios } from '../../content/index.js';
import { dueChunks, exportProgress, growth, localDate, type Growth, parseProgress, sentencesSpoken, skillMastery, streak as runs } from '../../core/progress.js';
import { copyParts, showSpace, spaceUsed, takesIn } from '../../core/diary.js';
import type { PracticeMode } from '../../core/types.js';
import { Avatar } from '../components/Avatar.js';
import { Icon } from '../components/Icon.js';
import { Koto } from '../components/Koto.js';
import { Bar, Button, Seals } from '../components/ui.js';
import { shareCopy } from '../game/copy.js';
import { restoreTakes, useTakes } from '../game/diary.js';
import { showDate } from '../game/progress.js';
import { go, useGame } from '../game/state.js';

const skills: { mode: PracticeMode; label: string; help: string }[] = [
  { mode: 'listen', label: 'Hear it', help: 'You catch it at speed' },
  { mode: 'form', label: 'Build it', help: 'You can put it together' },
  { mode: 'speak', label: 'Say it', help: 'It comes out unprompted' },
];

const seconds = (ms: number | null) => (ms === null ? '–' : `${(ms / 1000).toFixed(1)} s`);

/** Her first week beside the last seven days: the change she can feel, in three numbers. */
export function ThenAndNow({ growth: { first, now, comparable, comparableFrom } }: { growth: Growth }) {
  const rows = [
    ['Seconds before you start speaking', seconds(first.hesitationMs), seconds(now.hesitationMs)],
    ['Sentences aloud on a day you practise', first.perDay, now.perDay],
    ['Phrases you can say without help', first.phrases, now.phrases],
  ] as const;
  return (
    <section className="slip p-4 text-left">
      <h2 className="font-bold">{comparable ? 'Then and now' : 'Your first week'}</h2>
      <table className="mt-1 w-full">
        {comparable && (
          <thead>
            <tr className="text-right text-xs text-ink-soft">
              <td />
              <th scope="col" className="pl-3 font-bold">
                First week
              </th>
              <th scope="col" className="pl-3 font-bold">
                Now
              </th>
            </tr>
          </thead>
        )}
        <tbody>
          {rows.map(([label, then, today]) => (
            <tr key={label} className="border-t border-thread first:border-0">
              <th scope="row" className="py-2 text-left text-sm font-medium">
                {label}
              </th>
              {comparable && <td className="pl-3 text-right text-lg whitespace-nowrap text-ink-soft">{then}</td>}
              <td className="pl-3 text-right text-xl font-bold whitespace-nowrap text-ai-ink">{today}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {!comparable && <p className="mt-1 text-sm text-ink-soft">From {showDate(comparableFrom)} you’ll see these beside your first week.</p>}
    </section>
  );
}

export function ProgressScreen() {
  const { progress, settings, update } = useGame();
  const [now] = useState(() => Date.now());
  const [note, setNote] = useState('');
  const takes = useTakes() ?? [];
  const [withVoice, setWithVoice] = useState(false);
  const [saving, setSaving] = useState(false);
  const picker = useRef<HTMLInputElement>(null);
  const run = runs(progress, now);
  const total = sentencesSpoken(progress);
  const minutes = Math.round(progress.days.reduce((sum, day) => sum + day.practiceMs, 0) / 60_000);
  const chunks = scenarios.flatMap((scene) => scene.introduces.map((chunk) => chunk.id));
  const due = dueChunks(progress, now).length;
  // Past the beginners' chapter, its stamps go at the end of the book.
  const pastBasics = startLevel(progress, catalog) > 0;

  const week = Array.from({ length: 7 }, (_, i) => {
    const day = new Date(now);
    day.setDate(day.getDate() - 6 + i);
    const date = localDate(day.getTime());
    return { date, name: day.toLocaleDateString('en-NZ', { weekday: 'short' }), said: progress.days.find((d) => d.date === date)?.sentencesSpoken ?? 0 };
  });
  const most = Math.max(settings.dailyGoalSentences, ...week.map((day) => day.said));

  const parts = () => (withVoice ? copyParts(progress, takes) : [exportProgress(progress)]);
  const name = `hanasu-${localDate(now)}.json`;
  const saveFromWeb = async () => {
    const copy = new File(parts(), name, { type: 'application/json' });
    if (navigator.canShare?.({ files: [copy] })) await navigator.share({ files: [copy] });
    else {
      const link = document.createElement('a');
      link.href = URL.createObjectURL(copy);
      link.download = copy.name;
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 10_000);
    }
    setNote('Saved a copy.');
  };
  const saveFromApp = async () => {
    if (!(await shareCopy(name, parts()))) return;
    // Android doesn't say whether the app she picked really kept it.
    setNote(Capacitor.getPlatform() === 'android' ? 'Your copy was handed on. Check that it arrived where you sent it.' : 'Saved a copy.');
  };
  const save = async () => {
    setSaving(true);
    setNote('');
    try {
      await (Capacitor.isNativePlatform() ? saveFromApp() : saveFromWeb());
    } catch (error) {
      // Closing the share sheet is not a problem.
      if (!(error instanceof DOMException && error.name === 'AbortError')) setNote('That didn’t save. Try again.');
    } finally {
      setSaving(false);
    }
  };
  const restore = async (chosen: File | undefined) => {
    if (!chosen) return;
    try {
      // Far more than a copy with every recording: not worth opening, and it could stall the phone.
      if (chosen.size > 50_000_000) throw new Error('Too big');
      const text = await chosen.text();
      const saved = parseProgress(text);
      const voices = takesIn(text);
      if (!window.confirm(`Replace what’s on this phone with the copy that has ${sentencesSpoken(saved)} sentences?`)) return;
      // Whether to be reminded belongs to this phone, and so does its permission.
      update((p) => ({ ...saved, settings: { ...saved.settings, reminder: p.settings.reminder } }));
      const back = await restoreTakes(voices).then(
        () => true,
        () => false,
      );
      setNote(!back ? 'Your progress is back, but there was no room for the recordings.' : voices.length ? 'Your progress and recordings are back.' : 'Your progress is back.');
    } catch {
      setNote('That isn’t a Hanasu progress file. Nothing was changed.');
    }
  };

  return (
    <main className="page-column with-nav enter space-y-6 pt-[calc(1.25rem+var(--safe-top))]">
      <h1 className="text-2xl font-bold">Your progress</h1>

      <section className="slip flex items-center gap-4 p-4">
        <Koto mood={total ? 'happy' : 'idle'} size={104} className="shrink-0" />
        <div>
          <p className="text-5xl leading-none font-bold text-ai-ink">{total}</p>
          <p className="mt-1 font-bold">{total === 1 ? 'sentence said out loud' : 'sentences said out loud'}</p>
          <p className="text-sm text-ink-soft">{total ? `Since ${showDate(localDate(progress.createdAt))}` : 'The first one is the hardest.'}</p>
        </div>
      </section>

      <dl className="grid grid-cols-3 gap-2">
        {[
          ['day streak', run.current],
          ['longest', run.longest],
          ['minutes', minutes],
        ].map(([label, value]) => (
          <div key={label} className="stat flex-col-reverse !gap-0 text-center">
            <dt className="text-sm text-ink-soft">{label}</dt>
            <dd className="text-2xl font-bold">{value}</dd>
          </div>
        ))}
      </dl>

      <ThenAndNow growth={growth(progress, now)} />

      {(settings.voiceDiary || takes.length > 0) && (
        <a href="#/diary" className="slip flex items-center gap-3 p-4">
          <Icon name="mic" size={26} className="text-ai-ink" />
          <span className="flex-1">
            <b className="block">Voice diary</b>
            <span className="text-sm text-ink-soft">{takes.length ? 'Hear your first time beside your newest' : 'Your first recording comes after your next session'}</span>
          </span>
          <Icon name="next" />
        </a>
      )}

      <section>
        <h2 className="text-lg font-bold">This week</h2>
        <ol className="slip mt-2 grid grid-cols-7 gap-2 p-4">
          {week.map((day) => (
            <li key={day.date} className="grid justify-items-center gap-1 text-xs font-bold" aria-label={`${showDate(day.date)}: ${day.said} said`}>
              <span className={day.said ? '' : 'text-ink-soft'}>{day.said}</span>
              <span className="flex h-24 w-full max-w-9 items-end overflow-hidden rounded-lg bg-paper">
                <span
                  className={`w-full rounded-lg ${day.said >= settings.dailyGoalSentences ? 'bg-matcha-ink' : 'bg-lamp'}`}
                  style={{ height: day.said ? `${Math.max(8, (day.said / most) * 100)}%` : 0 }}
                />
              </span>
              <span className="text-ink-soft">{day.name}</span>
            </li>
          ))}
        </ol>
        <p className="mt-2 text-sm text-ink-soft">Green days reached your goal of {settings.dailyGoalSentences}. One day off never breaks a streak.</p>
      </section>

      <section>
        <h2 className="text-lg font-bold">{chunks.length} phrases, three ways</h2>
        <div className="slip mt-2 space-y-4 p-4">
          {skills.map(({ mode, label, help }) => {
            const known = chunks.reduce((sum, id) => sum + skillMastery(progress, id, mode), 0) / chunks.length;
            const met = chunks.filter((id) => progress.mastery[id]?.[mode]?.successes).length;
            return (
              <div key={mode}>
                <p className="mb-1.5 flex items-baseline justify-between gap-2">
                  <span>
                    <b>{label}</b> <span className="text-sm text-ink-soft">{help}</span>
                  </span>
                  <span className="text-sm font-bold">{met}</span>
                </p>
                <Bar value={known} label={label} />
              </div>
            );
          })}
          {due > 0 && (
            <Button kind="lamp" onClick={() => go('/today')}>
              <Icon name="repeat" /> Review {due} {due === 1 ? 'phrase' : 'phrases'}
            </Button>
          )}
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold">Stamp book</h2>
        <ul className="mt-2 grid grid-cols-2 gap-3 sm:grid-cols-3">
          {[...catalog].sort((a, b) => Number(!a.level && pastBasics) - Number(!b.level && pastBasics)).map((entry) => {
            const stamps = progress.scenarios[entry.id]?.stamps ?? 0;
            return (
              <li key={entry.id}>
                <a href={`#/scene/${entry.id}`} className="slip grid h-full justify-items-center gap-1.5 px-2 pt-2 pb-3 text-center">
                  <Avatar id={entry.id} size={64} mood={stamps ? 'happy' : 'idle'} />
                  <span className="text-sm leading-tight font-bold">{entry.title}</span>
                  <span className="mt-auto">
                    <Seals stamps={stamps} />
                  </span>
                </a>
              </li>
            );
          })}
        </ul>
        <p className="mt-2 text-sm text-ink-soft">
          <span lang="ja">済</span> finished, <span lang="ja">良</span> with no hints, <span lang="ja">極</span> the twist with no hints.
        </p>
      </section>

      <section className="slip space-y-3 p-4">
        <h2 className="font-bold">Keep a copy</h2>
        <p className="text-sm text-ink-soft">Everything stays on this phone. Save a copy before you change phones, or if you use Safari without adding Hanasu to your home screen.</p>
        {takes.length > 0 && (
          <label className="flex min-h-11 items-center justify-between gap-4 text-sm">
            <span>
              <b className="block">Put my voice recordings in the copy</b>
              <span className="text-ink-soft">{showSpace(spaceUsed(takes))}. Anyone with the file could hear them</span>
            </span>
            <input type="checkbox" role="switch" className="switch" checked={withVoice} onChange={(event) => setWithVoice(event.target.checked)} />
          </label>
        )}
        <div className="grid grid-cols-2 gap-3">
          <Button kind="quiet" className="!px-2 !text-base" disabled={saving} onClick={() => void save()}>
            <Icon name="save" /> Save a copy
          </Button>
          <Button kind="quiet" className="!px-2 !text-base" onClick={() => picker.current?.click()}>
            <Icon name="open" /> Restore
          </Button>
        </div>
        <input
          ref={picker}
          type="file"
          // Android greys out a copy that mail or a drive has labelled as some other kind of file.
          accept={Capacitor.getPlatform() === 'android' ? undefined : 'application/json,.json'}
          className="hidden"
          aria-label="Progress file"
          onChange={(event) => {
            void restore(event.target.files?.[0]);
            event.target.value = '';
          }}
        />
        <p role="status" className="text-sm font-bold text-ai-ink empty:hidden">
          {note}
        </p>
      </section>
    </main>
  );
}
