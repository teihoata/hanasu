import { expect, test, type Page } from '@playwright/test';
import { cpSync, readdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import type { Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { fileURLToPath } from 'node:url';
import { createApp } from '../src/server/app.js';

// A release while the app is open. It has its own server, over a copy of the build that can be swapped.
const built = fileURLToPath(new URL('../dist/web', import.meta.url));
const live = fileURLToPath(new URL('../output/update-site', import.meta.url));
let server: Server;
let base = '';

test.beforeEach(async () => {
  rmSync(live, { recursive: true, force: true });
  cpSync(built, live, { recursive: true });
  server = createApp(live).listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
});
test.afterEach(() => {
  server.closeAllConnections();
  server.close();
});

/** The build as a later release would be: the code under a new name and date, the old file gone. */
function release(): { before: string } {
  const before = readdirSync(`${live}/assets`).find((file) => /^index-.*\.js$/.test(file)) ?? '';
  const after = before.replace('.js', '-2.js');
  const stamp = /\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\.\d{3}Z/g;
  const edit = (file: string, change: (text: string) => string) => writeFileSync(file, change(readFileSync(file, 'utf8')));
  edit(`${live}/assets/${before}`, (text) => text.replace(stamp, '2031-02-03T04:05:00.000Z'));
  renameSync(`${live}/assets/${before}`, `${live}/assets/${after}`);
  edit(`${live}/index.html`, (text) => text.replace(before, after));
  edit(`${live}/sw.js`, (text) =>
    text
      .replace(before, after)
      .replace(stamp, '2031-02-03T04:05:00.000Z')
      .replace(/(revision:|"revision":)(["'`])\w{32}(["'`],\s*"?url"?:\s*["'`]index\.html)/, '$1$2release-two$3')
      .replace(/(url"?:\s*["'`]index\.html["'`],\s*"?revision"?:\s*["'`])\w{32}/, '$1release-two'),
  );
  return { before };
}

/** Comes back to the front, as a home-screen app does, and waits for the new worker to take over. */
async function comeBack(page: Page) {
  await page.evaluate(
    () =>
      new Promise<void>((resolve) => {
        navigator.serviceWorker.addEventListener('controllerchange', () => resolve(), { once: true });
        document.dispatchEvent(new Event('visibilitychange'));
      }),
  ).catch((error: Error) => {
    // The page may reload before the answer gets here, which is the point.
    if (!error.message.includes('context was destroyed')) throw error;
  });
}

async function open(page: Page) {
  await page.goto(`${base}/#/`);
  await page.getByRole('button', { name: 'Skip, start from the beginning' }).click();
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.reload();
  await expect.poll(() => page.evaluate(() => !!navigator.serviceWorker.controller)).toBe(true);
}

const newVersion = (page: Page) => page.getByText('Version of 03/02/2031');
const sameLoad = (page: Page) => page.evaluate(() => (window as { sameLoad?: boolean }).sameLoad === true);
const mark = (page: Page) => page.evaluate(() => Object.assign(window, { sameLoad: true }));

test('on the street, an app left open changes over by itself, and still works offline', async ({ page, context }) => {
  await open(page);
  await page.getByRole('link', { name: 'Street' }).click();
  await mark(page);
  release();
  await comeBack(page);
  await expect.poll(() => sameLoad(page).catch(() => true)).toBe(false);
  await page.goto(`${base}/#/settings`);
  await expect(newVersion(page)).toBeVisible();
  await context.setOffline(true);
  await page.reload();
  await expect(newVersion(page)).toBeVisible();
});

test('a conversation is never reloaded: it changes over back on the street', async ({ page }) => {
  await open(page);
  await page.goto(`${base}/#/talk/konbini`);
  await expect(page.getByText('Your turn', { exact: true })).toBeVisible({ timeout: 20_000 });
  await mark(page);
  const { before } = release();
  await comeBack(page);
  await page.waitForTimeout(1500);
  expect(await sameLoad(page)).toBe(true);
  await expect(page.getByText('Your turn', { exact: true })).toBeVisible();
  // The old page can still have the files it was built with, which the server has no more.
  expect(await page.evaluate((file) => fetch(`/assets/${file}`).then((res) => res.status), before)).toBe(200);
  expect((await page.request.get(`${base}/assets/${before}`)).status()).toBe(404);

  await page.evaluate(() => (window.location.hash = '/'));
  await expect.poll(() => sameLoad(page).catch(() => true)).toBe(false);
  await page.goto(`${base}/#/settings`);
  await expect(newVersion(page)).toBeVisible();
});
