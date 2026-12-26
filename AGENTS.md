# Notes for agents

Read `PLAN.md` first. `src/core/types.ts` and `src/core/ports.ts` are the contracts other tasks build
against: add optional fields freely, but don't rename or remove one without updating every use.

## Commands (Node 22.13+)

| | |
| --- | --- |
| `npm ci` | install |
| `npm run dev` | the web app with hot reload, on http://localhost:5173 |
| `npm run dev:server` | the Express server on port 3000 (`PORT` changes it); serves the last build |
| `npm run typecheck` | types, for everything and again for the server's own build |
| `npm run lint` | ESLint |
| `npm test` | Vitest; one file: `npx vitest run tests/core.test.ts` |
| `npm run build` | server to `dist/server`, web app to `dist/web` |
| `npm start` | runs the build |
| `npm run check` | typecheck, lint, test and build: what CI runs |
| `npm run test:e2e` | Playwright against the build; run `npm run build` first |
| `npm run icons` | redraws the app icons after changing `scripts/build-icons.ts` |
| `npm run cap:sync` | builds and copies into `android/` and `ios/` |
| `npm run cap:android` / `cap:ios` | syncs, then opens Android Studio / Xcode (iOS needs a Mac with CocoaPods) |
| `npm run android:apk` | a debug APK; needs JDK 21 and the Android SDK |

## Playwright on herdr-vm

One browser at a time: always `--workers=1` (`npm run test:e2e` has it), never two runs at once, and
no heavy build beside it. The VM swaps and stalls otherwise. If the browser is missing:
`npx playwright install chromium`.

## Code

- `src/core` runs in Node and the browser: no DOM, no React, and relative imports end in `.js`.
- Write Japanese with its readings in place, `{温|あたた}めますか？`, and show it only through
  `<Japanese>`, which sets `lang="ja"` (without it, phones may draw Chinese shapes of the kanji).
- A new scene is one file, `src/content/scenarios/<id>.ts`, with a default export. It is found by
  itself and checked by `tests/content.test.ts`. A chunk is introduced by one scene only; others list
  it in `reviews`, which works once the scene that introduces it is on your branch.
- What changes between plays goes in the scene's `slots`, used as `<id>` or `<id.fact>` in any line. The
  first value of each is the first play. A turn's `keys` are details she must have heard, so its
  `intent` must not name them. Give each new chunk two `recalls` or more. `src/core/variation.ts` has
  the rules, and `tests/variation.test.ts` checks every version.
- What a partner says to answers off the path is in `src/content/surprises/<id>.ts`, found by itself; a
  scene without one still gets the general replies. `src/core/surprises.ts` decides which reply fits. It
  must never pass an answer it can't place: add the answer to `tests/surprises.cases.ts` first.
- Saved progress is version 2. Changing its shape needs a step from every earlier version in
  `parseProgress`, with a test.
- Colours come from `src/web/theme.css` (`bg-paper`, `text-ink`, `bg-ai`). Tailwind's own palette is
  off. Vermilion (`shu`) is only for the learner's turn to speak.
- The service worker (`src/web/sw.js`) is only in the build. A new one takes over at once, and the page
  reloads to match only before the first tap or on the street (`game/update.ts`), so after a rebuild
  reload twice. Old pages get their `/assets` files from the worker: keep that working. Settings shows
  which build is running. `npx tsx scripts/try-update.ts <old commit>` updates a real release.
- Stay on Capacitor 8 while we are on Node 22 (9 needs Node 24), and TypeScript 6.0
  (typescript-eslint doesn't take 7 yet).

## Git

- Branch from `main` as `task/<short-name>`, one pull request per task. Never push to `main`.
- Before finishing: `git fetch`, `git rebase origin/main`, `npm run check`. Force-push your own branch
  only, with `--force-with-lease`.
- The `Check` workflow must pass before a merge. It runs on `ubuntu-latest`; this repo has no
  self-hosted runner.
- Don't commit `dist/`, `output/`, screenshots or `.env`.
