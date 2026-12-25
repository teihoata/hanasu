import { useEffect, useState } from 'react';
import { REMINDER_TIME } from '../../core/reminders.js';
import { allowReminders, canRemind, remindersAllowed } from '../game/reminders.js';
import { useGame } from '../game/state.js';
import { Button } from './ui.js';

const BLOCKED = 'Notifications are off for Hanasu. Allow them in your phone’s settings, then turn this on again.';

function Time({ value, onChange }: { value: string; onChange: (time: string) => void }) {
  return (
    <label className="flex min-h-14 items-center justify-between gap-4 py-2 font-bold">
      Time
      {/* Cleared, it keeps the last one: a reminder with no time is none. */}
      <input type="time" className="min-h-11 rounded-slip border-2 border-thread bg-paper px-3 text-lg" value={value} onChange={(event) => event.target.value && onChange(event.target.value)} />
    </label>
  );
}

/** In Settings, in the apps. A website can't remind anyone without a server, so there it isn't shown. */
export function ReminderSettings() {
  const { settings, set } = useGame();
  const { on, time } = settings.reminder ?? { on: false, time: REMINDER_TIME };
  const [blocked, setBlocked] = useState(false);
  // It may have been switched off in the phone's own settings since.
  useEffect(() => {
    if (canRemind && on) void remindersAllowed().then((allowed) => setBlocked(!allowed));
  }, [on]);
  if (!canRemind) return null;
  const turn = async (wanted: boolean) => {
    const allowed = !wanted || (await allowReminders());
    setBlocked(!allowed);
    set({ reminder: { on: wanted && allowed, time } });
  };
  return (
    <section className="slip divide-y divide-thread px-4 py-1">
      <label className="flex min-h-14 items-center justify-between gap-4 py-2">
        <span>
          <span className="block font-bold">Daily reminder</span>
          <span className="block text-sm text-ink-soft">One a day, and none once you’ve practised. After a week away it goes quiet</span>
        </span>
        <input type="checkbox" role="switch" className="switch" checked={on} onChange={(event) => void turn(event.target.checked)} />
      </label>
      {on && <Time value={time} onChange={(next) => set({ reminder: { on, time: next } })} />}
      {blocked && (
        <p role="status" className="py-3 text-sm">
          {BLOCKED}
        </p>
      )}
    </section>
  );
}

/** Asked once, at the end of a visit. Either answer is final until she changes it in Settings. */
export function ReminderOffer() {
  const { settings, set } = useGame();
  const [time, setTime] = useState(REMINDER_TIME);
  const [note, setNote] = useState('');
  if (!canRemind || (settings.reminder && !note)) return null;
  if (note) {
    return (
      <p role="status" className="slip p-4 text-sm">
        {note}
      </p>
    );
  }
  return (
    <section className="slip space-y-2 p-4 text-left">
      <h2 className="text-lg font-bold">A gentle reminder?</h2>
      <p className="text-sm text-ink-soft">One a day at a time you pick, and none on days you’ve already practised. Turn it off in Settings whenever you like.</p>
      <Time value={time} onChange={setTime} />
      <div className="grid grid-cols-2 gap-2">
        <Button kind="quiet" className="!px-2 !text-base" onClick={() => set({ reminder: { on: false, time } })}>
          No thanks
        </Button>
        <Button
          className="!px-2 !text-base"
          onClick={() =>
            void allowReminders().then((allowed) => {
              set({ reminder: { on: allowed, time } });
              setNote(allowed ? `You’ll get one at ${time}, from tomorrow.` : BLOCKED);
            })
          }
        >
          Remind me
        </Button>
      </div>
    </section>
  );
}
