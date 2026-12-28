import { useEffect, useRef, useState } from 'react';
import { findChunk, hasCatch } from '../../content/index.js';
import type { Scenario, Utterance } from '../../core/types.js';
import { Avatar } from '../components/Avatar.js';
import { Backdrop } from '../components/Backdrop.js';
import { Icon } from '../components/Icon.js';
import { Japanese, Romaji } from '../components/Japanese.js';
import { Button, Replay, Seals, TopBar, useSay, Wave } from '../components/ui.js';
import { go, useCanHear, useGame } from '../game/state.js';
import { hush } from '../game/voice.js';

type Overheard = { who: 'them' | 'you'; line: Utterance };

/** The scene as it goes when every answer is the model one. */
function modelPath(scene: Scenario): Overheard[] {
  const lines: Overheard[] = [];
  let id: string | null = scene.startTurnId;
  while (id && lines.length < 30) {
    const turn = scene.turns.find((t) => t.id === id);
    if (!turn) break;
    const line = turn.speaker === 'partner' ? turn.line : turn.accepts[0]?.utterance;
    if (line) lines.push({ who: turn.speaker === 'partner' ? 'them' : 'you', line });
    id = turn.speaker === 'partner' ? turn.next : (turn.accepts[0]?.next ?? null);
  }
  return lines;
}

