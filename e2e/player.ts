/** Plays Hanasu as a learner would, by voice, knowing the right answers. */
import { readdirSync } from 'node:fs';
import type { Page } from '@playwright/test';
import { situations } from '../src/content/welcome.js';
import { rubyPieces, rubyToPlain } from '../src/core/ruby.js';
import type { Scenario, SentenceDrill } from '../src/core/types.js';
import { type Picks, vary } from '../src/core/variation.js';

const files = readdirSync(new URL('../src/content/scenarios/', import.meta.url));
export const templates = await Promise.all(files.map(async (file) => ((await import(`../src/content/scenarios/${file}`)) as { default: Scenario }).default));

const called = (name?: string): Picks => (name ? { me: { jp: name, romaji: name, en: name } } : {});

/** Every drill as it can be asked, by its question. */
const asked = new Map<string, Map<string, SentenceDrill>>();
function drillsFor(name = '') {
  const known = asked.get(name);
  if (known) return known;
  const drills = new Map<string, SentenceDrill>();
  for (const template of templates) {
    for (let play = 0; play < 60; play++) {
      const scene = vary(template, play, called(name));
      for (const drill of [...scene.drills, ...(scene.recalls ?? [])]) drills.set(drill.prompt, drill);
    }
  }
  for (const { drill } of situations) drills.set(drill.prompt, drill);
  asked.set(name, drills);
  return drills;
}

/** The name she gave, if she did. */
const nameOf = (page: Page) =>
  page.evaluate(() => (JSON.parse(localStorage.getItem('hanasu.progress') ?? '{}') as { settings?: { name?: string } }).settings?.name);

declare global {
  interface Window {
    /** What the fake recogniser hears next. */
    say?: string;
    /** The last line the fake voice said. */
    heard?: string;
  }
}

/** No recordings, so that lines go to the fake voice, which is over in a moment and can be asked what it said. */
export const withoutRecordings = (page: Page) => page.route('**/audio/**/*.bin', (route) => route.abort());

/** A phone with a Japanese voice, and a recogniser that hears whatever the test says. */
export const phone = async (page: Page) => {
  await withoutRecordings(page);
  await page.addInitScript(() => {
    localStorage.setItem('hanasu.speech-notice', 'yes');
    class Fake {
      onresult: ((e: unknown) => void) | null = null;
      onend: (() => void) | null = null;
      onspeechstart: (() => void) | null = null;
      start() {
        setTimeout(() => this.onspeechstart?.(), 40);
        setTimeout(() => {
          this.onresult?.({ results: [Object.assign([{ transcript: window.say ?? '', confidence: 0.9 }], { isFinal: true })] });
          this.onend?.();
        }, 80);
      }
      stop() {}
      abort() {}
    }
    Object.assign(window, { SpeechRecognition: Fake, webkitSpeechRecognition: Fake });
    // The browser's own won't take a voice that isn't real.
    class Line {
      onend: (() => void) | null = null;
      constructor(readonly text: string) {}
    }
    const voice = { getVoices: () => [{ name: 'Kyoko', lang: 'ja-JP' }], speak: (line: Line) => {
        if (line.text.trim()) window.heard = line.text;
        setTimeout(() => line.onend?.(), 30);
      }, cancel: () => {}, addEventListener: () => {} };
    Object.assign(window, { SpeechSynthesisUtterance: Line });
    Object.defineProperty(window, 'speechSynthesis', { value: voice });
  });
};

/**
 * Someone past the first visit who finds the words herself. `taught` are the phrases she has already
 * copied; any other is still shown to her the first time.
 */
export const settled = (page: Page, taught: string[] = []) =>
  page.addInitScript(
    (help) => {
      if (localStorage.getItem('hanasu.progress')) return;
      const settings = { furigana: 'always', romaji: false, speechRate: 1, quietMode: false, dailyGoalSentences: 10, partner: 'scripted', support: 'none' };
      const saved = { schemaVersion: 2, createdAt: 0, settings, scenarios: {}, mastery: {}, days: [], unprompted: {}, placement: { at: 0, level: 1 }, help };
      localStorage.setItem('hanasu.progress', JSON.stringify(saved));
    },
    Object.fromEntries(taught.map((key) => [key, { stage: 3, good: 0 }])),
  );

