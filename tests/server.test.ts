import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import type { Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, beforeAll, expect, test } from 'vitest';
import { createApp } from '../src/server/app.js';

const webDir = mkdtempSync(join(tmpdir(), 'hanasu-web-'));
let server: Server;
let origin: string;

beforeAll(async () => {
  mkdirSync(join(webDir, 'assets'));
  writeFileSync(join(webDir, 'index.html'), '<title>Hanasu</title>');
  writeFileSync(join(webDir, 'sw.js'), '// worker');
  writeFileSync(join(webDir, 'assets', 'app-1a2b.js'), '// app');
  mkdirSync(join(webDir, 'audio', 'ambience'), { recursive: true });
  writeFileSync(join(webDir, 'audio', 'cafe-1a2b.bin'), 'voices');
  writeFileSync(join(webDir, 'audio', 'ambience', 'cafe.mp3'), 'murmur');
  await new Promise<void>((ready) => (server = createApp(webDir).listen(0, '127.0.0.1', () => ready())));
  origin = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
});
afterAll(() => {
  server.close();
  rmSync(webDir, { recursive: true });
});

test('/health answers 200', async () => {
  const res = await fetch(`${origin}/health`);
  expect(res.status).toBe(200);
  expect(await res.json()).toEqual({ ok: true });
});

test("the app's own addresses open the page; missing files and API calls are 404", async () => {
  expect(await (await fetch(`${origin}/scenes/konbini`)).text()).toContain('Hanasu');
  expect((await fetch(`${origin}/missing.png`)).status).toBe(404);
  expect((await fetch(`${origin}/assets/missing.js`)).status).toBe(404);
  expect((await fetch(`${origin}/audio/missing.bin`)).status).toBe(404);
  expect((await fetch(`${origin}/api/missing`)).status).toBe(404);
});

test('built files are kept for good; the page and the service worker are checked each time', async () => {
  const cache = async (path: string) => (await fetch(origin + path)).headers.get('cache-control');
  expect(await cache('/assets/app-1a2b.js')).toContain('immutable');
  expect(await cache('/audio/cafe-1a2b.bin')).toContain('immutable');
  expect(await cache('/audio/ambience/cafe.mp3')).toBe('no-cache');
  expect(await cache('/')).toBe('no-cache');
  expect(await cache('/sw.js')).toBe('private, no-cache');
});

test('a visitor who came by plain http is sent to https; /health and direct visits are not', async () => {
  const get = (path: string, proto?: string) =>
    fetch(origin + path, { redirect: 'manual', headers: proto ? { 'X-Forwarded-Proto': proto } : {} });
  const res = await get('/scenes/konbini?a=1', 'http');
  expect(res.status).toBe(308);
  expect(res.headers.get('location')).toBe('https://127.0.0.1/scenes/konbini?a=1');
  expect((await get('/', 'https')).status).toBe(200);
  expect((await get('/')).status).toBe(200);
  expect((await get('/health', 'http')).status).toBe(200);
});
