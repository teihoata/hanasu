import { expect, test } from '@playwright/test';

test('opens, answers the first line, and works offline', async ({ page, context }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Show what people say' }).click();
  await expect(page.getByText('Sounds natural').first()).toBeVisible();

  await page.evaluate(() => navigator.serviceWorker.ready);
  await context.setOffline(true);
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Hanasu' })).toBeVisible();
});
