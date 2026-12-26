import { expect, test } from '@playwright/test';
import { answerDrill, holdSession, phone, speak } from './player.js';

test.use({ contextOptions: { reducedMotion: 'reduce' }, actionTimeout: 15_000 });

const DAY = 86_400_000;
const start = Date.parse('2026-12-25T07:30:00');

test('the first visit, by voice: she speaks at once, is placed, and has a different session each day', async ({ page }) => {
  test.setTimeout(240_000);
  const problems: string[] = [];
  page.on('pageerror', (error) => problems.push(error.message));
  await phone(page);
  await page.clock.install({ time: start });
  await page.goto('/');

  // One tap, and it is her turn.
  await page.getByRole('button', { name: /know phrases but freeze/ }).click();
  for (let i = 0; i < 3; i++) {
    await answerDrill(page);
    await page.getByRole('button', { name: 'Next' }).click();
  }
  // Two that don't come out are enough. A right answer that isn't on the list can be claimed.
  await speak(page, '私たちはカップルなんですよ');
  await page.getByRole('button', { name: 'Mine meant the same' }).click();
  await expect(page.getByText('Fair enough')).toBeVisible();
  await page.getByRole('button', { name: 'Next' }).click();
  for (let i = 0; i < 2; i++) await page.getByRole('button', { name: 'I don’t know this one yet' }).click();
  await expect(page.getByText('People and places')).toBeVisible();
  await page.getByLabel(/Your name in kana/).fill('サラ');
  await page.getByRole('button', { name: /Start today’s session/ }).click();

  const days: string[][] = [await holdSession(page)];
  await expect(page.getByText('From 01/01/2027 you’ll see these beside your first week.')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Tomorrow' })).toBeVisible();
  await page.getByRole('button', { name: 'Done for today' }).click();
  await expect(page.getByRole('button', { name: /Today is done/ })).toBeVisible();

  for (let day = 1; day < 3; day++) {
    await page.clock.setSystemTime(start + day * DAY);
    await page.reload();
    await page.getByRole('button', { name: /Today · \d+ min/ }).click();
    // Speaking is the first thing, not a door or a menu.
    await expect(page.getByRole('button', { name: 'Speak', exact: true })).toBeVisible();
    days.push(await holdSession(page));
    await page.getByRole('button', { name: 'Done for today' }).click();
  }
  for (let day = 1; day < days.length; day++) expect(days[day]).not.toEqual(days[day - 1]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  expect(problems).toEqual([]);
});

test('progress saved by the first version opens on the street, with nothing lost', async ({ page }) => {
  const stats = { attempts: 3, successes: 3, streak: 3, intervalDays: 8, ease: 2.6, lastPractisedAt: start - 9 * DAY, dueAt: start - DAY };
  const old = JSON.stringify({
    schemaVersion: 1,
    createdAt: start - 20 * DAY,
    settings: { furigana: 'never', romaji: false, speechRate: 0.75, quietMode: false, dailyGoalSentences: 20, partner: 'scripted' },
    scenarios: { konbini: { plays: 2, stamps: 3, finishedTwistIds: ['no-bento'], lastPlayedAt: start - 9 * DAY } },
    mastery: { onegaishimasu: { speak: stats }, 'daijoubu-desu': { speak: stats } },
    days: [{ date: '2026-12-16', sentencesSpoken: 14, practiceMs: 300_000 }],
  });
  await phone(page);
  await page.clock.install({ time: start });
  await page.addInitScript((saved) => {
    if (!localStorage.getItem('hanasu.progress')) localStorage.setItem('hanasu.progress', saved);
  }, old);
  await page.goto('/');
  // Asked once whether to be shown the way. Saying no leaves the game as it was.
  await page.getByRole('button', { name: 'No, keep it as it is' }).click();
  await expect(page.getByRole('button', { name: /2 phrases to bring back/ })).toBeVisible();
  await expect(page.getByRole('img', { name: '3 of 3 stamps' })).toBeVisible();
  expect(await page.evaluate(() => localStorage.getItem('hanasu.progress.v1'))).toBe(old);
  await page.goto('/#/progress');
  await expect(page.getByText('sentences said out loud')).toBeVisible();
  await expect(page.getByText('14', { exact: true }).first()).toBeVisible();
  await page.goto('/#/settings');
  await expect(page.getByRole('button', { name: 'Slow' }).last()).toHaveAttribute('aria-pressed', 'true');
});

test('answering quietly works all the way through the first run', async ({ page }) => {
  await phone(page);
  await page.goto('/');
  await page.getByRole('button', { name: 'I can’t speak just now' }).click();
  await page.getByRole('button', { name: 'Test me' }).click();
  await expect(page.getByText('Tap the pieces in order')).toBeVisible();
  for (let i = 0; i < 2; i++) await page.getByRole('button', { name: 'I don’t know this one yet' }).click();
  await expect(page.getByText('Everyone starts here')).toBeVisible();
  await page.getByRole('button', { name: 'Look around first' }).click();
  await expect(page.getByRole('heading', { name: 'Your neighbourhood' })).toBeVisible();
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Your neighbourhood' })).toBeVisible();
});
