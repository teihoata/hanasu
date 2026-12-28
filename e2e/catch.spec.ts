import { expect, test, type Page } from '@playwright/test';
import { settled } from './player.js';

/**
 * Notes every play of a line, as the seconds of sound in it, and everything given to the phone's own
 * voice. A line can be several recordings, all started in one go, so those count as one play.
 */
const listenIn = (page: Page) =>
  page.addInitScript(() => {
    const heard = { plays: [] as number[], phone: [] as string[] };
    let starting = false;
    Object.assign(window, { heard });
    const start = AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start = function (this: AudioBufferSourceNode, ...when) {
      const data = this.buffer?.getChannelData(0) ?? new Float32Array();
      // The voices are made at 24 kHz; the taps and chimes at the phone's own rate.
      if (this.buffer?.sampleRate === 24_000 && data.some((v) => Math.abs(v) > 0.1)) {
        if (!starting) {
          starting = true;
          heard.plays.push(0);
          queueMicrotask(() => (starting = false));
        }
        heard.plays.push((heard.plays.pop() ?? 0) + this.buffer.duration);
      }
      start.apply(this, when);
    };
    class Line {
      onend: (() => void) | null = null;
      constructor(readonly text: string) {}
    }
    const voice = { getVoices: () => [{ name: 'Kyoko', lang: 'ja-JP' }], cancel: () => {}, addEventListener: () => {}, speak: (line: Line) => {
        if (line.text.trim()) heard.phone.push(line.text);
        setTimeout(() => line.onend?.(), 30);
      } };
    Object.assign(window, { SpeechSynthesisUtterance: Line });
    Object.defineProperty(window, 'speechSynthesis', { value: voice });
  });
const heard = (page: Page) => page.evaluate(() => (window as unknown as { heard: { plays: number[]; phone: string[] } }).heard);

test('catch the detail at the food stall: six rounds by ear, then the words', async ({ page }) => {
  test.slow();
  await listenIn(page);
  await settled(page);
  await page.setViewportSize({ width: 360, height: 780 });
  await page.goto('/#/scene/first-this');
  const button = page.getByRole('button', { name: 'Catch the detail' });
  await expect(button).toBeVisible();
  await page.screenshot({ path: 'output/catch/scene.png' });
  await button.click();
  await expect(page).toHaveURL(/#\/catch\/first-this/);

  const lines: string[] = [];
  for (let round = 1; round <= 6; round++) {
    await expect(page.getByRole('progressbar', { name: `Drill ${round} of 6` })).toBeVisible();
    const choices = page.locator('.choice');
    await expect(choices).toHaveCount(3);
    await expect.poll(async () => (await heard(page)).plays.length).toBeGreaterThan(0);
    // Nothing to read until she has answered.
    await expect(page.locator('.bubble [lang="ja"]')).toHaveCount(0);
    if (round === 1) {
      const before = (await heard(page)).plays.length;
      /** Waits for the tap's play, then a moment more in case a second one follows. */
      const playsOnce = async (name: string, count: number) => {
        await page.getByRole('button', { name, exact: true }).click();
        await expect.poll(async () => (await heard(page)).plays.length).toBeGreaterThanOrEqual(count);
        await page.waitForTimeout(500);
        expect((await heard(page)).plays).toHaveLength(count);
      };
      await playsOnce('Play', before + 1);
      await playsOnce('Play slowly', before + 2);
      const [natural = 0, slow = 0] = (await heard(page)).plays.slice(-2);
      expect(slow).toBeGreaterThan(natural * 1.3);
      await page.screenshot({ path: 'output/catch/asked.png' });
      // By keyboard.
      await choices.first().focus();
      await page.keyboard.press('Enter');
    } else await choices.first().click();

    const line = page.locator('.bubble [lang="ja"]').first();
    await expect(line).toBeVisible();
    lines.push(await line.innerText());
    // What is marked right is what the line that played means.
    const meaning = (await page.locator('.bubble span.text-sm').last().innerText()).toLowerCase();
    const right = (await page.locator('.choice[data-state="right"]').innerText()).trim().toLowerCase();
    expect(meaning).toContain(right);
    for (const wrong of await page.locator('.choice[data-state="other"]').allInnerTexts()) expect(meaning).not.toContain(wrong.replace(/^\d\s*/, '').trim().toLowerCase());
    if (round === 1) await page.screenshot({ path: 'output/catch/answered.png' });
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
    await page.getByRole('button', { name: round === 6 ? 'Finish' : 'Next' }).click();
  }
  expect(new Set(lines).size).toBe(6);
  // Every one of them from the recordings.
  expect((await heard(page)).phone).toEqual([]);
  await expect(page.getByRole('heading', { name: /catch the detail done/ })).toBeVisible();
  await page.screenshot({ path: 'output/catch/done.png' });
});

test('with no voice at all, the words still wait for the answer', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'speechSynthesis', { value: { getVoices: () => [], cancel: () => {}, addEventListener: () => {}, speak: () => {} } });
  });
  await page.route('**/audio/*.bin', (route) => route.abort());
  await settled(page);
  await page.goto('/#/catch/first-this');
  await page.getByRole('button', { name: 'Tap to go in' }).click();
  await expect(page.getByRole('alert')).toContainText('that line didn’t play');
  await expect(page.locator('.bubble [lang="ja"]')).toHaveCount(0);
});
