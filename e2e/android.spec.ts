/**
 * The Android app's screens, with a stand-in for its speech plugin. Which service the plugin picks, and
 * when it changes, is Java (android/.../speech/Turn.java, tested by TurnTest). These are what the
 * learner sees for a phone with no service, one that fails, one that works and one with no Japanese.
 */
import { expect, type Page, test } from '@playwright/test';
import { settled, withoutRecordings } from './player.js';

interface Phone {
  /** What the plugin says will do the hearing. */
  engine: 'phone' | 'inside' | 'none';
  /** The states it goes through before answering. */
  states: string[];
}

const android = async (page: Page, phone: Phone) => {
  await withoutRecordings(page);
  await settled(page);
  await page.addInitScript(({ engine, states }) => {
    const listeners: Record<string, (data: unknown) => void> = {};
    const promise = ['status', 'listen', 'stop', 'cancel', 'removeAllListeners'];
    const methods = [...promise.map((name) => ({ name, rtype: 'promise' })), { name: 'addListener', rtype: 'callback' }];
    Object.assign(window, {
      androidBridge: { postMessage: () => {} },
      Capacitor: {
        PluginHeaders: [{ name: 'HanasuSpeech', methods }],
        nativeCallback: (_plugin: string, _method: string, options: { eventName: string }, heard: (data: unknown) => void) => {
          listeners[options.eventName] = heard;
          return options.eventName;
        },
        nativePromise: async (plugin: string, method: string) => {
          if (plugin !== 'HanasuSpeech') throw new Error('not in this test');
          if (method === 'status') return { engine };
          if (method !== 'listen') return {};
          for (const state of states) {
            listeners.state?.({ state });
            await new Promise((done) => setTimeout(done, 700));
          }
          return { matches: [(window as { say?: string }).say ?? ''] };
        },
      },
    });
  }, phone);
  await page.goto('/#/settings');
};

const firstAnswer = async (page: Page) => {
  await page.goto('/#/today');
  await page.getByRole('button', { name: /go in/i }).click({ timeout: 3000 }).catch(() => {});
};

const notice = /may send the audio/;

test('a phone with no speech service is offered the microphone, checked on the phone', async ({ page }) => {
  await android(page, { engine: 'inside', states: ['wait', 'ready'] });
  await expect(page.getByText('Speech checking on this phone')).toBeVisible();
  await firstAnswer(page);
  await page.getByRole('button', { name: 'Speak', exact: true }).click();
  await expect(page.getByText(notice)).toBeHidden();
  await expect(page.getByText('Listening… tap when you’re done')).toBeVisible();
});

test('a phone whose service works says so, and tells the learner before it listens', async ({ page }) => {
  await android(page, { engine: 'phone', states: ['wait', 'ready'] });
  await expect(page.getByText('Speech checking through your phone’s speech service')).toBeVisible();
  await firstAnswer(page);
  await expect(page.getByText(notice)).toBeVisible();
});

// A service with no Japanese and one that fails look the same from here: the plugin moves on.
for (const which of ['fails', 'has no Japanese']) {
  test(`when the phone’s service ${which}, she is asked to say it once more`, async ({ page }) => {
    await android(page, { engine: 'phone', states: ['wait', 'ready', 'wait', 'again'] });
    await page.evaluate(() => localStorage.setItem('hanasu.speech-notice', 'yes'));
    await firstAnswer(page);
    await page.getByRole('button', { name: 'Speak', exact: true }).click();
    await expect(page.getByText('Say it once more, please')).toBeVisible();
  });
}

test('a phone with no microphone is told so, and can still answer', async ({ page }) => {
  await android(page, { engine: 'none', states: [] });
  await firstAnswer(page);
  await expect(page.getByText('This phone can’t check speech.')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Type' })).toBeVisible();
});
