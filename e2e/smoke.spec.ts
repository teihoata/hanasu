import { expect, test, type Page } from '@playwright/test';

/** Stands in for the phone's recogniser: each press of the mic "hears" the next line. */
async function fakeRecogniser(page: Page, lines: string[]) {
  await page.addInitScript((queue) => {
    localStorage.setItem('hanasu.speech-notice', 'yes');
    class Fake {
      onresult: ((e: unknown) => void) | null = null;
      onend: (() => void) | null = null;
      start() {
        setTimeout(() => {
          const transcript = queue.shift() ?? '';
          this.onresult?.({ results: [Object.assign([{ transcript, confidence: 0.9 }], { isFinal: true })] });
          this.onend?.();
        }, 150);
      }
      stop() {}
      abort() {}
    }
    Object.assign(window, { SpeechRecognition: Fake, webkitSpeechRecognition: Fake });
  }, lines);
}

const noRecogniser = (page: Page) =>
  page.addInitScript(() => Object.assign(window, { SpeechRecognition: undefined, webkitSpeechRecognition: undefined }));

test('map to conversation to summary, by voice', async ({ page }) => {
  await fakeRecogniser(page, ['はい、お願いします', '袋を大丈夫です', '袋は大丈夫です', 'はい、二膳お願いします', 'カードでお願いします']);
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Your neighbourhood' })).toBeVisible();
  await page.getByRole('link', { name: /Convenience store/ }).click();
  await page.getByRole('button', { name: /Your turn/ }).click();

  const mic = page.getByRole('button', { name: 'Speak', exact: true });
  await mic.click();
  await page.getByRole('button', { name: 'Continue' }).click();
  // A slip is named, and can be tried again.
  await mic.click();
  await expect(page.getByText('So close')).toBeVisible();
  await expect(page.getByText(/Use は here, not を/)).toBeVisible();
  await page.getByRole('button', { name: 'Try again' }).click();
  await mic.click();
  await page.getByRole('button', { name: 'Continue' }).click();
  for (let i = 0; i < 2; i++) {
    await mic.click();
    await page.getByRole('button', { name: 'Continue' }).click();
  }
  await expect(page.getByRole('heading', { name: 'Convenience store done' })).toBeVisible();

  await page.getByRole('button', { name: 'Back to the street' }).click();
  await expect(page.getByRole('img', { name: '2 of 3 stamps' })).toBeVisible();
});

test('typing and tiles work where the phone cannot listen, and offline', async ({ page, context }) => {
  await noRecogniser(page);
  await page.goto('/#/talk/konbini');
  await expect(page.getByRole('button', { name: 'Record yourself' })).toBeVisible();
  await page.getByRole('button', { name: /Type/ }).click();
  await page.getByLabel('Type your answer in kana or romaji').fill('hai, onegaishimasu');
  await page.getByRole('button', { name: 'Say', exact: true }).click();
  await expect(page.getByText('Sounds natural')).toBeVisible();

  await page.goto('/#/drill/konbini');
  await page.getByRole('button', { name: 'A bag' }).click();
  await expect(page.getByText('You caught it!')).toBeVisible();

  await page.evaluate(() => navigator.serviceWorker.ready);
  await context.setOffline(true);
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Convenience store warm up' })).toBeVisible();
});

test('a warm up runs to its summary, and settings stick', async ({ page }) => {
  await noRecogniser(page);
  await page.goto('/#/drill/konbini');
  await page.getByRole('button', { name: 'A bag' }).click();
  await page.getByRole('button', { name: 'Next' }).click();
  for (let i = 0; i < 4; i++) await page.getByRole('button', { name: 'Skip' }).click();
  await expect(page.getByRole('button', { name: 'Back to the street' })).toBeVisible();

  await page.goto('/#/settings');
  await page.getByRole('switch', { name: /Romaji/ }).check();
  await page.reload();
  await expect(page.getByRole('switch', { name: /Romaji/ })).toBeChecked();
  // Nothing may be wider than the phone.
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
});
