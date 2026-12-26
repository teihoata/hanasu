import { readFileSync } from 'node:fs';
import { expect, type Page, test } from '@playwright/test';
import { answerDrill, holdSession, phone } from './player.js';

// Chrome's own pretend microphone, which beeps once a second.
test.use({
  contextOptions: { reducedMotion: 'reduce' },
  actionTimeout: 15_000,
  launchOptions: { args: ['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream', '--autoplay-policy=no-user-gesture-required'] },
});

const DAY = 86_400_000;
const start = Date.parse('2026-12-25T07:30:00');
const shots = process.env.SHOTS;
const shot = async (page: Page, name: string) => {
  if (shots) await page.screenshot({ path: `${shots}/${name}.png` });
};

/** Someone with the current version's progress, saved before there was a diary or a reminder. */
const saved = {
  schemaVersion: 2,
  createdAt: start - 3 * DAY,
  settings: { furigana: 'always', romaji: false, speechRate: 1, quietMode: false, dailyGoalSentences: 10, partner: 'scripted' },
  scenarios: {},
  mastery: {},
  days: [{ date: '2026-12-23', sentencesSpoken: 12, practiceMs: 400_000 }],
  unprompted: {},
  placement: { at: start - 3 * DAY, level: 1 },
};
const begin = (page: Page, settings: object = {}) =>
  page.addInitScript((text) => {
    if (!localStorage.getItem('hanasu.progress')) localStorage.setItem('hanasu.progress', text);
  }, JSON.stringify({ ...saved, settings: { ...saved.settings, ...settings } }));

/** Counts openings of the microphone, and any that came while speech was being checked. */
const watchMicrophone = (page: Page) =>
  page.addInitScript(() => {
    const seen = { opened: 0, clashes: 0, checking: 0 };
    Object.assign(window, { microphone: seen });
    const Engine = (window as unknown as { SpeechRecognition: { prototype: { start(): void } } }).SpeechRecognition;
    const begin = Engine.prototype.start;
    Engine.prototype.start = function (this: { onend: (() => void) | null }) {
      seen.checking++;
      setTimeout(() => seen.checking--, 80);
      begin.call(this);
    };
    const open = navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices);
    navigator.mediaDevices.getUserMedia = (wanted) => {
      seen.opened++;
      if (seen.checking) seen.clashes++;
      return open(wanted);
    };
  });
const microphone = (page: Page) => page.evaluate(() => (window as unknown as { microphone: { opened: number; clashes: number } }).microphone);

async function record(page: Page) {
  await page.getByRole('button', { name: 'Record for your diary' }).click();
  // Long enough for a beep, which is the only voice here.
  await page.waitForTimeout(1500);
  await page.getByRole('button', { name: 'Stop recording' }).click();
  await page.getByRole('button', { name: 'Hear it' }).click();
}

