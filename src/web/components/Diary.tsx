import { useEffect, useState } from 'react';
import { diaryMoment, MAX_TAKE_MS, type DiaryPhrase, type Take } from '../../core/diary.js';
import { localDate } from '../../core/progress.js';
import type { Utterance } from '../../core/types.js';
import { keepTake, playSound, playTake, stopTakes, useTakes } from '../game/diary.js';
import { showDate } from '../game/progress.js';
import { canRecord, useRecorder, type Recorded } from '../game/record.js';
import { useGame } from '../game/state.js';
import { Levels } from './AnswerPad.js';
import { Icon } from './Icon.js';
import { Japanese, Romaji } from './Japanese.js';
import { Koto } from './Koto.js';
import { Button } from './ui.js';

/** What she is agreeing to, in the same words wherever she is asked. */
export function DiaryPromise() {
  return (
    <ul className="list-disc space-y-1 pl-5 text-sm text-ink-soft">
      <li>After a session you can record one phrase. Weeks later, hear the first time beside the newest.</li>
      <li>Recordings stay on this device. They are never uploaded, and nobody marks them.</li>
      <li>At most five phrases, two recordings of each. Delete one or all whenever you like.</li>
    </ul>
  );
}

const sameDay = (a: number, b: number) => localDate(a) === localDate(b);

const dayOf = (at: number) => (sameDay(at, Date.now()) ? 'Today' : showDate(localDate(at)));

/** Her first time and her newest, side by side, and one after the other. */
export function ThenBeside({ first, latest }: { first: Take; latest?: Take }) {
  const [playing, setPlaying] = useState('');
  const [failed, setFailed] = useState(false);
  useEffect(() => stopTakes, []);
  const play = async (take: Take) => {
    if (playing === take.id) {
      stopTakes();
      return false;
    }
    setPlaying(take.id);
    const how = await playTake(take);
    setFailed(how === 'failed');
    setPlaying((now) => (now === take.id ? '' : now));
    return how === 'whole';
  };
  const takes = latest ? [first, latest] : [first];
  return (
    <div className="space-y-2">
      <div className="grid grid-cols-2 gap-2">
        {takes.map((take, i) => (
          <button key={take.id} type="button" className="chip !h-auto !flex-col !gap-0 !rounded-slip py-2" data-on={playing === take.id} onClick={() => void play(take)}>
            <span className="flex items-center gap-2">
              <Icon name={playing === take.id ? 'stop' : 'play'} size={16} /> {i ? 'Newest' : 'First time'}
            </span>
            <span className="text-sm font-medium">{dayOf(take.at)}</span>
          </button>
        ))}
      </div>
      {latest && (
        <Button
          kind="quiet"
          className="!text-base"
          onClick={() => {
            stopTakes();
            void play(first).then((whole) => whole && play(latest));
          }}
        >
          <Icon name="play" size={16} /> One after the other
        </Button>
      )}
      {failed && (
        <p role="status" className="text-center text-sm">
          This phone can’t play that recording. It may have been made on another kind of phone.
        </p>
      )}
    </div>
  );
}

