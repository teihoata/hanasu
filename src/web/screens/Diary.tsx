import { useState } from 'react';
import { phrases, showSpace, spaceUsed, type DiaryPhrase } from '../../core/diary.js';
import { localDate } from '../../core/progress.js';
import { DiaryRecorder, ThenBeside } from '../components/Diary.js';
import { Icon } from '../components/Icon.js';
import { Japanese, Romaji } from '../components/Japanese.js';
import { Koto } from '../components/Koto.js';
import { Button, Replay, TopBar } from '../components/ui.js';
import { removeTakes, useTakes } from '../game/diary.js';
import { showDate } from '../game/progress.js';
import { canRecord } from '../game/record.js';
import { useGame } from '../game/state.js';

/** Everything kept of her voice: to hear, to add to, and to delete. */
export function DiaryScreen() {
  const { settings } = useGame();
  const takes = useTakes();
  const [note, setNote] = useState('');
  if (!takes) return null;
  const kept = phrases(takes);
  const remove = async (ids: string[], question: string) => {
    if (!window.confirm(question)) return;
    try {
      await removeTakes(ids);
      setNote('Deleted.');
    } catch {
      setNote('That couldn’t be deleted. Try again.');
    }
  };

  return (
    <div className="enter">
      <TopBar title="Voice diary" back="/progress" />
      <main className="page-column with-nav space-y-5">
        <p role="status" className="text-sm font-bold text-ai-ink empty:hidden">
          {note}
        </p>
        {kept.length === 0 && (
          <section className="slip flex items-center gap-4 p-4">
            <Koto mood="idle" size={88} className="shrink-0" />
            <p>{settings.voiceDiary ? 'Nothing kept yet. After your next session you can record a phrase you’ve just said.' : 'Nothing is kept. You can turn the diary on in Settings.'}</p>
          </section>
        )}
        {kept.map((phrase) => (
          <Phrase key={phrase.line.jp} phrase={phrase} canAdd={!!settings.voiceDiary && canRecord()} onRemove={(ids, question) => void remove(ids, question)} />
        ))}
        {kept.length > 0 && (
          <section className="slip space-y-3 p-4">
            <p>
              <b>
                {takes.length} {takes.length === 1 ? 'recording' : 'recordings'}, {showSpace(spaceUsed(takes))}
              </b>
              <span className="block text-sm text-ink-soft">On this device only. They go into a saved copy of your progress only if you choose that.</span>
            </p>
            <Button kind="quiet" className="!text-base" onClick={() => void remove(takes.map((take) => take.id), 'Delete every recording? They can’t be brought back.')}>
              Delete all recordings
            </Button>
          </section>
        )}
      </main>
    </div>
  );
}

function Phrase({ phrase: { line, first, latest }, canAdd, onRemove }: { phrase: DiaryPhrase; canAdd: boolean; onRemove: (ids: string[], question: string) => void }) {
  const [adding, setAdding] = useState(false);
  return (
    <section className="slip space-y-3 p-4">
      {!adding && (
        <div>
          <Japanese text={line.jp} className="block text-xl leading-loose font-bold" />
          <Romaji text={line.jp} romaji={line.romaji} />
          <p className="text-sm text-ink-soft">{line.en}</p>
        </div>
      )}
      {adding ? (
        <>
          <DiaryRecorder line={line} onKept={() => setAdding(false)} />
          {latest && <p className="text-center text-sm text-ink-soft">This takes the place of your newest one. The first always stays.</p>}
          <button type="button" className="mx-auto flex min-h-11 items-center px-4 font-bold text-ink-soft" onClick={() => setAdding(false)}>
            Cancel
          </button>
        </>
      ) : (
        <>
          <ThenBeside first={first} latest={latest} />
          <div className="flex flex-wrap items-center gap-2">
            {canAdd && (
              <button type="button" className="chip" onClick={() => setAdding(true)}>
                <Icon name="mic" /> Say it again
              </button>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-2 text-sm text-ink-soft">
            The phone’s voice: <Replay line={line} />
          </div>
          <div className="flex flex-wrap gap-x-5 border-t border-dashed border-thread pt-1">
            {[first, ...(latest ? [latest] : [])].map((take) => {
              const which = `${take === first ? 'first' : 'newest'}, ${showDate(localDate(take.at))}`;
              return (
                <button key={take.id} type="button" className="min-h-11 text-sm font-bold text-ink-soft" onClick={() => onRemove([take.id], `Delete this recording (${which})? It can’t be brought back.`)}>
                  Delete {take === first ? 'first' : 'newest'}
                </button>
              );
            })}
          </div>
        </>
      )}
    </section>
  );
}
