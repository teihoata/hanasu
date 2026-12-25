import { useEffect, useState } from 'react';
import { catalog } from '../content/catalog.js';
import { scenarios } from '../content/index.js';
import { listeningLines } from '../core/drills.js';
import { Icon } from './components/Icon.js';
import { isDue } from './game/progress.js';
import type { Scenario } from '../core/types.js';
import { GameProvider, useGame, useRoute } from './game/state.js';
import { Drills, type DrillItem } from './screens/Drill.js';
import { Home } from './screens/Home.js';
import { ProgressScreen } from './screens/Progress.js';
import { SceneScreen } from './screens/Scene.js';
import { Settings } from './screens/Settings.js';
import { Talk } from './screens/Talk.js';

export function App() {
  return (
    <GameProvider>
      <Screen />
    </GameProvider>
  );
}

function Screen() {
  const { settings } = useGame();
  const [page = '', id, extra] = useRoute();
  const path = `${page}/${id}/${extra}`;
  // Braces: newer browsers return a promise from scrolling, which React would take for a cleanup.
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [path]);
  const scene = scenarios.find((s) => s.id === id);
  // Inside a scene there is only the way back, so a thumb can't leave a conversation by accident.
  const inside = page === 'quick' || (!!scene && ['scene', 'drill', 'ear', 'talk'].includes(page));
  const title = catalog.find((c) => c.id === id)?.title ?? '';

  return (
    <div data-furigana={settings.furigana === 'never' ? 'off' : 'on'}>
      {page === 'settings' ? (
        <Settings />
      ) : page === 'progress' ? (
        <ProgressScreen />
      ) : page === 'quick' ? (
        <Quick />
      ) : page === 'scene' && scene ? (
        <SceneScreen key={path} scene={scene} title={title} />
      ) : page === 'drill' && scene ? (
        <Drills key={path} title={`${title} warm up`} back={`/scene/${scene.id}`} items={scene.drills.map((drill) => ({ scene, drill }))} onward={{ label: 'Now have the conversation', path: `/talk/${scene.id}` }} />
      ) : page === 'ear' && scene ? (
        <Ear key={path} scene={scene} title={title} />
      ) : page === 'talk' && scene ? (
        <Talk key={path} scene={scene} title={title} twistId={extra} />
      ) : (
        <Home />
      )}
      {!inside && <Nav page={page} />}
    </div>
  );
}

function Nav({ page }: { page: string }) {
  const here = page === 'settings' || page === 'progress' ? page : '';
  return (
    <nav className="dock-nav" aria-label="Main">
      {(
        [
          ['', 'street', 'Street'],
          ['progress', 'chart', 'Progress'],
          ['settings', 'gear', 'Settings'],
        ] as const
      ).map(([path, icon, name]) => (
        <a key={name} href={`#/${path}`} aria-current={here === path ? 'page' : undefined}>
          <Icon name={icon} size={26} />
          {name}
        </a>
      ))}
    </nav>
  );
}

/** Things the partner may say, by ear alone: hear it, say it back, then read it. */
function Ear({ scene, title }: { scene: Scenario; title: string }) {
  const [items] = useState<DrillItem[]>(() =>
    listeningLines(scene)
      .map((target) => [Math.random(), target] as const)
      .sort(([a], [b]) => a - b)
      .slice(0, 6)
      .map(([, target], i) => ({ scene, blind: true, drill: { id: `ear-${i}`, kind: 'shadow', chunkIds: [], prompt: 'Say back what you hear.', target } })),
  );
  return <Drills items={items} title={`${title} by ear`} back={`/scene/${scene.id}`} onward={{ label: 'Now have the conversation', path: `/talk/${scene.id}` }} />;
}

/** Three minutes of whatever will do the most good: what's due, then what's new. */
function Quick() {
  const { progress } = useGame();
  // Chosen once, so answering doesn't reshuffle the run.
  const [items] = useState<DrillItem[]>(() => {
    const order = catalog.flatMap((c) => scenarios.filter((s) => s.id === c.id));
    const due = order.filter((s) => isDue(progress, s));
    const fresh = order.filter((s) => !progress.scenarios[s.id]?.stamps && !due.includes(s));
    const picked = [...due, ...fresh, ...order.filter((s) => !due.includes(s) && !fresh.includes(s))].slice(0, 3);
    // Speaking drills first: it is a speaking button.
    return picked
      .flatMap((scene) => scene.drills.map((drill) => ({ scene, drill })))
      .sort((a, b) => Number(a.drill.kind === 'catch') - Number(b.drill.kind === 'catch'))
      .slice(0, 9);
  });
  return <Drills items={items} title="3-minute speaking" minutes={3} back="/" />;
}