/** Says one phrase for the diary. Nothing is kept until she has heard it and says so. */
export function DiaryRecorder({ line, onKept }: { line: Utterance; onKept: () => void }) {
  const { recording, levels, start, stop } = useRecorder();
  const [take, setTake] = useState<Recorded | null>(null);
  const [problem, setProblem] = useState('');
  useEffect(() => stopTakes, []);

  const record = async () => {
    stopTakes();
    setProblem('');
    setTake(null);
    try {
      setTake(await start({ maxMs: MAX_TAKE_MS }));
    } catch {
      setProblem('The microphone isn’t available for recording. Allow it for Hanasu in your browser or phone settings, then try again. Practice works as usual without it.');
    }
  };
  const keep = async (sound: Blob) => {
    try {
      await keepTake(line, sound);
      onKept();
    } catch {
      setProblem('There was no room to save that. Nothing already kept was changed.');
    }
  };

  return (
    <div className="space-y-3">
      <div className="text-center">
        <Japanese text={line.jp} className="block text-xl leading-loose font-bold" />
        <Romaji text={line.jp} romaji={line.romaji} />
        <p className="text-sm text-ink-soft">{line.en}</p>
      </div>
      {take ? (
        <>
          {!take.heard && <p className="text-center text-sm">That was very quiet. Have a listen before you keep it.</p>}
          <Button kind="quiet" className="!text-base" onClick={() => void playSound(take.sound)}>
            <Icon name="play" size={16} /> Hear it
          </Button>
          <div className="grid grid-cols-2 gap-2">
            <Button kind="quiet" className="!px-2 !text-base" onClick={() => void record()}>
              Record again
            </Button>
            <Button className="!px-2 !text-base" onClick={() => void keep(take.sound)}>
              Keep it
            </Button>
          </div>
        </>
      ) : (
        <div className="flex flex-col items-center gap-2">
          <button type="button" className="mic" data-listening={recording} aria-label={recording ? 'Stop recording' : 'Record for your diary'} onClick={() => (recording ? stop() : void record())}>
            <Icon name={recording ? 'stop' : 'mic'} size={38} />
          </button>
          {recording ? <Levels levels={levels} /> : <p className="text-sm font-bold text-ink-soft">Tap and say it</p>}
        </div>
      )}
      {problem && (
        <p role="status" className="text-center text-sm">
          {problem}
        </p>
      )}
    </div>
  );
}

/** At the end of a visit: one phrase for the diary, or the question whether to keep one. */
export function DiaryMoment({ said }: { said: Utterance[] }) {
  const { settings, set } = useGame();
  const takes = useTakes();
  const [now] = useState(() => Date.now());
  const [moment, setMoment] = useState<{ line: Utterance; before?: DiaryPhrase } | null>();
  const [stage, setStage] = useState<'offer' | 'kept' | 'gone'>('offer');
  // Chosen once, so keeping it doesn't change what this card is about.
  if (moment === undefined && takes) setMoment(diaryMoment(takes, said, now));

  if (!moment || !takes || stage === 'gone' || settings.voiceDiary === false || settings.quietMode || !canRecord()) return null;

  if (!settings.voiceDiary) {
    return (
      <section className="slip space-y-3 p-4 text-left">
        <h2 className="text-lg font-bold">Hear yourself improve?</h2>
        <DiaryPromise />
        <div className="grid grid-cols-2 gap-2">
          <Button kind="quiet" className="!px-2 !text-base" onClick={() => set({ voiceDiary: false })}>
            No thanks
          </Button>
          <Button className="!px-2 !text-base" onClick={() => set({ voiceDiary: true })}>
            Keep a diary
          </Button>
        </div>
      </section>
    );
  }

  const pair = takes.filter((take) => take.line.jp === moment.line.jp);
  const [first] = pair;
  const latest = pair.at(-1);
  return (
    <section className="slip space-y-3 p-4 text-left">
      <h2 className="text-lg font-bold">Your voice diary</h2>
      {stage === 'kept' && first ? (
        <>
          <div className="flex items-center gap-3">
            <Koto mood="happy" size={64} className="shrink-0" />
            <p className="text-sm">{latest !== first ? 'The same words, then and now. Have a listen.' : 'Kept. It will come round again in a week or so, so you can hear the two together.'}</p>
          </div>
          <Japanese text={moment.line.jp} className="block text-center text-xl leading-loose font-bold" />
          <ThenBeside first={first} latest={latest === first ? undefined : latest} />
          <a href="#/diary" className="flex min-h-11 items-center justify-center font-bold text-ai-ink">
            Open your diary
          </a>
        </>
      ) : (
        <>
          <p className="text-sm text-ink-soft">
            {moment.before ? `You first said this on ${showDate(localDate(moment.before.first.at))}. Say it once more, and hear the two together.` : 'Say this once more, to keep. You’ll hear it beside a later one.'}
          </p>
          <DiaryRecorder line={moment.line} onKept={() => setStage('kept')} />
          <button type="button" className="mx-auto flex min-h-11 items-center px-4 font-bold text-ink-soft" onClick={() => setStage('gone')}>
            Not today
          </button>
        </>
      )}
    </section>
  );
}
