import { createContext, useCallback, useContext, useEffect, useMemo, useState, useSyncExternalStore, type ReactNode } from 'react';
import { createProgressStore, newProgress, parseProgress, PROGRESS_KEY } from '../../core/progress.js';
import type { UserProgress, UserSettings, Utterance } from '../../core/types.js';
import { allowSounds } from './sound.js';
import { setCalled } from './recordings.js';
import { canSay, unheard, watchUnheard } from './voice.js';

const store = createProgressStore({
  getItem: (key) => localStorage.getItem(key),
  setItem: (key, value) => {
    try {
      localStorage.setItem(key, value);
    } catch {
      // Full or blocked. The game still works for this visit.
    }
  },
});

function read(): UserProgress {
  try {
    const saved = localStorage.getItem(PROGRESS_KEY);
    if (saved) {
      const progress = parseProgress(saved);
      // The first save in a new shape would write over the old one, so that is put by.
      if (saved.includes('"schemaVersion":1')) localStorage.setItem(`${PROGRESS_KEY}.v1`, saved);
      return progress;
    }
  } catch {
    // Unreadable or blocked storage: start fresh rather than not at all, and keep what was there.
    const saved = localStorage.getItem(PROGRESS_KEY);
    if (saved) localStorage.setItem(`${PROGRESS_KEY}.unreadable`, saved);
  }
  return newProgress(Date.now());
}

interface Game {
  progress: UserProgress;
  settings: UserSettings;
  update: (change: (progress: UserProgress) => UserProgress) => void;
  set: (settings: Partial<UserSettings>) => void;
}

const GameContext = createContext<Game | null>(null);

export function GameProvider({ children }: { children: ReactNode }) {
  const [progress, setProgress] = useState(read);
  useEffect(() => void store.save(progress), [progress]);
  const sounds = progress.settings.sounds !== false;
  useEffect(() => allowSounds(sounds), [sounds]);
  const { name } = progress.settings;
  useEffect(() => setCalled(name), [name]);
  const update = useCallback((change: (progress: UserProgress) => UserProgress) => setProgress(change), []);
  const set = useCallback(
    (settings: Partial<UserSettings>) => setProgress((p) => ({ ...p, settings: { ...p.settings, ...settings } })),
    [],
  );
  const game = useMemo(() => ({ progress, settings: progress.settings, update, set }), [progress, update, set]);
  return <GameContext value={game}>{children}</GameContext>;
}

export function useGame(): Game {
  const game = useContext(GameContext);
  if (!game) throw new Error('useGame needs a GameProvider');
  return game;
}

/** The address is the screen, so the phone's back button and gesture work. */
export function useRoute(): string[] {
  const hash = useSyncExternalStore(
    (changed) => {
      window.addEventListener('hashchange', changed);
      return () => window.removeEventListener('hashchange', changed);
    },
    () => window.location.hash,
  );
  return hash.replace(/^#\/?/, '').split('/').filter(Boolean);
}

export const go = (path: string) => {
  window.location.hash = path;
};

/** Leaving a finished screen: back shouldn't return to it. */
export const replace = (path: string) => window.location.replace(`#${path}`);

/**
 * True once the learner has touched the app. Browsers stay silent until then, so a screen that opens
 * with a voice (after a reload, or from a link) waits for one tap first.
 */
export const touched = () => navigator.userActivation?.hasBeenActive ?? true;

/** Whether this line can be heard, from its recording or the phone's own voice. Undefined while it is still finding out. */
export function useCanHear(line: Utterance | undefined): boolean | undefined {
  const [can, setCan] = useState<boolean>();
  // A line that made no sound, or one that did after all, is worth asking again.
  const missed = useSyncExternalStore(watchUnheard, unheard);
  useEffect(() => {
    if (!line) return;
    let here = true;
    void canSay(line).then((answer) => here && setCan(answer));
    return () => {
      here = false;
    };
    // The same words by the same person are the same line, however often the scene is made again.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [line?.jp, line?.by, missed]);
  return can;
}

export function useOnline(): boolean {
  return useSyncExternalStore(
    (changed) => {
      window.addEventListener('online', changed);
      window.addEventListener('offline', changed);
      return () => {
        window.removeEventListener('online', changed);
        window.removeEventListener('offline', changed);
      };
    },
    () => navigator.onLine,
  );
}
