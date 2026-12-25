import { Icon } from '../components/Icon.js';
import { useState } from 'react';
import type { Scenario } from '../../core/types.js';
import { Avatar, Backdrop } from '../components/Avatar.js';
import { Japanese, Romaji } from '../components/Japanese.js';
import { Button, Replay, TopBar, useSay } from '../components/ui.js';
import { go, useGame } from '../game/state.js';
import { unlockVoice } from '../game/voice.js';

export function SceneScreen({ scene, title }: { scene: Scenario; title: string }) {
  const { progress } = useGame();
  const { say, stop } = useSay();
  const [listening, setListening] = useState(false);
  const stamps = progress.scenarios[scene.id]?.stamps ?? 0;
  const start = (path: string) => {
    unlockVoice();
    go(path);
  };

  // Overhear the scene with no text: the partner's lines along the model path.
  const listenIn = async () => {
    unlockVoice();
    if (listening) {
      stop();
      return setListening(false);
    }
    setListening(true);
    let id: string | null = scene.startTurnId;
    for (let n = 0; id && n < 30; n++) {
      const turn = scene.turns.find((t) => t.id === id);
      if (!turn) break;
      const line = turn.speaker === 'partner' ? turn.line : turn.accepts[0]?.utterance;
      if (!line || !(await say(line))) break;
      id = turn.speaker === 'partner' ? turn.next : (turn.accepts[0]?.next ?? null);
    }
    setListening(false);
  };

  return (
    <div>
      <TopBar title={title} />
      <div className="scene-header">
        <Backdrop id={scene.id} />
        <div className="relative flex justify-center">
          <Avatar id={scene.id} mood={listening ? 'talking' : 'idle'} size={150} />
        </div>
      </div>
      <main className="page-column space-y-5 pt-4">
        <p>
          <Japanese text={scene.partner.name} className="font-bold" />
          <span className="text-ink-soft"> · {scene.partner.role} · speaks {scene.partner.register}</span>
        </p>
        <p className="rounded-slip border border-thread bg-slip p-4">{scene.briefing}</p>
        {scene.registerNote && <p className="text-sm text-ink-soft">{scene.registerNote}</p>}

        <div className="space-y-3">
          <Button kind="quiet" onClick={() => void listenIn()}>
            <Icon name="ear" /> {listening ? 'Stop listening' : 'Listen in (no text)'}
          </Button>
          <Button kind="quiet" onClick={() => start(`/drill/${scene.id}`)}>
            <Icon name="repeat" /> Warm up · {scene.drills.length} drills
          </Button>
          <Button onClick={() => start(`/talk/${scene.id}`)}>
            <Icon name="talk" /> Your turn: start talking</Button>
          {scene.twists.map((twist) => (
            <Button key={twist.id} kind="quiet" disabled={!stamps} onClick={() => start(`/talk/${scene.id}/${twist.id}`)}>
              <Icon name="dice" /> {stamps ? 'Twist: another day' : 'Twist (finish the scene first)'}
            </Button>
          ))}
        </div>

        {scene.tips && (
          <details className="rounded-slip border border-thread bg-slip px-4">
            <summary className="flex min-h-11 items-center gap-2 font-bold text-ai-ink">
              <Icon name="bulb" /> How things are done here
            </summary>
            <ul className="list-disc space-y-2 pb-3 pl-5 text-sm">
              {scene.tips.map((tip) => (
                <li key={tip}>{tip}</li>
              ))}
            </ul>
          </details>
        )}

        <section>
          <h2 className="text-lg font-bold">What you’ll be able to say</h2>
          <ul className="mt-2 space-y-3">
            {scene.introduces.map((chunk) => (
              <li key={chunk.id} className="rounded-slip border border-thread bg-slip p-4">
                <Japanese text={chunk.frame} className="text-xl font-bold leading-loose" />
                <Romaji text={chunk.frame} />
                <p className="font-bold text-ai-ink">{chunk.meaning}</p>
                {chunk.usage && <p className="text-sm text-ink-soft">{chunk.usage}</p>}
                {chunk.examples[0] && (
                  <div className="mt-2">
                    <Replay line={chunk.examples[0]} />
                  </div>
                )}
              </li>
            ))}
          </ul>
        </section>
      </main>
    </div>
  );
}
