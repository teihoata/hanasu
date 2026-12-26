import { readdirSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { catalog } from '../src/content/catalog.js';
import { rubyToPlain } from '../src/core/ruby.js';
import type { Scenario } from '../src/core/types.js';
import { vary } from '../src/core/variation.js';
import { pickTiles, settled, templates, withoutRecordings } from './player.js';

/** Every place on the street, played to its end: the scene, its twists, its drills and its ear training. */
const files = readdirSync(new URL('../src/content/scenarios/', import.meta.url));

// Reduced motion: a click waits for a moving button, and there are hundreds here.
test.use({ contextOptions: { reducedMotion: 'reduce' }, trace: 'off' });

/** Every phrase: each chunk, and each turn that has none. */
const all = templates.flatMap((scene) => [...scene.introduces.map((chunk) => chunk.id), ...scene.turns.map((turn) => `${scene.id}/${turn.id}`)]);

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
    const { default: template } = (await import(`../src/content/scenarios/${file}`)) as { default: Scenario };
    await withoutRecordings(page);
    await hurried(page);
    await settled(page, all);
    await page.goto('/');
    // The beginners' chapter is folded away for someone past it.
    if (catalog.find((entry) => entry.id === template.id)?.level === 0) await page.getByText('Open the basics').click();
    await page.locator(`a[href="#/scene/${template.id}"]`).click();

    // Each time through is a new version of the scene.
    let plays = 0;
    for (const twistId of [null, ...template.twists.map((t) => t.id)]) {
      const scene = vary(template, plays);
      const from = scene.twists.find((t) => t.id === twistId);
      if (from) await visit(page, `/scene/${scene.id}`);
      await page.getByRole('button', { name: from ? from.briefing : /Your turn/ }).click();
      let id = from?.startTurnId ?? scene.startTurnId;
      for (let turns = 0; id && turns < 60; turns++) {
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
      plays++;
    }
    const scene = vary(template, plays);
    await expect(page.getByRole('img', { name: '3 of 3 stamps' })).toBeVisible();

    await visit(page, `/drill/${scene.id}`);
    for (const drill of scene.drills) {
      await expect(page.getByRole('heading', { name: drill.prompt })).toBeVisible();
      if (drill.kind === 'catch') await page.getByRole('button', { name: drill.choices[drill.answerIndex] ?? '' }).click();
      else if (drill.kind === 'build') await pickTiles(page, drill.tiles);
      else await type(page, rubyToPlain(drill.target.jp));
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