test('the voice diary: asked first, week one beside a week later, kept off the network and out of the copy', async ({ page }) => {
  test.setTimeout(240_000);
  const problems: string[] = [];
  const sent: string[] = [];
  page.on('pageerror', (error) => problems.push(error.message));
  page.on('request', (request) => {
    if (request.method() !== 'GET') sent.push(request.url());
  });
  await phone(page);
  await watchMicrophone(page);
  await begin(page);
  await page.clock.install({ time: start });
  await page.goto('/#/today');
  await page.getByRole('button', { name: 'Tap to go in' }).click();
  await holdSession(page);

  // Nothing is recorded before she says yes.
  const ask = page.getByRole('heading', { name: 'Hear yourself improve?' });
  await ask.scrollIntoViewIfNeeded();
  await expect(page.getByText('They are never uploaded')).toBeVisible();
  expect((await microphone(page)).opened).toBe(0);
  await shot(page, 'diary-ask');
  await page.getByRole('button', { name: 'Keep a diary' }).click();
  await record(page);
  await shot(page, 'diary-review');
  await page.getByRole('button', { name: 'Keep it' }).click();
  await expect(page.getByText('It will come round again')).toBeVisible();

  await page.clock.setSystemTime(start + 7 * DAY);
  await page.reload();
  await page.getByRole('button', { name: 'Tap to go in' }).click();
  await holdSession(page);
  await expect(page.getByText('You first said this on 25/12/2026.')).toBeVisible();
  await record(page);
  await page.getByRole('button', { name: 'Keep it' }).click();
  await expect(page.getByRole('button', { name: /First time.*25\/12\/2026/ })).toBeVisible();
  await expect(page.getByRole('button', { name: /Newest.*Today/ })).toBeVisible();
  await page.getByRole('button', { name: 'One after the other' }).scrollIntoViewIfNeeded();
  await shot(page, 'diary-then-and-now');
  // The first plays to its end, then the newest starts by itself.
  await page.getByRole('button', { name: 'One after the other' }).click();
  await expect(page.getByRole('button', { name: /First time/ })).toHaveAttribute('data-on', 'true');
  await expect(page.getByRole('button', { name: /Newest/ })).toHaveAttribute('data-on', 'true');
  expect(await microphone(page)).toMatchObject({ opened: 1, clashes: 0 });

  // A copy leaves her voice out, unless she puts it in.
  await page.goto('/#/progress');
  const copy = async () => {
    const [file] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Save a copy' }).click()]);
    return file.path();
  };
  expect(readFileSync(await copy(), 'utf8')).not.toMatch(/recordings|audio/);
  await page.getByRole('switch', { name: /Put my voice recordings in the copy/ }).check();
  await shot(page, 'copy');
  const full = await copy();
  expect(readFileSync(full, 'utf8')).toContain('"mime":"audio/');

  await page.goto('/#/diary');
  await expect(page.getByText(/^2 recordings, \d+ KB/)).toBeVisible();
  await shot(page, 'diary-page');
  page.on('dialog', (dialog) => void dialog.accept());
  await page.getByRole('button', { name: 'Delete newest' }).click();
  await expect(page.getByText(/^1 recording, /)).toBeVisible();
  await page.reload();
  await expect(page.getByText(/^1 recording, /)).toBeVisible();
  await page.getByRole('button', { name: 'Delete all recordings' }).click();
  await expect(page.getByText('Nothing kept yet.')).toBeVisible();
  await page.reload();
  await expect(page.getByText('Nothing kept yet.')).toBeVisible();

  await page.goto('/#/progress');
  await page.getByLabel('Progress file').setInputFiles(full);
  await expect(page.getByText('Your progress and recordings are back.')).toBeVisible();
  await page.goto('/#/diary');
  await expect(page.getByText(/^2 recordings, /)).toBeVisible();
  expect(await page.evaluate(() => localStorage.getItem('hanasu.progress'))).not.toContain('audio/');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  expect(sent).toEqual([]);
  expect(problems).toEqual([]);
});

test('the website offers no reminder, and no diary where it can’t record', async ({ page }) => {
  await phone(page);
  await begin(page);
  await page.goto('/#/settings');
  await expect(page.getByRole('switch', { name: /Voice diary/ })).not.toBeChecked();
  await shot(page, 'settings-web');
  await expect(page.getByText('Daily reminder')).toHaveCount(0);
  await page.addInitScript(() => Reflect.deleteProperty(window, 'MediaRecorder'));
  await page.reload();
  await expect(page.getByRole('heading', { name: 'On this phone' })).toBeVisible();
  await expect(page.getByText('Voice diary')).toHaveCount(0);
});

interface Pending {
  id: number;
  title: string;
  schedule: { at: string };
  isExactNotification: boolean;
}

