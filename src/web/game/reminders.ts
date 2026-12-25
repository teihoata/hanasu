/** Leaves the week's reminders with the phone. In the apps only: a website can't without a server. */
import { App } from '@capacitor/app';
import { Capacitor } from '@capacitor/core';
import { LocalNotifications } from '@capacitor/local-notifications';
import { useEffect, useRef } from 'react';
import { planReminders, REMINDER_IDS } from '../../core/reminders.js';
import type { UserProgress } from '../../core/types.js';
import { go, useGame } from './state.js';

export const canRemind = Capacitor.isNativePlatform();

const CHANNEL = 'reminder';

/** Asks the phone, which asks her the first time. */
export const allowReminders = async () => (await LocalNotifications.requestPermissions().catch(() => null))?.display === 'granted';

export const remindersAllowed = async () => (await LocalNotifications.checkPermissions().catch(() => null))?.display === 'granted';

let queue = Promise.resolve();

/** Swaps the reminders the phone holds for the ones that fit now. One change at a time, in order. */
function leaveReminders(progress: UserProgress): void {
  queue = queue
    .then(async () => {
      const plan = planReminders(progress, Date.now());
      await LocalNotifications.cancel({ notifications: REMINDER_IDS.map((id) => ({ id })) });
      // One still showing has done its job, now that she is here.
      await LocalNotifications.removeAllDeliveredNotifications();
      if (!plan.length || !(await remindersAllowed())) return;
      if (Capacitor.getPlatform() === 'android') {
        await LocalNotifications.createChannel({ id: CHANNEL, name: 'Daily reminder', description: 'Once a day, at the time you chose', importance: 3, vibration: false });
      }
      await LocalNotifications.schedule({
        notifications: plan.map(({ id, at, title, body }) => ({
          id,
          title,
          body,
          channelId: CHANNEL,
          schedule: { at: new Date(at), allowWhileIdle: true },
          // A few minutes late is fine. Exact ones would send her to a settings screen first.
          isExactNotification: false,
        })),
      });
    })
    .catch(() => {});
}

/** Keeps them right: when she practises, changes the time, or comes back to the app another day. */
export function useReminders(): void {
  const { progress, settings } = useGame();
  const latest = useRef(progress);
  useEffect(() => {
    latest.current = progress;
  }, [progress]);
  const lastDay = progress.days.at(-1)?.date;
  const { on, time } = settings.reminder ?? { on: false, time: '' };
  // Someone who never asked for one is left alone. Turned off is not the same: those have to go.
  const asked = settings.reminder !== undefined;
  useEffect(() => {
    if (!canRemind || !asked) return;
    leaveReminders(latest.current);
    const back = App.addListener('resume', () => leaveReminders(latest.current));
    return () => void back.then((listener) => listener.remove());
  }, [asked, on, time, lastDay]);
}

/** Tapping one goes straight to today's first line, unless she is already in the middle of something. */
export function openFromReminder(): void {
  void LocalNotifications.addListener('localNotificationActionPerformed', () => {
    if (window.location.hash.replace(/^#\/?/, '') === '') go('/today');
  });
}
