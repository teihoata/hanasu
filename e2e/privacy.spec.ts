import { expect, test } from '@playwright/test';
import { toTheStreet } from './player.js';

// The store links to this address, so it must be the policy itself, not the app, however she gets there.
test('the privacy page opens from Settings and directly, with the service worker in charge', async ({ page, context }) => {
  await page.goto('/');
  await toTheStreet(page);
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.reload();
  await expect.poll(() => page.evaluate(() => !!navigator.serviceWorker.controller)).toBe(true);

  const heading = page.getByRole('heading', { name: 'Hanasu privacy policy' });
  await page.goto('/#/settings');
  await page.getByRole('link', { name: 'Privacy policy' }).click();
  await expect(heading).toBeVisible();
  await page.getByRole('link', { name: 'Back to Hanasu' }).click();
  await expect(page.getByRole('heading', { name: 'Your neighbourhood' })).toBeVisible();

  await page.goto('/privacy.html');
  await expect(heading).toBeVisible();
  // Links are often passed on with something after the address.
  await page.goto('/privacy.html?from=store');
  await expect(heading).toBeVisible();
  await context.setOffline(true);
  await page.goto('/privacy.html');
  await expect(heading).toBeVisible();
});
