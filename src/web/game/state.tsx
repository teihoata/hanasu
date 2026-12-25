import { createContext, useCallback, useContext, useEffect, useMemo, useState, useSyncExternalStore, type ReactNode } from 'react';
import type { UserProgress, UserSettings } from '../../core/types.js';
import { read, store } from './store.js';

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
