import { useState } from 'react';
import { paceOf, TO_MOVE_ON } from '../../core/support.js';
import type { Pace } from '../../core/types.js';
import { useGame } from '../game/state.js';
import { Choice } from './Choice.js';

const options: [Pace, string][] = [['gentle', 'Too hard'], ['steady', 'About right'], ['quick', 'Too easy']];

/** What the pace in force does, in one line. */
function effect(pace: Pace, helped: boolean): string {
  if (!helped) return 'This only matters with “Help with what to say” on, in Settings.';
  const goes = TO_MOVE_ON[pace];
  if (pace === 'gentle') return `Help stays longer: ${goes} good goes before it fades a step.`;
  if (pace === 'quick') return `Help fades sooner: ${goes} good go is enough for a step.`;
  return `Help fades a step after ${goes} good goes.`;
}

/**
 * At the end of today: a question she may leave alone. “About right” keeps what she had, so it never
 * takes back an earlier “Too hard”.
 */
export function HowItFelt() {
  const { progress, settings, set } = useGame();
  const [before] = useState(settings.pace);
  const [answer, setAnswer] = useState<Pace>();
  const choose = (pace: Pace) => {
    setAnswer(pace);
    set({ pace: pace === 'steady' ? before : pace });
  };
  return (
    <section className="slip px-4 py-1 text-left">
      <Choice label="How did that feel?" value={answer} options={options} onChange={choose} />
      <p className="pb-3 text-sm text-ink-soft empty:hidden" role="status">
        {answer && `${answer === 'steady' ? 'Nothing changes. ' : ''}${effect(paceOf(progress), (settings.support ?? 'none') !== 'none')}`}
      </p>
    </section>
  );
}

/** The same choice in Settings, where “About right” is the usual pace. */
export function PaceSetting() {
  const { progress, settings, set } = useGame();
  const pace = paceOf(progress);
  return (
    <div className="border-t border-thread">
      <Choice label="How does the pace feel?" value={pace} options={options} onChange={(next) => set({ pace: next })} />
      <p className="pb-3 text-sm text-ink-soft" role="status">
        {effect(pace, (settings.support ?? 'none') !== 'none')}
      </p>
    </div>
  );
}
