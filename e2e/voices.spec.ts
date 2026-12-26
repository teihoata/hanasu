import { expect, test, type Page } from '@playwright/test';

/** Notes every sound played and every line given to the phone's own voice. */
const listenIn = (page: Page) =>
  page.addInitScript(() => {
    const heard = { sounds: [] as { seconds: number; loop: boolean; loud: number }[], phone: [] as string[] };
    Object.assign(window, { heard });
    const start = AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start = function (this: AudioBufferSourceNode, ...when) {
      const data = this.buffer?.getChannelData(0) ?? new Float32Array();
      heard.sounds.push({ seconds: this.buffer?.duration ?? 0, loop: this.loop, loud: data.reduce((max, v) => Math.max(max, Math.abs(v)), 0) });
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
    Object.assign(window, { SpeechSynthesisUtterance: Line, SpeechRecognition: undefined, webkitSpeechRecognition: undefined });
    Object.defineProperty(window, 'speechSynthesis', { value: voice });
  });
/** The koto and the taps are made at the phone's own rate, the voices at 24 kHz. Only sounds long enough to be a line count. */
const heard = (page: Page) => page.evaluate(() => (window as unknown as { heard: { sounds: { seconds: number; loop: boolean; loud: number }[]; phone: string[] } }).heard);

test('the partner speaks from the recordings, and again with no connection', async ({ page, context }) => {
  const fetched: string[] = [];
  page.on('request', (request) => request.url().includes('/audio/') && fetched.push(new URL(request.url()).pathname));
  await listenIn(page);
  await page.goto('/#/');
  await page.getByRole('button', { name: 'Skip, start from the beginning' }).click();
  // Nothing big is fetched until a place is opened.
  expect(fetched.filter((path) => path.endsWith('.bin'))).toEqual([]);

  await page.goto('/#/scene/konbini');
  await page.getByRole('button', { name: 'Listen in' }).click();
  await expect.poll(async () => (await heard(page)).sounds.filter((sound) => sound.loud > 0.1).length).toBeGreaterThan(1);
  expect(fetched.filter((path) => path.endsWith('.bin'))).toEqual([expect.stringMatching(/^\/audio\/konbini-\w+\.bin$/)]);

  await page.evaluate(() => navigator.serviceWorker.ready);
  await context.setOffline(true);
  await page.reload();
  await page.getByRole('button', { name: 'Listen in' }).click();
  await expect.poll(async () => (await heard(page)).sounds.filter((sound) => sound.loud > 0.1).length).toBeGreaterThan(1);
  expect((await heard(page)).phone).toEqual([]);
  // Somewhere she has never been: the phone's own voice stands in.
  await page.goto('/#/scene/taxi');
  await page.getByRole('button', { name: 'Listen in' }).click();
  await expect.poll(async () => (await heard(page)).phone.length).toBeGreaterThan(0);
});

test('slow is the same line, slower', async ({ page }) => {
  await listenIn(page);
  await page.goto('/#/settings');
  const last = async () => (await heard(page)).sounds.filter((sound) => sound.loud > 0.1).at(-1)?.seconds ?? 0;
  await page.getByRole('button', { name: 'Play', exact: true }).click();
  await expect.poll(last).toBeGreaterThan(0.4);
  const natural = await last();
  await page.getByRole('button', { name: 'Play slowly' }).click();
  await expect.poll(last).toBeGreaterThan(natural * 1.3);
  expect((await heard(page)).phone).toEqual([]);
});

test('settings credit the voices and save them all for offline', async ({ page }) => {
  test.slow();
  await page.goto('/#/settings');
  await page.getByText('Credits').click();
  await expect(page.getByText('VOICEVOX:四国めたん')).toBeVisible();
  await expect(page.getByText(/Voices saved for \d+ of 25 places/)).toBeVisible();
  await page.getByRole('button', { name: /Save them all/ }).click();
  await expect(page.getByText('All the voices are on this phone')).toBeVisible({ timeout: 60_000 });
});

test('background sound is off until asked for, and is remembered', async ({ page }) => {
  await listenIn(page);
  await page.goto('/#/talk/izakaya');
  await page.getByRole('button', { name: 'Tap to go in' }).click();
  const background = page.getByRole('button', { name: 'Background sound' });
  await expect(background).toHaveAttribute('aria-pressed', 'false');
  expect((await heard(page)).sounds.some((sound) => sound.loop)).toBe(false);
  await background.click();
  await expect.poll(async () => (await heard(page)).sounds.filter((sound) => sound.loop && sound.seconds > 16).length).toBe(1);
  await page.reload();
  await expect(background).toHaveAttribute('aria-pressed', 'true');
});

test('a slow connection is waited for once, then the phone’s own voice carries on', async ({ page }) => {
  test.slow();
  await listenIn(page);
  await page.route('**/audio/konbini-*.bin', () => {});
  await page.goto('/#/scene/konbini');
  const listen = page.getByRole('button', { name: 'Listen in' });
  await listen.click();
  await expect.poll(async () => (await heard(page)).phone.length, { timeout: 15_000 }).toBeGreaterThan(0);
  const began = Date.now();
  await expect.poll(async () => (await heard(page)).phone.length, { timeout: 15_000 }).toBeGreaterThan(2);
  expect(Date.now() - began).toBeLessThan(5500);
});

/** No Japanese voice of its own, as on many computers. */
const noPhoneVoice = (page: Page) =>
  page.addInitScript(() => {
    Object.defineProperty(window, 'speechSynthesis', { value: { getVoices: () => [{ name: 'Alex', lang: 'en-US' }], cancel: () => {}, addEventListener: () => {}, speak: () => {} } });
  });

test('a line that can’t be heard says so, and plays when tried again', async ({ page }) => {
  await listenIn(page);
  await noPhoneVoice(page);
  await page.route('**/audio/*.bin', (route) => route.abort());
  await page.goto('/#/settings');
  await page.getByRole('button', { name: 'Play', exact: true }).click();
  const notice = page.getByRole('alert');
  await expect(notice).toContainText('that line didn’t play');
  await page.unroute('**/audio/*.bin');
  await notice.getByRole('button', { name: 'Try again' }).click();
  await expect.poll(async () => (await heard(page)).sounds.filter((sound) => sound.loud > 0.1).length).toBe(1);
  await expect(notice).toBeHidden();
});

test('sound that is stuck is said, not left silent, and Try again starts it over', async ({ page }) => {
  await listenIn(page);
  await noPhoneVoice(page);
  // The first sound context never wakes, as happens on some phones after a call.
  await page.addInitScript(() => {
    const Real = window.AudioContext;
    let made = 0;
    window.AudioContext = class extends Real {
      private stuck = made++ === 0;
      override get state() {
        return this.stuck ? 'suspended' : super.state;
      }
    };
  });
  await page.goto('/#/settings');
  await page.getByRole('button', { name: 'Play', exact: true }).click();
  const notice = page.getByRole('alert');
  await expect(notice).toBeVisible();
  await notice.getByRole('button', { name: 'Try again' }).click();
  await expect.poll(async () => (await heard(page)).sounds.filter((sound) => sound.loud > 0.1).length).toBe(1);
  await expect(notice).toBeHidden();
});

test('a spoilt saved voice pack is fetched afresh', async ({ page }) => {
  await listenIn(page);
  await page.goto('/#/settings');
  const last = async () => (await heard(page)).sounds.filter((sound) => sound.loud > 0.1).length;
  await page.getByRole('button', { name: 'Play', exact: true }).click();
  await expect.poll(last).toBe(1);
  // What a Wi-Fi sign-in page would have left behind.
  await page.evaluate(async () => {
    const kept = await caches.open('hanasu-voices');
    for (const request of await kept.keys()) await kept.put(request, new Response('<!doctype html><p>Sign in to the Wi-Fi</p>'));
  });
  await page.reload();
  await page.getByRole('button', { name: 'Play', exact: true }).click();
  await expect.poll(last).toBe(1);
  expect((await heard(page)).phone).toEqual([]);
});
