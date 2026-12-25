/** Progress on the device. localStorage is there on the web and in the native web views alike. */
import type { ProgressStore } from '../../core/ports.js';
import type { UserProgress } from '../../core/types.js';
import { newProgress } from './progress.js';

const KEY = 'hanasu.progress';

export function read(): UserProgress {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? 'null') as UserProgress | null;
    if (saved?.schemaVersion === 1) {
      return { ...newProgress(), ...saved, settings: { ...newProgress().settings, ...saved.settings } };
    }
  } catch {
    // Unreadable or blocked storage: start fresh rather than not at all.
  }
  return newProgress();
}

export const store: ProgressStore = {
  load: async () => read(),
  save: async (progress) => {
    try {
      localStorage.setItem(KEY, JSON.stringify(progress));
    } catch {
      // Full or blocked. The game still works for this visit.
    }
  },
};
