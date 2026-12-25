import { useEffect, useState } from 'react';
import { catalog } from '../content/catalog.js';
import { scenarios } from '../content/index.js';
import { isDue } from './game/progress.js';
import { GameProvider, useGame, useRoute } from './game/state.js';
import { Drills, type DrillItem } from './screens/Drill.js';
import { Home } from './screens/Home.js';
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
  const title = catalog.find((c) => c.id === id)?.title ?? '';

  return (
    <div data-furigana={settings.furigana === 'never' ? 'off' : 'on'}>
      {page === 'settings' ? (
        <Settings />
      ) : page === 'quick' ? (
        <Quick />
      ) : page === 'scene' && scene ? (
        <SceneScreen key={path} scene={scene} title={title} />
      ) : page === 'drill' && scene ? (
        <Drills key={path} title={`${title} warm up`} back={`/scene/${scene.id}`} items={scene.drills.map((drill) => ({ scene, drill }))} />
      ) : page === 'talk' && scene ? (
        <Talk key={path} scene={scene} title={title} twistId={extra} />
      ) : (
        <Home />
      )}
    </div>
  );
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
