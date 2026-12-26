import { expect, test } from '@playwright/test';
import { answerDrill, phone, speak } from './player.js';

test.use({ contextOptions: { reducedMotion: 'reduce' }, actionTimeout: 15_000 });

const start = Date.parse('2026-12-25T07:30:00');

test('the basics: no test, and every phrase is shown and copied before it is asked for', async ({ page }) => {
  await phone(page);
  await page.goto('/');
  await page.getByRole('button', { name: /still learning the basics/ }).click();
  // A lesson first: the line, its romaji and what it means.
  await expect(page.getByRole('heading', { name: /./, level: 2 })).toBeVisible();
  await expect(page.getByText('Listen and copy')).toBeVisible();
  await expect(page.locator('.spoken-line')).toBeVisible();
  await answerDrill(page);
  await page.getByRole('button', { name: 'Next' }).click();
  // Then it is asked for, with the answer still there to read.
  await expect(page.locator('.answer-help[data-stage="0"]')).toBeVisible();
});

test('in a conversation the help fades as a phrase comes out, and one tap brings it back', async ({ page }) => {
  await phone(page);
  await page.goto('/#/talk/konbini');
  await page.getByRole('button', { name: 'Tap to go in' }).click();
  const help = page.locator('.answer-help');
  await expect(help).toContainText('Say this');
  await expect(help).toContainText('hai, onegaishimasu');
  // What was said to her is on view, with its meaning.
  await expect(page.getByRole('list', { name: 'They said' })).toContainText('Shall I heat up');
  await expect(page.getByRole('button', { name: /Hint/ })).toHaveCount(0);
  await help.getByRole('button', { name: 'Hide romaji' }).click();
  await expect(help).not.toContainText('hai, onegaishimasu');

  // Said twice, the phrase comes up with a gap.
  for (let i = 0; i < 2; i++) {
    await page.goto('/#/settings');
    await page.goto('/#/talk/konbini');
    await page.getByRole('button', { name: 'Tap to go in' }).or(help).first().waitFor();
    if (await page.getByRole('button', { name: 'Tap to go in' }).isVisible()) await page.getByRole('button', { name: 'Tap to go in' }).click();
    await speak(page, 'はい、お願いします');
    await expect(page.getByText('Sounds natural')).toBeVisible();
  }
  await page.reload();
  await page.getByRole('button', { name: 'Tap to go in' }).click();
  await expect(help).toContainText('＿＿');
  await page.getByRole('button', { name: 'Show me what to say' }).click();
  await expect(help).toContainText('Say this');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
});

test('someone who was already playing is offered the gentler way once, and loses nothing', async ({ page }) => {
  const saved = JSON.stringify({
    schemaVersion: 2,
    createdAt: start,
    settings: { furigana: 'always', romaji: false, speechRate: 1, quietMode: false, dailyGoalSentences: 10, partner: 'scripted' },
    scenarios: { konbini: { plays: 2, stamps: 2, finishedTwistIds: [], lastPlayedAt: start } },
    mastery: {},
    days: [{ date: '2026-12-25', sentencesSpoken: 9, practiceMs: 200_000 }],
    unprompted: {},
  });
  await phone(page);
  await page.addInitScript((text) => {
    if (!localStorage.getItem('hanasu.progress')) localStorage.setItem('hanasu.progress', text);
  }, saved);
  await page.goto('/');
  await page.getByRole('button', { name: 'Yes, show me first' }).click();
  await expect(page.getByRole('img', { name: '2 of 3 stamps' })).toBeVisible();
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Your neighbourhood' })).toBeVisible();
  await page.goto('/#/settings');
  await expect(page.getByRole('button', { name: 'Show me', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByRole('switch', { name: /Romaji/ })).toBeChecked();
});
