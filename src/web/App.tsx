import { useEffect, useState } from 'react';
import { catalog } from '../content/catalog.js';
import { playCatch, playScene } from '../content/index.js';
import { listeningLines } from '../core/drills.js';
import { Icon } from './components/Icon.js';
import { SCENARIO_IDS, type Scenario } from '../core/types.js';
import { useReminders } from './game/reminders.js';
import { setCalm } from './game/update.js';
import { supportOf } from '../core/support.js';
import { Offer } from './screens/Offer.js';
import { Unheard } from './components/Unheard.js';
import { GameProvider, useGame, useRoute } from './game/state.js';
import { Drills, type DrillItem } from './screens/Drill.js';
import { DiaryScreen } from './screens/Diary.js';
import { Home } from './screens/Home.js';
import { PhrasePractice, Phrases } from './screens/Phrases.js';
import { ProgressScreen } from './screens/Progress.js';
import { RepeatScreen } from './screens/Repeat.js';
import { SceneScreen } from './screens/Scene.js';
import { Settings } from './screens/Settings.js';
import { Talk } from './screens/Talk.js';
import { Today } from './screens/Today.js';
import { Welcome } from './screens/Welcome.js';

export function App() {
  return (
    <GameProvider>
      <Screen />
    </GameProvider>
  );
}

function Screen() {
  const { progress, settings } = useGame();
  useReminders();
  // The first visit, until she leaves it. Anyone with something saved has been here before.
  const [first, setFirst] = useState(() => !progress.placement && !progress.days.length && !Object.keys(progress.scenarios).length);
  const [page = '', id, extra] = useRoute();
  const path = `${page}/${id}/${extra}`;
  // Braces: newer browsers return a promise from scrolling, which React would take for a cleanup.
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [path]);
  // Someone from before there was a choice of help is asked about it, once.
  const offer = !first && page === '' && !settings.support;
  // The street is where a new version can be switched to: nothing is under way there.
  const street = page === '' && !first;
  useEffect(() => setCalm(street), [street]);
  const sceneId = SCENARIO_IDS.find((known) => known === id);
  // As it will go the next time she plays it. Each screen keeps the one it opened with.
  const scene = sceneId && playScene(sceneId, progress.scenarios[sceneId]?.plays ?? 0, settings.name);
  // Inside a scene there is only the way back, so a thumb can't leave a conversation by accident.
  const inside = offer || page === 'today' || (first && page === '') || (!!scene && ['scene', 'drill', 'ear', 'catch', 'talk', 'phrases', 'repeat'].includes(page));
  const title = catalog.find((c) => c.id === id)?.title ?? '';

  return (
    <div data-furigana={settings.furigana === 'never' ? 'off' : 'on'}>
      {page === 'settings' ? (
        <Settings />
      ) : page === 'progress' ? (
        <ProgressScreen />
      ) : page === 'diary' ? (
        <DiaryScreen />
      ) : page === 'phrases' && scene ? (
        <PhrasePractice key={path} scene={scene} title={title} />
      ) : page === 'phrases' ? (
        <Phrases />
      ) : page === 'today' ? (
        <Today />
      ) : page === 'scene' && scene ? (
        <SceneScreen key={path} scene={scene} title={title} />
      ) : page === 'drill' && scene ? (
        <Drills key={path} title={`${title} warm up`} back={`/scene/${scene.id}`} items={scene.drills.map((drill) => ({ scene, drill }))} onward={{ label: 'Now have the conversation', path: `/talk/${scene.id}` }} />
      ) : page === 'ear' && scene ? (
        <Ear key={path} scene={scene} title={title} />
      ) : page === 'catch' && scene ? (
        <Catch key={path} scene={scene} title={title} />
      ) : page === 'repeat' && scene ? (
        <RepeatScreen key={path} scene={scene} />
      ) : page === 'talk' && scene ? (
        <Talk key={path} id={scene.id} title={title} twistId={extra} />
      ) : first ? (
        <Welcome onLeave={() => setFirst(false)} />
      ) : offer ? (
        <Offer />
      ) : (
        <Home />
      )}
      {!inside && <Nav page={page} />}
      <Unheard key={`unheard-${path}`} />
    </div>
  );
}

function Nav({ page }: { page: string }) {
  const here = page === 'settings' || page === 'progress' || page === 'phrases' ? page : page === 'diary' ? 'progress' : '';
  return (
    <nav className="dock-nav" aria-label="Main">
      {(
        [
          ['', 'street', 'Street'],
          ['phrases', 'book', 'Phrases'],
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
  const { progress } = useGame();
  // Being shown the way, the words are there to read as well.
  const [blind] = useState(supportOf(progress) !== 'full');
  const [items] = useState<DrillItem[]>(() =>
    listeningLines(scene)
      .map((target) => [Math.random(), target] as const)
      .sort(([a], [b]) => a - b)
      .slice(0, 6)
      .map(([, target], i) => ({ scene, blind, drill: { id: `ear-${i}`, kind: 'shadow', chunkIds: [], prompt: 'Say back what you hear.', target } })),
  );
  return <Drills items={items} title={`${title} by ear`} back={`/scene/${scene.id}`} onward={{ label: 'Now have the conversation', path: `/talk/${scene.id}` }} />;
}

/** A detail in something they say, by ear alone: a price, a platform, a time. Nothing is said back. */
function Catch({ scene, title }: { scene: Scenario; title: string }) {
  const [items] = useState<DrillItem[]>(() => playCatch(scene.id).map((drill) => ({ scene, drill, hidden: true })));
  // A link to a scene with too little to catch.
  if (!items.length) return <SceneScreen scene={scene} title={title} />;
  return <Drills items={items} title={`${title}: catch the detail`} back={`/scene/${scene.id}`} onward={{ label: 'Now have the conversation', path: `/talk/${scene.id}` }} />;
}
