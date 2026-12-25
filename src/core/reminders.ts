/**
 * The daily reminder: which ones to leave with the phone, and what they say. Each is for one day and
 * not a repeat, because a repeat can't be told that today is already done.
 */
import { localDate } from './progress.js';
import type { Timestamp, UserProgress } from './types.js';

/** After this many days without a visit it goes quiet, until she opens the app again. */
export const REMINDER_DAYS = 7;
export const REMINDER_TIME = '19:00';

export interface Reminder {
  /** One number per day of the week, so putting one in place replaces the last. */
  id: number;
  at: Timestamp;
  title: string;
  body: string;
}

/** Plain invitations. None counts days, mentions what is waiting, or says what she hasn't done. */
export const REMINDER_WORDS: readonly (readonly [title: string, body: string])[] = [
  ['A little Japanese?', 'One phrase out loud is plenty.'],
  ['The street is open', 'Drop in for a chat, if today suits.'],
  ['Got a few minutes?', 'Koto has a line for you to try.'],
  ['Someone has a question for you', 'You’ll know what to say. Take your time.'],
  ['Fancy saying something in Japanese?', 'Start with one line and see how it goes.'],
  ['A small chat, when you’re ready', 'Eight minutes, or just one.'],
  ['Your voice, some Japanese', 'Come by whenever it suits you.'],
];

const FIRST_ID = 4100;
export const REMINDER_IDS = REMINDER_WORDS.map((_, weekday) => FIRST_ID + weekday);

export const practisedOn = (progress: UserProgress, now: Timestamp) => progress.days.some((day) => day.date === localDate(now));

/** The next week's reminders. Today's is left out once she has practised, or when its time has gone. */
export function planReminders(progress: UserProgress, now: Timestamp): Reminder[] {
  const { reminder } = progress.settings;
  const time = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(reminder?.time ?? '');
  if (!reminder?.on || !time) return [];
  const today = new Date(now);
  const plan: Reminder[] = [];
  for (let day = practisedOn(progress, now) ? 1 : 0; plan.length < REMINDER_DAYS; day++) {
    // Built from the calendar, so the clocks changing doesn't move it by an hour.
    const at = new Date(today.getFullYear(), today.getMonth(), today.getDate() + day, Number(time[1]), Number(time[2]));
    if (at.getTime() <= now) continue;
    const [title, body] = REMINDER_WORDS[at.getDay()] ?? ['', ''];
    plan.push({ id: FIRST_ID + at.getDay(), at: at.getTime(), title, body });
  }
  return plan;
}