/** Stands in for the phone's side of the app: what the plugins would be told, and what they'd answer. */
const nativeApp = (page: Page, allowed: boolean) =>
  page.addInitScript(({ granted, take }) => {
    const app = { pending: [] as { id: number }[], files: { 'voice-diary/1.json': take } as Record<string, string>, folders: [] as string[], shared: [] as string[] };
    const listeners: Record<string, (data: unknown) => void> = {};
    type Options = { eventName: string; notifications: { id: number }[]; path: string; directory: string; data: string; text: string; files: string[] };
    const answers: Record<string, (options: Options) => unknown> = {
      'LocalNotifications.checkPermissions': () => ({ display: granted ? 'granted' : 'denied' }),
      'LocalNotifications.requestPermissions': () => ({ display: granted ? 'granted' : 'denied' }),
      'LocalNotifications.cancel': ({ notifications }) => {
        app.pending = app.pending.filter(({ id }) => !notifications.some((gone) => gone.id === id));
      },
      'LocalNotifications.schedule': ({ notifications }) => {
        app.pending.push(...(JSON.parse(JSON.stringify(notifications)) as { id: number }[]));
        return { notifications };
      },
      'Filesystem.readdir': () => ({ files: Object.keys(app.files).map((path) => ({ name: path.split('/').pop() })) }),
      'Filesystem.readFile': ({ path }) => ({ data: app.files[path] }),
      'Filesystem.writeFile': ({ path, data, directory }) => {
        app.files[path] = data;
        app.folders.push(directory);
        return { uri: path };
      },
      'Filesystem.appendFile': ({ path, data }) => {
        app.files[path] += data;
      },
      'Filesystem.rmdir': ({ path }) => {
        for (const file of Object.keys(app.files)) if (file.startsWith(`${path}/`)) Reflect.deleteProperty(app.files, file);
      },
      // What the sheet was handed: the contents of the file, as the chosen app would read it.
      'Share.share': ({ files }) => {
        app.shared.push(app.files[files[0] ?? ''] ?? '');
        return {};
      },
      'Filesystem.deleteFile': ({ path }) => {
        Reflect.deleteProperty(app.files, path);
      },
      'SpeechRecognition.available': () => ({ available: true }),
      'SpeechRecognition.requestPermissions': () => ({ speechRecognition: 'granted' }),
      'SpeechRecognition.start': () => {
        setTimeout(() => listeners.partialResults?.({ matches: [window.say ?? ''] }), 60);
      },
      'TextToSpeech.isLanguageSupported': () => ({ supported: true }),
      'TextToSpeech.speak': ({ text }) => {
        window.heard = text;
      },
    };
    const methods: Record<string, string[]> = {
      LocalNotifications: ['checkPermissions', 'requestPermissions', 'cancel', 'schedule', 'createChannel', 'removeAllDeliveredNotifications'],
      Filesystem: ['readdir', 'readFile', 'writeFile', 'appendFile', 'deleteFile', 'rmdir'],
      Share: ['share'],
      SpeechRecognition: ['available', 'requestPermissions', 'start', 'stop', 'removeAllListeners'],
      TextToSpeech: ['isLanguageSupported', 'speak', 'stop'],
      App: ['exitApp'],
      SystemBars: ['setStyle'],
    };
    Object.assign(window, {
      app,
      listeners,
      androidBridge: { postMessage: () => {} },
      Capacitor: {
        PluginHeaders: Object.entries(methods).map(([name, list]) => ({
          name,
          methods: [...list.map((method) => ({ name: method, rtype: 'promise' })), { name: 'addListener', rtype: 'callback' }, { name: 'removeListener', rtype: 'callback' }],
        })),
        nativePromise: (plugin: string, method: string, options: Options) => Promise.resolve(answers[`${plugin}.${method}`]?.(options) ?? {}),
        nativeCallback: (_: string, method: string, options: Options, callback: (data: unknown) => void) => {
          if (method === 'addListener') listeners[options.eventName] = callback;
          return Promise.resolve(options.eventName);
        },
      },
    });
  }, { granted: allowed, take: JSON.stringify({ id: '1', line: { jp: 'お{願|ねが}いします', en: 'Please' }, at: start - 8 * DAY, mime: 'audio/webm', audio: 'AAAA' }) });
const app = (page: Page) =>
  page.evaluate(() => (window as unknown as { app: { pending: Pending[]; files: Record<string, string>; folders: string[]; shared: string[] } }).app);
const pendingDays = async (page: Page) => (await app(page)).pending.map(({ schedule }) => new Date(schedule.at).getDate());

test('in the app: a reminder at her time, gone for today once she practises, and gone when turned off', async ({ page }) => {
  await phone(page);
  await nativeApp(page, true);
  await begin(page);
  await page.clock.install({ time: start });
  await page.goto('/#/settings');
  const reminder = page.getByRole('switch', { name: /Daily reminder/ });
  await expect(reminder).not.toBeChecked();
  expect((await app(page)).pending).toEqual([]);

  await reminder.check();
  await page.getByLabel('Time', { exact: true }).fill('18:15');
  await expect.poll(async () => new Date((await app(page)).pending[0]?.schedule.at ?? 0).getHours()).toBe(18);
  await reminder.scrollIntoViewIfNeeded();
  await shot(page, 'reminder');
  expect(await pendingDays(page)).toEqual([25, 26, 27, 28, 29, 30, 31]);
  // An exact alarm would send her to a settings screen.
  expect((await app(page)).pending.every((one) => !one.isExactNotification)).toBe(true);

  await page.goto('/#/drill/konbini');
  await answerDrill(page);
  await page.getByRole('button', { name: 'Next' }).waitFor();
  await expect.poll(() => pendingDays(page)).toEqual([26, 27, 28, 29, 30, 31, 1]);

  // Back in the app the next morning: that day has one again.
  await page.clock.setSystemTime(start + DAY);
  await page.evaluate(() => (window as unknown as { listeners: Record<string, () => void> }).listeners.resume?.());
  await expect.poll(() => pendingDays(page)).toEqual([26, 27, 28, 29, 30, 31, 1]);

  await page.goto('/#/settings');
  await reminder.uncheck();
  await expect.poll(() => pendingDays(page)).toEqual([]);

  // A recording is a file of its own, in the folder the backup rules leave out.
  await page.getByRole('switch', { name: /Voice diary/ }).check();
  await page.getByRole('link', { name: /^1 recording, / }).click();
  await page.getByRole('button', { name: 'Say it again' }).click();
  await record(page);
  await page.getByRole('button', { name: 'Keep it' }).click();
  await expect(page.getByText(/^2 recordings, /)).toBeVisible();
  const { files, folders } = await app(page);
  expect(Object.keys(files).every((path) => /^voice-diary\/\d+\.json$/.test(path))).toBe(true);
  expect(Object.keys(files)).toHaveLength(2);
  expect(folders).toEqual(['DATA']);
});

