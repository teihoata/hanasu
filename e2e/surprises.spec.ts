import { expect, test, type Page } from '@playwright/test';
import { settled, templates, phone, speak } from './player.js';

/** Off the expected path, by voice: the partner answers what she said, and the scene goes on from there. */

const saidByThem = (page: Page, words: string) => expect.poll(() => page.evaluate(() => window.heard ?? '')).toContain(words);
/** The first way of saying each line: they have several, and pick one. */
const sameWords = (page: Page) => page.addInitScript(() => (Math.random = () => 0));
const go = (page: Page) => page.getByRole('button', { name: 'Continue' }).click();

test('a café that listens: questions, another drink, a changed mind and a no', async ({ page }) => {
  const problems: string[] = [];
  page.on('pageerror', (error) => problems.push(error.message));
  await phone(page);
  await sameWords(page);
  // What they say back is the point here, so she is someone who needs no answer read to her.
  await settled(page, templates.flatMap((scene) => [...scene.introduces.map((chunk) => chunk.id), ...scene.turns.map((turn) => `${scene.id}/${turn.id}`)]));
  await page.goto('/#/talk/cafe');
  await page.getByRole('button', { name: 'Tap to go in' }).click();
  await expect(page.getByText('Your turn')).toBeVisible();

  // Nothing they could place: they say so, and ask in an easier way. She isn't shown the answer yet.
  await speak(page, '電車が好きです');
  await saidByThem(page, 'コーヒーですか、お茶ですか');
  await expect(page.getByText('They didn’t catch that')).toBeVisible();
  await expect(page.getByText('A local would say')).toHaveCount(0);

  // Another drink than the one she was given.
  await speak(page, 'アイスコーヒーを一つください');
  await expect(page.getByText(/they go with “iced coffee”/)).toBeVisible();
  await go(page);
  await saidByThem(page, 'お召し上がり');

  await speak(page, '店内って何ですか');
  await saidByThem(page, 'この店の中で');
  await expect(page.getByText('You asked about a word')).toBeVisible();

  // She thinks better of the drink, and is still asked where she'll have it.
  await speak(page, 'やっぱり抹茶ラテでお願いします');
  await saidByThem(page, '抹茶ラテですね');
  await speak(page, '持ち帰りでお願いします');
  await go(page);
  await saidByThem(page, 'クッキー');

  await speak(page, '今日はちょっと');
  await expect(page.getByText('A polite no, and they took it well.')).toBeVisible();
  await go(page);
  await saidByThem(page, '五百円');
  await expect(page.getByText('Your turn')).toBeVisible();
  expect(problems).toEqual([]);
});

test('she freezes, and they are kind about it', async ({ page }) => {
  await phone(page);
  // The nudge is for someone finding the words herself: the guided way has no clock.
  await page.addInitScript(() => {
    const settings = { furigana: 'always', romaji: false, speechRate: 1, quietMode: false, dailyGoalSentences: 10, partner: 'scripted', support: 'none' };
    localStorage.setItem('hanasu.progress', JSON.stringify({ schemaVersion: 2, createdAt: 0, settings, scenarios: {}, mastery: {}, days: [], unprompted: {} }));
  });
  await page.clock.install();
  await page.goto('/#/talk/konbini');
  await page.getByRole('button', { name: 'Tap to go in' }).click();
  await page.clock.runFor(4_000);
  await expect(page.getByText('Your turn')).toBeVisible();
  await page.clock.runFor(17_000);
  await saidByThem(page, 'お客様？');
  await expect(page.getByText('Take your time.')).toBeVisible();

  // And when the microphone hears nothing at all.
  await speak(page, '');
  await page.clock.runFor(1_000);
  await saidByThem(page, 'ごゆっくりで');
  await expect(page.getByText('I didn’t hear that')).toBeVisible();
  await speak(page, 'はい、お願いします');
  await page.clock.runFor(1_000);
  await expect(page.getByText('Sounds natural')).toBeVisible();
});