/** Past the first visit and out on the street, by the shortest way. */
export async function toTheStreet(page: Page, base = '') {
  await page.getByRole('button', { name: /still learning the basics/ }).click();
  await page.waitForURL(/#\/today/);
  await page.goto(`${base}/#/`);
}

export async function speak(page: Page, jp: string) {
  await page.evaluate((text) => (window.say = text), rubyToPlain(jp));
  await page.getByRole('button', { name: 'Speak', exact: true }).click();
}

export async function pickTiles(page: Page, tiles: string[]) {
  for (const tile of tiles) {
    // Furigana sits between the kanji, so tiles are found by all their text.
    const text = rubyPieces(tile).map((piece) => piece.base + (piece.reading ?? '')).join('');
    await page.locator('.tile:not([data-used="true"]):not(.pop)').getByText(text, { exact: true }).first().click();
  }
  await page.getByRole('button', { name: 'Check' }).click();
}

/** Answers the drill on screen, `said` in place of the right answer. Returns its question. */
export async function answerDrill(page: Page, said?: string): Promise<string> {
  const prompt = await page.getByRole('heading', { level: 2 }).first().innerText();
  if (prompt === 'Say back what you hear.' || prompt.startsWith('A new phrase')) {
    // Nothing on screen says what it was, so she repeats what the phone just said.
    await speak(page, await page.evaluate(() => window.heard ?? ''));
    return `by ear: ${await page.evaluate(() => window.heard ?? '')}`;
  }
  const drill = drillsFor(await nameOf(page)).get(prompt);
  if (!drill) throw new Error(`No drill asks "${prompt}"`);
  if (drill.kind === 'catch') await page.getByRole('button', { name: drill.choices[drill.answerIndex] ?? '' }).click();
  // Someone being shown the way says it; otherwise it is built from its pieces.
  else if (drill.kind === 'build' && (await page.locator('.tile').count())) await pickTiles(page, drill.tiles);
  else await speak(page, said ?? drill.target.jp);
  return prompt;
}

/** Holds the conversation on screen to its end. Returns what she was asked to do, and said. */
export async function holdTalk(page: Page, look?: (turn: number) => Promise<void>): Promise<string[]> {
  const talk = page.locator('.talk');
  const [id, play, twistId] = await Promise.all(['data-scene', 'data-play', 'data-twist'].map((name) => talk.getAttribute(name)));
  const template = templates.find((s) => s.id === id);
  if (!template) throw new Error(`No scene "${id}"`);
  const scene = vary(template, Number(play), called(await nameOf(page)));
  const said: string[] = [];
  let at: string | null | undefined = scene.twists.find((t) => t.id === twistId)?.startTurnId ?? scene.startTurnId;
  while (at) {
    const turn = scene.turns.find((t) => t.id === at);
    if (turn?.speaker === 'learner') {
      const model = turn.accepts[0];
      await page.getByText(turn.intent, { exact: true }).waitFor();
      await look?.(said.length);
      await speak(page, model?.utterance.jp ?? '');
      await page.getByText('Sounds natural').waitFor();
      await page.getByRole('button', { name: 'Continue' }).click();
      said.push(rubyToPlain(model?.utterance.jp ?? ''));
      at = model?.next;
    } else at = turn?.next;
  }
  return said;
}

/** Goes through today's session from its first step. Returns each step: a question, or a conversation. */
export async function holdSession(page: Page, look?: (where: string) => Promise<void>): Promise<string[]> {
  const steps: string[] = [];
  const done = page.getByRole('heading', { name: 'That’s today done' });
  const drill = page.locator('main[data-step]');
  for (let i = 0; i < 40; i++) {
    await done.or(drill).or(page.locator('.talk')).first().waitFor();
    if (await done.isVisible()) return steps;
    if (await page.locator('.talk').isVisible()) {
      const scene = await page.locator('.talk').getAttribute('data-scene');
      const said = await holdTalk(page, (turn) => look?.(`talk-${turn}`) ?? Promise.resolve());
      steps.push(`${scene}: ${said.join(' ')}`);
      await page.locator('.talk').waitFor({ state: 'detached' });
      continue;
    }
    const at = await drill.getAttribute('data-step');
    await look?.(`step-${at}`);
    steps.push(await answerDrill(page));
    await look?.(`answered-${at}`);
    await page.getByRole('button', { name: /^(Next|Finish)$/ }).click();
    await page.locator(`main[data-step="${at}"]`).waitFor({ state: 'detached' });
  }
  throw new Error('The session never ended');
}
