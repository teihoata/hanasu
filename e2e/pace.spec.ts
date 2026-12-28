import { expect, test, type Page } from '@playwright/test';
import { holdSession, phone, settled } from './player.js';

test.use({ contextOptions: { reducedMotion: 'reduce' }, actionTimeout: 15_000 });

const fits = async (page: Page) => expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize()?.width ?? 0);
const savedPace = (page: Page) => page.evaluate(() => (JSON.parse(localStorage.getItem('hanasu.progress') ?? '{}') as { settings: { pace?: string } }).settings.pace);

test('Too hard on the look back is kept, and shown in Settings', async ({ page }) => {
  test.setTimeout(240_000);
  await page.setViewportSize({ width: 360, height: 780 });
  await phone(page);
  await settled(page);
  // Shown the way, as anyone new is.
  await page.addInitScript(() => {
    const saved = JSON.parse(localStorage.getItem('hanasu.progress') ?? '{}') as { createdAt: number; settings: { support: string } };
    if (saved.createdAt !== 0 || saved.settings.support !== 'none') return;
    localStorage.setItem('hanasu.progress', JSON.stringify({ ...saved, createdAt: 1, settings: { ...saved.settings, support: 'full' } }));
  });
  await page.goto('/#/today');
  await page.getByRole('button', { name: /Tap to/ }).click();
  await holdSession(page);

  const felt = page.getByRole('group', { name: 'How did that feel?' });
  // Nothing is chosen for her, and she may leave without choosing.
  await expect(felt.getByRole('button', { pressed: true })).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Done for today' })).toBeEnabled();
  expect(await savedPace(page)).toBeUndefined();
  await felt.getByRole('button', { name: 'About right' }).click();
  expect(await savedPace(page)).toBeUndefined();

  // By keyboard.
  await felt.getByRole('button', { name: 'Too hard' }).press('Enter');
  await expect(felt.getByRole('button', { name: 'Too hard' })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByRole('status').filter({ hasText: 'good goes' })).toBeVisible();
  await fits(page);
  await felt.scrollIntoViewIfNeeded();
  await page.screenshot({ path: 'output/pace/look-back.png' });

  await page.reload();
  await page.goto('/#/settings');
  const setting = page.getByRole('group', { name: 'How does the pace feel?' });
  await expect(setting.getByRole('button', { name: 'Too hard' })).toHaveAttribute('aria-pressed', 'true');
  await setting.scrollIntoViewIfNeeded();
  await fits(page);
  await page.screenshot({ path: 'output/pace/settings.png' });
  await setting.getByRole('button', { name: 'About right' }).click();
  expect(await savedPace(page)).toBe('steady');
});
