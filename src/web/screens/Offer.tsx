import { toBasics } from '../../core/support.js';
import { Koto } from '../components/Koto.js';
import { Button } from '../components/ui.js';
import { useGame } from '../game/state.js';

/** Asked once, of someone who was playing before there was a gentler way. Nothing of hers changes but the help. */
export function Offer() {
  const { set, update } = useGame();
  return (
    <main className="page-column enter flex min-h-dvh flex-col justify-center gap-6 text-center">
      <Koto mood="happy" size={130} className="mx-auto" />
      <div>
        <h1 className="text-2xl leading-snug font-bold text-balance">New: I can show you what to say first</h1>
        <p className="mt-3 text-ink-soft">You see and hear the answer, then say it. The help fades as each phrase sticks. Your progress stays as it is.</p>
      </div>
      <div className="space-y-3">
        <Button kind="lamp" className="min-h-16 text-xl" onClick={() => set({ support: 'full', romaji: true })}>
          Yes, show me first
        </Button>
        <Button kind="quiet" className="min-h-16 flex-col !gap-0 py-3" onClick={() => update((p) => toBasics(p, Date.now()))}>
          <span>I am still learning the basics</span>
          <span className="text-sm font-medium">Start at First steps, with everything shown</span>
        </Button>
        <Button kind="quiet" onClick={() => set({ support: 'none' })}>
          No, keep it as it is
        </Button>
      </div>
      <p className="text-sm text-ink-soft">You can change this any time in Settings.</p>
    </main>
  );
}
