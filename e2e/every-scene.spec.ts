import { readdirSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { rubyPieces, rubyToPlain } from '../src/core/ruby.js';
import type { Scenario } from '../src/core/types.js';

/** Every place on the street, played to its end: the scene, its twists, its drills and its ear training. */
const files = readdirSync(new URL('../src/content/scenarios/', import.meta.url));

// Reduced motion: a click waits for a moving button, and there are hundreds here.
test.use({ contextOptions: { reducedMotion: 'reduce' }, trace: 'off' });

/** A phone with a Japanese voice and no recogniser, whose waits are over in a moment. */
const hurried = (page: Page) =>
  page.addInitScript(() => {
    const wait = window.setTimeout.bind(window);
    window.setTimeout = ((run: () => void, ms = 0) => wait(run, ms / 25)) as typeof window.setTimeout;
    const voice = { getVoices: () => [{ name: 'Kyoko', lang: 'ja-JP' }], speak: (line: SpeechSynthesisUtterance) => wait(() => line.onend?.({} as SpeechSynthesisEvent), 5), cancel: () => {}, addEventListener: () => {} };
    Object.defineProperty(window, 'speechSynthesis', { value: voice });
    Object.assign(window, { SpeechRecognition: undefined, webkitSpeechRecognition: undefined });
  });

async function type(page: Page, text: string) {
  await page.getByRole('button', { name: 'Type', exact: true }).click();
  await page.getByLabel(/Type your answer/).fill(text);
  await page.getByRole('button', { name: 'Say', exact: true }).click();
}

const visit = async (page: Page, path: string) => {
  await page.evaluate((to) => (location.hash = to), path);
};

for (const file of files) {
  test(`${file.replace('.ts', '')} plays to the end`, async ({ page }) => {
    const problems: string[] = [];
    page.on('pageerror', (error) => problems.push(error.message));
    const { default: scene } = (await import(`../src/content/scenarios/${file}`)) as { default: Scenario };
    await hurried(page);
    await page.goto('/');
    await page.locator(`a[href="#/scene/${scene.id}"]`).click();

    for (const from of [null, ...scene.twists]) {
      if (from) await visit(page, `/scene/${scene.id}`);
      await page.getByRole('button', { name: from ? /Twist: another day/ : /Your turn/ }).click();
      let id = from?.startTurnId ?? scene.startTurnId;
      for (let turns = 0; id && turns < 40; turns++) {
        const turn = scene.turns.find((t) => t.id === id);
        if (turn?.speaker === 'learner') {
          await expect(page.getByText(turn.intent, { exact: true })).toBeVisible();
          await type(page, rubyToPlain(turn.accepts[0]?.utterance.jp ?? ''));
          await expect(page.getByText('Sounds natural')).toBeVisible();
          await page.getByRole('button', { name: 'Continue' }).click();
          id = turn.accepts[0]?.next ?? '';
        } else id = turn?.next ?? '';
      }
      await expect(page.getByText('よくできました！')).toBeVisible();
    }
    await expect(page.getByRole('img', { name: '3 of 3 stamps' })).toBeVisible();

    await visit(page, `/drill/${scene.id}`);
    for (const drill of scene.drills) {
      await expect(page.getByRole('heading', { name: drill.prompt })).toBeVisible();
      if (drill.kind === 'catch') await page.getByRole('button', { name: drill.choices[drill.answerIndex] ?? '' }).click();
      else if (drill.kind === 'build') {
        for (const tile of drill.tiles) {
// Furigana sits between the kanji, so tiles are found by all their text.
          const text = rubyPieces(tile).map((piece) => piece.base + (piece.reading ?? '')).join('');
          await page.locator('.tile:not([data-used="true"]):not(.pop)').getByText(text, { exact: true }).first().click();
        }
        await page.getByRole('button', { name: 'Check' }).click();
      } else await type(page, rubyToPlain(drill.target.jp));
      await expect(page.getByText(/You caught it!|That’s it!|a touch slow/)).toBeVisible();
      await page.getByRole('button', { name: /^(Next|Finish)$/ }).click();
    }
    await expect(page.getByText('よくできました！')).toBeVisible();

    await visit(page, `/ear/${scene.id}`);
    await expect(page.getByRole('heading', { name: 'Say back what you hear.' })).toBeVisible();
    await page.getByRole('button', { name: 'I said it' }).click();
    await expect(page.getByText('Said it. You be the judge.')).toBeVisible();
    expect(problems).toEqual([]);
  });
}