export function SceneScreen({ scene: opened, title }: { scene: Scenario; title: string }) {
  const { progress } = useGame();
  const [scene] = useState(opened);
  const say = useSay();
  const [path] = useState(() => modelPath(scene));
  const voice = useCanHear(path[0]?.line);
  const [detail] = useState(() => hasCatch(scene.id));
  /** Which line is being said, or null when nobody is talking. */
  const [at, setAt] = useState<number | null>(null);
  const [overheard, setOverheard] = useState(false);
  const run = useRef(0);
  useEffect(
    () => () => {
      run.current++;
    },
    [],
  );
  const stamps = progress.scenarios[scene.id]?.stamps ?? 0;
  const done = progress.scenarios[scene.id]?.finishedTwistIds ?? [];
  const listening = at !== null;
  // A scene with nothing new shows the phrases it uses.
  const chunks = scene.introduces.length ? scene.introduces : scene.reviews.flatMap((id) => findChunk(id) ?? []);

  // Overhear the scene with no text: ears first, and only then the words.
  const listenIn = async () => {
    const mine = ++run.current;
    if (listening) {
      hush();
      return setAt(null);
    }
    for (let i = 0; i < path.length; i++) {
      setAt(i);
      const line = path[i]?.line;
      if (line && (await say(line)) !== 'said') break;
      if (run.current !== mine) return;
    }
    setAt(null);
    setOverheard(true);
  };

  return (
    <div className="scene-page">
      <TopBar title={title}>
        <Seals stamps={stamps} />
      </TopBar>
      <div className="scene-header">
        <Backdrop id={scene.id} />
        <Avatar id={scene.id} mood={!listening ? 'idle' : path[at]?.who === 'them' ? 'talking' : 'listening'} size={172} />
      </div>
      <main className="page-column space-y-5 pt-5">
        <div>
          <p className="flex flex-wrap items-baseline gap-x-2">
            <Japanese text={scene.partner.name} className="text-xl leading-loose font-bold" />
            <span className="text-ink-soft">
              {scene.partner.role}, speaks {scene.partner.register}
            </span>
          </p>
          <p className="text-lg">{scene.briefing}</p>
        </div>

        <div className="space-y-3">
          <Button kind="lamp" className="min-h-16 text-xl" onClick={() => go(`/talk/${scene.id}`)}>
            <Icon name="talk" size={24} /> Your turn: start talking
          </Button>
          <div className="grid grid-cols-2 gap-3">
            <Button kind="quiet" className="!px-2 !text-base" onClick={() => go(`/drill/${scene.id}`)}>
              <Icon name="repeat" /> Warm up
            </Button>
            <Button kind="quiet" className="!px-2 !text-base" onClick={() => go(`/ear/${scene.id}`)}>
              <Icon name="ear" /> Train your ear
            </Button>
            {detail && (
              <Button kind="quiet" className="col-span-2 !px-2 !text-base" onClick={() => go(`/catch/${scene.id}`)}>
                <Icon name="sound" /> Catch the detail
              </Button>
            )}
          </div>
        </div>

        <section>
          <h2 className="text-lg font-bold">Another day</h2>
          <p className="text-sm text-ink-soft">{stamps ? 'It never goes quite the same way twice.' : 'Finish the conversation once and these open.'}</p>
          <ul className="mt-2 space-y-2">
            {scene.twists.map((twist) => (
              <li key={twist.id}>
                <Button kind="quiet" className="!justify-start !text-left !text-base !font-medium" disabled={!stamps} onClick={() => go(`/talk/${scene.id}/${twist.id}`)}>
                  <Icon name={!stamps ? 'lock' : done.includes(twist.id) ? 'check' : 'dice'} className="shrink-0" /> {twist.briefing}
                </Button>
              </li>
            ))}
          </ul>
        </section>

        <section className="slip p-4">
          <h2 className="font-bold">Listen in</h2>
          <p className="text-sm text-ink-soft">
            {voice === false ? 'The voices couldn’t be fetched just now. Try again, or read it below.' : 'Overhear the whole scene once. What did they want?'}
          </p>
          <div className="mt-3 flex items-center gap-3">
            <button type="button" className="chip" data-on={listening} onClick={() => void listenIn()}>
              <Icon name={listening ? 'stop' : 'play'} size={18} /> {listening ? 'Stop' : overheard ? 'Listen again' : 'Listen in'}
            </button>
            {listening && (
              <span className="flex items-center gap-2 text-sm font-bold text-ink-soft" role="status">
                <Wave on you={path[at]?.who === 'you'} bars={7} /> {path[at]?.who === 'you' ? 'The customer’s side' : scene.partner.role} · {at + 1}/{path.length}
              </span>
            )}
          </div>
          {(overheard || voice === false) && (
            <details className="mt-3">
              <summary className="min-h-11 content-center font-bold text-ai-ink">Read what they said</summary>
              <ol className="space-y-3 pb-1">
                {path.map(({ who, line }, i) => (
                  <li key={i} className={who === 'you' ? 'border-l-4 border-lamp pl-3' : 'border-l-4 border-thread pl-3'}>
                    <Japanese text={line.jp} className="text-lg leading-loose font-bold" />
                    <Romaji text={line.jp} romaji={line.romaji} />
                    <span className="block text-sm text-ink-soft">{line.en}</span>
                  </li>
                ))}
              </ol>
            </details>
          )}
        </section>

        <section>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-bold">What you’ll be able to say</h2>
            <button type="button" className="chip" onClick={() => go(`/repeat/${scene.id}`)}>
              <Icon name="repeat" size={18} /> Listen and repeat
            </button>
          </div>
          <ul className="mt-2 space-y-3">
            {chunks.map((chunk) => (
              <li key={chunk.id} className="slip p-4">
                <Japanese text={chunk.frame} className="text-2xl leading-loose font-bold" />
                <Romaji text={chunk.frame} romaji={chunk.romaji} />
                <p className="font-bold text-ai-ink">{chunk.meaning}</p>
                {chunk.usage && <p className="mt-1 text-sm text-ink-soft">{chunk.usage}</p>}
                {chunk.examples[0] && (
                  <div className="mt-3">
                    <Replay line={chunk.examples[0]} />
                  </div>
                )}
              </li>
            ))}
          </ul>
        </section>

        {(scene.tips || scene.registerNote) && (
          <section className="slip p-4">
            <h2 className="flex items-center gap-2 font-bold text-ai-ink">
              <Icon name="bulb" /> How things are done here
            </h2>
            {scene.registerNote && <p className="mt-2 text-sm">{scene.registerNote}</p>}
            <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm">
              {scene.tips?.map((tip) => (
                <li key={tip}>{tip}</li>
              ))}
            </ul>
          </section>
        )}
      </main>
    </div>
  );
}
