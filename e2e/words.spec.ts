import { expect, test } from '@playwright/test';
import { phone, speak } from './player.js';

test.use({ contextOptions: { reducedMotion: 'reduce' }, actionTimeout: 15_000, viewport: { width: 390, height: 844 } });

const enter = async (page: import('@playwright/test').Page, scene: string) => {
  await phone(page);
  await page.goto('/');
  await page.getByRole('button', { name: /still learning the basics/ }).click();
  await page.waitForURL(/#\/today/);
  await page.goto(`/#/talk/${scene}`);
  const door = page.getByRole('button', { name: 'Tap to go in' });
  await door.or(page.locator('.answer-help')).first().waitFor();
  if (await door.isVisible()) await door.click();
};

test('a word in what to say, or in what they said, opens a slip that closes easily', async ({ page }) => {
  await enter(page, 'first-this');
  const help = page.locator('.answer-help');
  const theirs = page.getByRole('list', { name: 'They said' });
  // Their line first.
  await theirs.getByRole('button', { name: 'です' }).click();
  await expect(theirs.locator('.word-slip')).toContainText('is, am');
  // Opening another elsewhere closes it, and Play still plays at the first tap.
  await page.evaluate(() => (window.heard = ''));
  await theirs.getByRole('button', { name: 'Play', exact: true }).click();
  await expect(page.locator('.word-slip')).toHaveCount(0);
  await expect.poll(() => page.evaluate(() => window.heard)).not.toBe('');

  // By keyboard: open with Enter, close with Escape, back on the word.
  const ikura = help.getByRole('button', { name: 'いくら' });
  await ikura.press('Enter');
  await expect(help.locator('.word-slip')).toContainText('how much');
  await page.keyboard.press('Escape');
  await expect(help.locator('.word-slip')).toHaveCount(0);
  await expect(ikura).toBeFocused();

  // On to buying it.
  for (const said of ['いくらですか', null]) {
    const line = said ?? (await help.locator('[lang="ja"]').first().evaluate((el) => [...el.querySelectorAll('rt')].reduce((text, rt) => text.replace(rt.textContent ?? '', ''), el.textContent ?? '')));
    await speak(page, line);
    await page.getByRole('button', { name: 'Continue' }).click();
  }
  const kudasai = help.getByRole('button', { name: 'ください' });
  await kudasai.waitFor();
  await page.screenshot({ path: 'output/words-before.png' });
  await kudasai.click();
  const slip = help.locator('.word-slip');
  await expect(slip).toContainText('kudasai');
  await expect(slip).toContainText('please give me');
  await expect(kudasai).toHaveAttribute('aria-expanded', 'true');
  await page.screenshot({ path: 'output/words-390.png', fullPage: true });
  await help.getByRole('button', { name: 'を' }).click();
  await expect(slip).toContainText('marks the thing you want');
  await expect(slip).toContainText(' o ');
  await expect(page.getByRole('button', { name: 'Speak', exact: true })).toBeVisible();
  await page.setViewportSize({ width: 360, height: 780 });
  await page.screenshot({ path: 'output/words-360.png', fullPage: true });
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
  await slip.getByRole('button', { name: 'Close' }).click();
  await expect(page.locator('.word-slip')).toHaveCount(0);
});

test('other scenes have nothing to tap', async ({ page }) => {
  await enter(page, 'cafe');
  await expect(page.locator('.answer-help')).toBeVisible();
  await expect(page.locator('.word')).toHaveCount(0);
});