test('in the app: a phone that says no is told how to change it, and nothing is scheduled', async ({ page }) => {
  await phone(page);
  await nativeApp(page, false);
  await begin(page);
  await page.goto('/#/settings');
  // Not check(): it goes straight back to off.
  await page.getByRole('switch', { name: /Daily reminder/ }).click();
  await expect(page.getByText('Notifications are off for Hanasu.')).toBeVisible();
  await expect(page.getByRole('switch', { name: /Daily reminder/ })).not.toBeChecked();
  expect((await app(page)).pending).toEqual([]);
});

test('in the app: asked once after a visit, and the first one comes tomorrow', async ({ page }) => {
  test.setTimeout(120_000);
  await phone(page);
  await nativeApp(page, true);
  await begin(page, { voiceDiary: false });
  await page.clock.install({ time: start });
  await page.goto('/#/today');
  await page.getByRole('button', { name: 'Tap to go in' }).click();
  await holdSession(page);
  await expect(page.getByRole('heading', { name: /voice diary|Hear yourself/ })).toHaveCount(0);
  await page.getByRole('heading', { name: 'A gentle reminder?' }).scrollIntoViewIfNeeded();
  await shot(page, 'reminder-offer');
  await page.getByRole('button', { name: 'Remind me' }).click();
  await expect(page.getByText('You’ll get one at 19:00, from tomorrow.')).toBeVisible();
  await expect.poll(() => pendingDays(page)).toEqual([26, 27, 28, 29, 30, 31, 1]);
});

test('in the Android app: a copy with ten recordings goes to the share sheet, and restores there or on the website', async ({ page, context }) => {
  await phone(page);
  await begin(page);
  await nativeApp(page, true);
  // Ten recordings of about fifteen seconds each, the most the diary keeps.
  await page.addInitScript((at) => {
    const { files } = (window as unknown as { app: { files: Record<string, string> } }).app;
    for (let i = 2; i <= 10; i++)
      files[`voice-diary/${i}.json`] = JSON.stringify({ id: String(i), line: { jp: `${i}`, en: 'x' }, at: at + i, mime: 'audio/webm', audio: 'A'.repeat(400_000) });
  }, start - 8 * DAY);
  await page.goto('/#/progress');
  await page.getByRole('switch', { name: /Put my voice recordings in the copy/ }).check();
  await page.getByRole('button', { name: 'Save a copy' }).click();
  await expect(page.getByText('Your copy was handed on.')).toBeVisible();
  await page.getByRole('button', { name: 'Save a copy' }).scrollIntoViewIfNeeded();
  await shot(page, 'android-copy');
  const [copy = ''] = (await app(page)).shared;
  expect(JSON.parse(copy)).toMatchObject({ days: saved.days });
  expect((JSON.parse(copy) as { recordings: unknown[] }).recordings).toHaveLength(10);

  const picker = page.getByLabel('Progress file');
  await expect(picker).not.toHaveAttribute('accept');
  const before = await page.evaluate(() => localStorage.getItem('hanasu.progress'));
  await picker.setInputFiles({ name: 'bad.json', mimeType: 'application/json', buffer: Buffer.from('{}') });
  await expect(page.getByText('Nothing was changed.')).toBeVisible();
  page.once('dialog', (dialog) => void dialog.dismiss());
  await picker.setInputFiles({ name: 'copy.json', mimeType: 'application/octet-stream', buffer: Buffer.from(copy.replace('"sentencesSpoken":12', '"sentencesSpoken":99')) });
  expect(await page.evaluate(() => localStorage.getItem('hanasu.progress'))).toBe(before);
  page.once('dialog', (dialog) => void dialog.accept());
  await picker.setInputFiles({ name: 'copy.json', mimeType: 'application/json', buffer: Buffer.from(copy) });
  await expect(page.getByText('Your progress and recordings are back.')).toBeVisible();

  // The same file on the website, on a phone with nothing on it.
  const web = await context.newPage();
  await web.addInitScript(() => localStorage.clear());
  await phone(web);
  await web.goto('/#/progress');
  web.once('dialog', (dialog) => void dialog.accept());
  await web.getByLabel('Progress file').setInputFiles({ name: 'copy.json', mimeType: 'application/json', buffer: Buffer.from(copy) });
  await expect(web.getByText('Your progress and recordings are back.')).toBeVisible();
  await expect(web.getByText('12', { exact: true }).first()).toBeVisible();
});
