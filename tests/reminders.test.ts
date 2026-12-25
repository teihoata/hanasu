import { expect, test } from 'vitest';
import { newProgress, parseProgress, exportProgress, recordPractice } from '../src/core/progress.js';
import { planReminders, REMINDER_DAYS, REMINDER_WORDS } from '../src/core/reminders.js';

const morning = new Date(2026, 11, 25, 9, 0).getTime();
const evening = new Date(2026, 11, 25, 20, 0).getTime();
const on = (time = '19:00') => {
  const progress = newProgress(morning);
  return { ...progress, settings: { ...progress.settings, reminder: { on: true, time } } };
};
const days = (plan: { at: number }[]) => plan.map(({ at }) => new Date(at).getDate());

test('nobody is reminded unless they asked', () => {
  expect(planReminders(newProgress(morning), morning)).toEqual([]);
  const off = { ...on(), settings: { ...on().settings, reminder: { on: false, time: '19:00' } } };
  expect(planReminders(off, morning)).toEqual([]);
});

test('one a day at her time, then quiet after a week away', () => {
  const plan = planReminders(on('07:05'), new Date(2026, 11, 25, 6, 0).getTime());
  expect(days(plan)).toEqual([25, 26, 27, 28, 29, 30, 31]);
  expect(plan.every(({ at }) => new Date(at).getHours() === 7 && new Date(at).getMinutes() === 5)).toBe(true);
  expect(new Set(plan.map(({ id }) => id)).size).toBe(REMINDER_DAYS);
});

test('none today once she has practised, or once the time has gone', () => {
  const practised = recordPractice(on(), { at: morning, sentencesSpoken: 1 });
  expect(days(planReminders(practised, morning))[0]).toBe(26);
  expect(planReminders(practised, morning)).toHaveLength(REMINDER_DAYS);
  expect(days(planReminders(on(), evening))[0]).toBe(26);
  // Yesterday's practice says nothing about today.
  expect(days(planReminders(practised, morning + 86_400_000))[0]).toBe(26);
});

test('a time that makes no sense reminds no one', () => {
  for (const time of ['', '25:00', '7pm']) expect(planReminders(on(time), morning)).toEqual([]);
});

test('the words invite, and never count, scold or threaten', () => {
  const words = REMINDER_WORDS.flat().join(' ');
  expect(words).not.toMatch(/streak|miss|lose|lost|forg[eo]t|\bdays?\b|behind|waiting|due|don’t|haven’t|still|\d/i);
});

test('her choice is saved, and progress from before it opens unasked', () => {
  expect(parseProgress(exportProgress(on())).settings.reminder).toEqual({ on: true, time: '19:00' });
  const before = parseProgress(exportProgress(newProgress(morning)));
  expect(before.settings.reminder).toBeUndefined();
  expect(before.settings.voiceDiary).toBeUndefined();
});
