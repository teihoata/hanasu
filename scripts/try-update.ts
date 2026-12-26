/**
 * Updates a real old release to a new one in a browser, at one address, and says what it finds.
 *   npm run build && npx tsx scripts/try-update.ts <old commit> [<new commit>]
 * With no new commit, the new one is what is in dist/web. Give the old code as the new commit to see
 * it fail: it gets a marker, so that the two builds differ. WAITING=<commit> first releases that one
 * too, so the browser is left as a visitor's often is: old page, a newer version waiting behind it.
 */
import { chromium, type Page } from '@playwright/test';
import { execFileSync } from 'node:child_process';
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createApp } from '../src/server/app.js';

const repo = fileURLToPath(new URL('..', import.meta.url));
const [oldRef, newRef] = process.argv.slice(2);
if (!oldRef) throw new Error('Which old commit?');
const work = mkdtempSync(join(tmpdir(), 'hanasu-update-'));

function build(ref: string, marker: boolean): string {
  const folder = join(work, `${ref}${marker ? '-again' : ''}`);
  mkdirSync(folder);
  execFileSync('sh', ['-c', `git -C "$1" archive "$2" | tar -x -C "$3"`, 'sh', repo, ref, folder]);
  symlinkSync(join(repo, 'node_modules'), join(folder, 'node_modules'));
  if (marker) {
    const page = join(folder, 'src/web/index.html');
    writeFileSync(page, readFileSync(page, 'utf8').replace('</head>', '<meta name="release" content="new"></head>'));
  }
  execFileSync('npx', ['vite', 'build'], { cwd: folder, stdio: 'ignore' });
  return join(folder, 'dist/web');
}

const before = build(oldRef, false);
const after = newRef ? build(newRef, true) : join(repo, 'dist/web');
/** What tells one build's page from another's. */
const identity = (html: string) => `${/assets\/index-[\w-]+\.js/.exec(html)?.[0]}${html.includes('name="release"') ? ' (marked)' : ''}`;
const oldPage = identity(readFileSync(join(before, 'index.html'), 'utf8'));
const newPage = identity(readFileSync(join(after, 'index.html'), 'utf8'));

const live = join(work, 'live');
cpSync(before, live, { recursive: true });
const server = createApp(live).listen(0);
await new Promise((resolve) => server.once('listening', resolve));
const address = server.address();
const base = `http://127.0.0.1:${typeof address === 'object' && address ? address.port : 0}`;

const browser = await chromium.launch();
const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
// Counts recorded lines played: long, loud sounds, which the taps and chimes are not.
await context.addInitScript(() => {
  const start = AudioBufferSourceNode.prototype.start;
  AudioBufferSourceNode.prototype.start = function (this: AudioBufferSourceNode, ...when) {
    const data = this.buffer?.getChannelData(0);
    if (data && this.buffer?.sampleRate === 24_000 && data.some((v) => Math.abs(v) > 0.1)) {
      const seen = window as { lines?: number };
      seen.lines = (seen.lines ?? 0) + 1;
    }
    start.apply(this, when);
  };
});
const page = await context.newPage();
const running = async (on: Page) => identity(await on.content());
const lines = () => page.evaluate(() => (window as { lines?: number }).lines ?? 0);
const kept = () =>
  page.evaluate(async () => {
    const takes = await new Promise<number>((resolve, reject) => {
      const open = indexedDB.open('hanasu.voice-diary', 1);
      open.onupgradeneeded = () => open.result.createObjectStore('takes', { keyPath: 'id' });
      open.onsuccess = () => {
        const count = open.result.transaction('takes').objectStore('takes').count();
        count.onsuccess = () => resolve(count.result);
        count.onerror = () => reject(count.error);
      };
    });
    const packs = (await (await caches.open('hanasu-voices')).keys()).length;
    const name = JSON.parse(localStorage.getItem('hanasu.progress') ?? '{}')?.settings?.name as string | undefined;
    return `name ${name ?? '(none)'}, ${packs} voice packs, ${takes} diary recordings`;
  });
const listen = async () => {
  await page.goto(`${base}/#/scene/konbini`);
  await page.getByRole('button', { name: 'Listen in' }).click();
  await page.waitForFunction(() => ((window as { lines?: number }).lines ?? 0) > 0, undefined, { timeout: 10_000 }).catch(() => {});
  return lines();
};

console.log(`old ${oldRef}: ${oldPage}\nnew ${newRef ?? 'this branch'}: ${newPage}\n`);

// A visit to the old release, with things worth keeping.
await page.goto(`${base}/#/`);
await page.getByRole('button', { name: 'Skip, start from the beginning' }).click();
await page.evaluate(() => navigator.serviceWorker.ready);
await page.goto(`${base}/#/settings`);
await page.evaluate(() => {
  const saved = JSON.parse(localStorage.getItem('hanasu.progress') ?? '{}') as { settings: { name?: string } };
  saved.settings.name = 'Proof';
  localStorage.setItem('hanasu.progress', JSON.stringify(saved));
});
await page.reload();
console.log(`old release: recorded lines heard in Listen in: ${await listen()}`);
await page.goto(`${base}/#/`);
await page.evaluate(
  () =>
    new Promise<void>((resolve) => {
      const open = indexedDB.open('hanasu.voice-diary', 1);
      open.onupgradeneeded = () => open.result.createObjectStore('takes', { keyPath: 'id' });
      open.onsuccess = () => {
        const change = open.result.transaction('takes', 'readwrite');
        change.objectStore('takes').put({ id: 'proof', at: Date.now() });
        change.oncomplete = () => resolve();
      };
    }),
);
console.log(`old release: ${await kept()}\n`);

const between = process.env.WAITING;
if (between) {
  const middle = build(between, false);
  rmSync(live, { recursive: true });
  cpSync(middle, live, { recursive: true });
  await page.reload();
  await page.waitForFunction(async () => !!(await navigator.serviceWorker.getRegistration())?.waiting);
  console.log(`released ${between} first: page is ${(await running(page)) === oldPage ? 'still the old one' : 'changed'}, with a new version waiting\n`);
}

// The release: the new files in place of the old, at the same address.
rmSync(live, { recursive: true });
cpSync(after, live, { recursive: true });

let updated = false;
for (let visit = 1; visit <= 3 && !updated; visit++) {
  await page.reload();
  updated = (await running(page)) === newPage;
  console.log(`reload ${visit}: page is ${updated ? 'NEW' : 'OLD'} (${await running(page)})`);
  // Time for a new worker to fetch its files and take over.
  await page.waitForTimeout(5000);
}

console.log(`after: ${await kept()}`);
await context.setOffline(true);
await page.reload();
console.log(`offline reload: page is ${(await running(page)) === newPage ? 'NEW' : 'OLD'}`);
await context.setOffline(false);
console.log(`after: recorded lines heard in Listen in: ${await listen()}`);
console.log(`\n${updated ? 'PASS: the new version arrived' : 'FAIL: still the old version'}`);

await browser.close();
server.closeAllConnections();
server.close();
rmSync(work, { recursive: true, force: true });
process.exit(updated ? 0 : 1);
