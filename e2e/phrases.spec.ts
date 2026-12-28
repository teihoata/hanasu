import { expect, test, type Page } from '@playwright/test';
import { answerDrill, phone, settled } from './player.js';

test.use({ contextOptions: { reducedMotion: 'reduce' }, actionTimeout: 15_000 });

const noSideScroll = async (page: Page) =>
  expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
const saved = (page: Page) => page.evaluate(() => JSON.parse(localStorage.getItem('hanasu.progress') ?? '{}') as { mastery: Record<string, { speak?: { attempts: number } }> });

test('someone new is pointed to Today', async ({ page }) => {
  await page.goto('/#/phrases');
  await expect(page.getByRole('heading', { name: 'Nothing here yet, and that’s fine' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Phrases' })).toHaveAttribute('aria-current', 'page');
  await expect(page.getByRole('searchbox')).toHaveCount(0);
  await page.screenshot({ path: 'output/shots/empty.png' });
  await page.getByRole('button', { name: 'Start with Today' }).click();
  await expect(page).toHaveURL(/#\/today/);
});

test('after saying hello its phrases are there, and play with no connection', async ({ page, context }) => {
  // Counts the recorded sounds that start. The browser here has no Japanese voice to fall back on.
  await page.addInitScript(() => {
    const start = AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start = function (...args) {
      Object.assign(window, { sounds: ((window as { sounds?: number }).sounds ?? 0) + 1 });
      start.apply(this, args);
    };
  });
  await page.goto('/#/talk/first-hello');
  await page.getByRole('button', { name: 'Tap to go in' }).click();
  for (const said of ['ohayou gozaimasu', 'dewa, mata']) {
    await page.getByRole('button', { name: 'Type' }).click();
    await page.getByLabel(/Type your answer/).fill(said);
    await page.getByRole('button', { name: 'Say', exact: true }).click();
    await page.getByRole('button', { name: 'Continue' }).click();
  }
  await expect(page.getByRole('heading', { name: 'Hello done' })).toBeVisible({ timeout: 20_000 });

  await page.goto('/#/phrases');
  await expect(page.getByRole('heading', { level: 2, name: 'Hello' })).toBeVisible();
  await expect(page.getByRole('heading', { level: 3 })).toHaveCount(4);
  await page.evaluate(() => navigator.serviceWorker.ready);
  await expect.poll(() => page.evaluate(async () => (await (await caches.open('hanasu-voices')).keys()).map((r) => r.url).join())).toContain('first-hello');
  await context.setOffline(true);
  await page.reload();
  await expect(page.getByRole('heading', { level: 3 })).toHaveCount(4);
  for (const name of ['Play', 'Play slowly']) {
    await page.evaluate(() => Object.assign(window, { sounds: 0 }));
    await page.getByRole('group', { name: 'Good evening' }).getByRole('button', { name, exact: true }).click();
    await expect.poll(() => page.evaluate(() => (window as { sounds?: number }).sounds)).toBeGreaterThan(0);
  }
  await expect(page.getByText('that line didn’t play')).toHaveCount(0);
});

test('search finds it, and practising it is saved like any drill', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 780 });
  await phone(page);
  await settled(page, ['ikura-desu-ka', 'wo-kudasai', 'konnichiwa']);
  await page.goto('/#/phrases');
  await expect(page.getByRole('heading', { level: 3 })).toHaveCount(3);
  await noSideScroll(page);
  await page.screenshot({ path: 'output/shots/list.png' });

  const box = page.getByRole('searchbox', { name: 'What do you want to say?' });
  await box.fill('How much?');
  await expect(page.getByRole('status').filter({ hasText: '1 phrase found' })).toBeVisible();
  await expect(page.getByRole('heading', { level: 3 })).toHaveText(/いくらですか/);
  await page.screenshot({ path: 'output/shots/search.png' });
  await box.fill('platform');
  await expect(page.getByText('None of your phrases match that.')).toBeVisible();
  await box.fill('');

  // By keyboard.
  await page.getByRole('button', { name: 'Practise these: This one, please' }).press('Enter');
  await expect(page).toHaveURL(/#\/phrases\/first-this/);
  await expect(page.getByRole('navigation', { name: 'Main' })).toHaveCount(0);
  const prompt = await answerDrill(page);
  expect(prompt).toBeTruthy();
  await expect(page.getByRole('button', { name: /^(Next|Finish)$/ })).toBeVisible();
  const { mastery } = await saved(page);
  expect((mastery['ikura-desu-ka']?.speak?.attempts ?? 0) + (mastery['wo-kudasai']?.speak?.attempts ?? 0)).toBe(1);
  await page.screenshot({ path: 'output/shots/practise.png' });

  // To the end, and back.
  for (let i = 0; i < 10; i++) {
    await page.getByRole('button', { name: /^(Next|Finish)$/ }).click();
    if (await page.getByRole('button', { name: 'Back to your phrases' }).isVisible()) break;
    await answerDrill(page);
  }
  await page.getByRole('button', { name: 'Back to your phrases' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Your phrases' })).toBeVisible();
});

test('four navigation items fit a narrow phone, with larger text too', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 780 });
  await settled(page, ['ikura-desu-ka']);
  await page.goto('/#/phrases');
  const links = page.getByRole('navigation', { name: 'Main' }).getByRole('link');
  await expect(links).toHaveText(['Street', 'Phrases', 'Progress', 'Settings']);
  for (const size of ['100%', '130%', '200%']) {
    await page.evaluate((value) => (document.documentElement.style.fontSize = value), size);
    const fit = await links.evaluateAll((all) => all.map((a) => ({ over: a.scrollWidth - a.clientWidth, right: a.getBoundingClientRect().right, height: a.getBoundingClientRect().height })));
    for (const { over, right, height } of fit) {
      expect(over, size).toBeLessThanOrEqual(0);
      expect(right, size).toBeLessThanOrEqual(360);
      expect(height, size).toBeGreaterThanOrEqual(44);
    }
    await noSideScroll(page);
    await page.screenshot({ path: `output/shots/nav-${parseInt(size)}.png` });
  }
});
