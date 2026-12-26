import { expect, test, type Page } from '@playwright/test';
import { toTheStreet } from './player.js';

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
  // The partner really speaks here, in real time.
  test.slow();
  await fakeRecogniser(page, ['はい、お願いします', '袋を大丈夫です', '袋は大丈夫です', 'はい、二膳お願いします', 'カードでお願いします']);
  await page.goto('/');
  await toTheStreet(page);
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
  // With no voice, the goodbye stays up for as long as it takes to read: about four seconds.
  await expect(page.getByRole('heading', { name: 'Convenience store done' })).toBeVisible({ timeout: 15_000 });

  await page.getByRole('button', { name: 'Back to the street' }).click();
  await expect(page.getByRole('img', { name: '1 of 3 stamps' })).toBeVisible();
});

test('typing and tiles work where the phone cannot listen, and offline', async ({ page, context }) => {
  await noRecogniser(page);
  await page.goto('/#/talk/konbini');
  // Opened from a link: browsers stay silent until a tap, so the curtain waits for one.
  await page.getByRole('button', { name: 'Tap to go in' }).click();
  await expect(page.getByRole('button', { name: 'Record yourself' })).toBeVisible();
  await page.getByRole('button', { name: /Type/ }).click();
  await page.getByLabel('Type your answer in kana or romaji').fill('hai, onegaishimasu');
  await page.getByRole('button', { name: 'Say', exact: true }).click();
  await expect(page.getByText('Sounds natural')).toBeVisible();

  await page.goto('/#/drill/konbini');
  // Someone new copies a line before being quizzed on one.
  await page.getByRole('button', { name: 'Skip' }).click();
  await page.getByRole('button', { name: 'A bag' }).click();
  await expect(page.getByText('You caught it!')).toBeVisible();

  await page.evaluate(() => navigator.serviceWorker.ready);
  await context.setOffline(true);
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Convenience store warm up' })).toBeVisible();
  // The lettering is saved too, not only the pages.
  expect(await page.evaluate(() => document.fonts.load('700 20px "Zen Maru Gothic"', '袋温駅').then((faces) => faces.length))).toBeGreaterThan(0);
});

test('a warm up runs to its summary, and settings stick', async ({ page }) => {
  await noRecogniser(page);
  await page.goto('/#/drill/konbini');
  await page.getByRole('button', { name: 'Tap to go in' }).click();
  await page.getByRole('button', { name: 'Skip' }).click();
  await page.getByRole('button', { name: 'A bag' }).click();
  await page.getByRole('button', { name: 'Next' }).click();
  for (let i = 0; i < 3; i++) await page.getByRole('button', { name: 'Skip' }).click();
  await expect(page.getByRole('button', { name: 'Back to the street' })).toBeVisible();

  await page.goto('/#/settings');
  await page.getByRole('switch', { name: /Romaji/ }).uncheck();
  await page.reload();
  await expect(page.getByRole('switch', { name: /Romaji/ })).not.toBeChecked();
  // Nothing may be wider than the phone.
  for (const path of ['/', '/#/progress', '/#/scene/making-friends', '/#/settings']) {
    await page.goto(path);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  }
});

test('a blocked microphone says so, offers another way, and can be tried again', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('hanasu.speech-notice', 'yes');
    class Blocked {
      onerror: ((e: unknown) => void) | null = null;
      start() {
        setTimeout(() => this.onerror?.({ error: 'not-allowed' }), 20);
      }
      stop() {}
      abort() {}
    }
    Object.assign(window, { SpeechRecognition: Blocked, webkitSpeechRecognition: Blocked });
  });
  await page.goto('/#/talk/cafe');
  await page.getByRole('button', { name: 'Tap to go in' }).click();
  await page.getByRole('button', { name: 'Speak', exact: true }).click();
  await expect(page.getByText(/The microphone is off for Hanasu/)).toBeVisible();
  await expect(page.getByRole('button', { name: 'Record yourself' })).toBeVisible();
  await page.getByRole('button', { name: 'Try the microphone again' }).click();
  await expect(page.getByRole('button', { name: 'Speak', exact: true })).toBeVisible();
});

test('progress can be saved to a file and restored', async ({ page }) => {
  await page.goto('/#/talk/konbini');
  await page.evaluate(() => Object.assign(navigator, { canShare: undefined }));
  await page.getByRole('button', { name: 'Tap to go in' }).click();
  await page.getByRole('button', { name: 'Type' }).click();
  await page.getByLabel(/Type your answer/).fill('hai, onegaishimasu');
  await page.getByRole('button', { name: 'Say', exact: true }).click();
  await expect(page.getByText('Sounds natural')).toBeVisible();
  await page.evaluate(() => (location.hash = '/progress'));
  const [download] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Save a copy' }).click()]);
  const file = await download.path();
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await expect(page.getByLabel('Build it')).toHaveAttribute('aria-valuenow', '0');
  page.on('dialog', (dialog) => void dialog.accept());
  await page.getByLabel('Progress file').setInputFiles({ name: 'bad.json', mimeType: 'application/json', buffer: Buffer.from('{}') });
  await expect(page.getByText(/isn’t a Hanasu progress file/)).toBeVisible();
  await page.getByLabel('Progress file').setInputFiles(file);
  await expect(page.getByText('Your progress is back.')).toBeVisible();
  await expect(page.getByLabel('Build it')).not.toHaveAttribute('aria-valuenow', '0');
});
