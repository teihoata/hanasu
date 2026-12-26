import { useEffect, useSyncExternalStore } from 'react';
import { dismissUnheard, sayAgain, unheard, watchUnheard } from '../game/voice.js';
import { Icon } from './Icon.js';

/** Said on screen when a line made no sound, rather than leaving her wondering. Goes with the screen. */
export function Unheard() {
  const line = useSyncExternalStore(watchUnheard, unheard);
  useEffect(() => dismissUnheard, []);
  if (!line) return null;
  return (
    <div role="alert" className="slip pop fixed inset-x-3 top-[calc(3.75rem+var(--safe-top))] z-50 mx-auto max-w-md p-4 text-center shadow-lg">
      <p className="font-bold">Sorry, that line didn’t play.</p>
      <p className="text-sm text-ink-soft">Check your connection and volume, then try again.</p>
      <div className="mt-2 flex justify-center gap-2">
        <button type="button" className="chip" onClick={sayAgain}>
          <Icon name="repeat" /> Try again
        </button>
        <button type="button" className="chip" onClick={dismissUnheard}>
          Close
        </button>
      </div>
    </div>
  );
}
