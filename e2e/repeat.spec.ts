import { expect, test, type Page } from '@playwright/test';
import { settled } from './player.js';

/** Notes every voice recording started and stopped. The koto and taps aren't at the voices' rate. */
const listenIn = (page: Page) =>
  page.addInitScript(() => {
    const heard = { started: 0, stopped: 0, phone: 0 };
    Object.assign(window, { heard });
    const { start, stop } = AudioBufferSourceNode.prototype;
    AudioBufferSourceNode.prototype.start = function (this: AudioBufferSourceNode, ...when) {
      if (this.buffer?.sampleRate === 24_000 && !this.loop) heard.started++;
      start.apply(this, when);
    };
    AudioBufferSourceNode.prototype.stop = function (this: AudioBufferSourceNode, ...when) {
      if (this.buffer?.sampleRate === 24_000) heard.stopped++;
      stop.apply(this, when);
    };
    class Line {
      onend: (() => void) | null = null;
      constructor(readonly text: string) {}
    }
    const voice = { getVoices: () => [{ name: 'Kyoko', lang: 'ja-JP' }], cancel: () => {}, addEventListener: () => {}, speak: (line: Line) => {
        if (line.text.trim()) heard.phone++;
        setTimeout(() => line.onend?.(), 30);
      } };
    Object.assign(window, { SpeechSynthesisUtterance: Line });
    Object.defineProperty(window, 'speechSynthesis', { value: voice });
  });
const heard = (page: Page) => page.evaluate(() => (window as unknown as { heard: { started: number; stopped: number; phone: number } }).heard);
const saved = (page: Page) => page.evaluate(() => localStorage.getItem('hanasu.progress'));
const sign = (page: Page) => page.locator('[data-phase]');

test('first hello plays through with no connection, and saves nothing', async ({ page, context }) => {
  test.setTimeout(150_000);
  await listenIn(page);
  await settled(page);
  await page.goto('/#/scene/first-hello');
  await page.evaluate(() => navigator.serviceWorker.ready);
  // Heard once online, so the voices are on the phone.
  await page.getByRole('button', { name: 'Listen and repeat' }).click();
  await expect.poll(async () => (await heard(page)).started).toBeGreaterThan(0);
  await context.setOffline(true);
  await page.goto('/#/scene/first-hello');
  await page.reload();
  const before = await saved(page);
  const from = (await heard(page)).started;
  await page.getByRole('button', { name: 'Listen and repeat' }).click();
  await expect(sign(page)).toHaveText(/Your turn: say it/, { timeout: 15_000 });
  await page.screenshot({ path: 'output/repeat/turn.png' });
  await expect(sign(page)).toHaveText(/Listen again/, { timeout: 15_000 });
  await page.screenshot({ path: 'output/repeat/again.png' });
  await expect(page.getByRole('heading', { name: 'That’s all of them' })).toBeVisible({ timeout: 90_000 });
  await page.screenshot({ path: 'output/repeat/finish.png' });
  // Four phrases, twice each.
  expect((await heard(page)).started - from).toBe(8);
  expect((await heard(page)).phone).toBe(0);
  expect(await saved(page)).toBe(before);
});

test('pause, hiding the app and leaving each stop the sound, and only a tap goes on', async ({ page }) => {
  test.setTimeout(90_000);
  await listenIn(page);
  await settled(page);
  await page.goto('/#/scene/first-hello');
  const before = await saved(page);
  await page.getByRole('button', { name: 'Listen and repeat' }).click();
  await expect.poll(async () => (await heard(page)).started).toBe(1);
  await page.getByRole('button', { name: 'Pause' }).click();
  await expect(sign(page)).toHaveText('Paused');
  expect((await heard(page)).stopped).toBe(1);
  await page.screenshot({ path: 'output/repeat/paused.png' });

  await page.getByRole('button', { name: 'Continue' }).click();
  await expect.poll(async () => (await heard(page)).started).toBe(2);
  await page.evaluate(() => {
    Object.defineProperty(document, 'hidden', { configurable: true, value: true });
    document.dispatchEvent(new Event('visibilitychange'));
  });
  await expect(sign(page)).toHaveText('Paused');
  expect((await heard(page)).stopped).toBe(2);
  await page.evaluate(() => {
    Object.defineProperty(document, 'hidden', { configurable: true, value: false });
    document.dispatchEvent(new Event('visibilitychange'));
  });
  await page.waitForTimeout(3000);
  expect((await heard(page)).started).toBe(2);

  await page.getByRole('button', { name: 'Continue' }).click();
  await expect.poll(async () => (await heard(page)).started).toBe(3);
  await page.getByRole('link', { name: 'Back' }).click();
  await expect(page.getByRole('heading', { name: 'What you’ll be able to say' })).toBeVisible();
  expect((await heard(page)).stopped).toBe(3);
  await page.screenshot({ path: 'output/repeat/scene.png' });
  await page.waitForTimeout(8000);
  expect((await heard(page)).started).toBe(3);
  expect(await saved(page)).toBe(before);
});

test('with no sound it says so and waits, and a link waits for a tap', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'speechSynthesis', { value: { getVoices: () => [{ name: 'Alex', lang: 'en-US' }], cancel: () => {}, addEventListener: () => {}, speak: () => {} } });
  });
  await page.route('**/audio/**/*.bin', (route) => route.abort());
  await settled(page);
  await page.setViewportSize({ width: 360, height: 640 });
  await page.goto('/#/repeat/first-hello');
  await expect(sign(page)).toHaveText('Ready when you are');
  await page.getByRole('button', { name: 'Start' }).click();
  await expect(page.getByRole('alert')).toContainText('that line didn’t play', { timeout: 20_000 });
  await expect(sign(page)).toHaveText('Paused');
  await page.screenshot({ path: 'output/repeat/silent.png' });
  await page.waitForTimeout(8000);
  await expect(page.getByText('1 of 4')).toBeVisible();
  await page.getByRole('button', { name: 'Skip' }).press('Enter');
  await expect(page.getByText('2 of 4')).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
});
