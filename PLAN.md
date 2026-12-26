# Hanasu — plan

**Walk into a Japanese shop, get asked something, and answer. Out loud, before the moment passes.**

## The idea

はなす (*hanasu*) means "to speak". Hanasu is a game of short real-life scenes: a convenience
store till, a noisy izakaya, a ticket gate. Someone talks to you. You talk back. What you say
changes what happens next.

It is built first for one person: someone a year into Duolingo who can match words and read kana,
yet freezes when a shop assistant asks a simple question. Duolingo taught them to *recognise*
Japanese. Hanasu teaches them to *use* it.

**What we got wrong.** This plan first took it that they knew the phrases and froze. They tried the live
app and said: *“It's still a bit hard to know what to say. It's like being thrown deep in when I'm
still struggling with the basics.”* So there is now a beginners' chapter, **First steps**, that teaches
the basics from nothing before the first shop, and Hanasu shows what to say before it asks for it,
taking the help away as each phrase sticks.

A good first fortnight: a new scene from First steps each day, saying hello on day one by saying what
they're shown; then the convenience store, and a week later from the English or from nothing, on a
version they haven't seen.

## What a year of Duolingo leaves out

| After a year they can | In a real conversation they need to | So Hanasu |
| --- | --- | --- |
| Pick the right word from four | Pull the words from memory | Gives a situation, never a sentence to translate |
| Read a line, then hear it slowly | Catch it by ear, once, at speed, in shop keigo | Plays the voice first; text comes after, on request |
| Build sentences from tiles, untimed | Start talking within a few seconds | Measures hesitation and shows it falling |
| Say 私は水が欲しいです | Say お水お願いします | Teaches chunks people really say, and marks answers "natural" or "understood" |
| Fail and lose a heart | Miss a word and recover | Teaches repair: もう一度お願いします works in every scene |

## How it teaches

- **Chunks, not words.** The unit is a ready-made frame such as 〜でお願いします, which goes on to work
  in a café, a taxi and a clinic. Each scene teaches three to five and brings back older ones.
- **Taught before asked.** No phrase is asked for before she has heard it, seen what it means and
  copied it. That holds in every step of Today, every drill and every conversation.
- **Help fades by phrase, not by day** (`core/support.ts`): the whole answer (Japanese, romaji,
  English, Play and Slow), then the answer with a gap, then the English meaning, then nothing. Two
  good goes move a phrase on; a miss moves it back at once. **Show me what to say** brings the whole
  answer back at any stage. Using it is never a failure: the phrase just comes back sooner.
- **How much help is hers to choose**: *Show me* (the guided way, for anyone new), *A little* (from
  the English meaning) or *None*. Guided, a conversation shows one thing at a time, what was said and
  what it means, with what to do now, no clock and nothing speaking up if she is quiet.
- **Ear first.** Every scene is heard before it is read; in the guided way the words come with it. Partner lines have variants, so the learner
  learns the meaning and not the recording.
- **Speak every time.** Nearly every step ends with the learner's voice. Tapping is the fallback.
- **Hints fade.** An idea, then the chunk, then the first words. After that the partner helps and the
  scene goes on. Nobody gets stuck, and nobody fails.
- **Meaning before polish.** The first question is "would they understand?", then "is it natural?".
  One correction at a time, the one that matters most.
- **Three skills, tracked apart.** Each chunk has its own spaced-repetition schedule for hearing it
  (`listen`), building it (`form`) and saying it unprompted (`speak`). Recognising a chunk never
  counts as being able to say it, which is exactly the gap this learner has.
- **Interleaved.** Reviews turn up inside new scenes, not in a separate pile of flashcards.

## The game loop

The **Today** button is one visit, about eight minutes, planned by `src/core/today.ts`:

1. **Bring it back** (2 to 3 min). Phrases that are due, each from a bare situation. The first one is
   said within seconds of opening.
2. **Something new** (2 min). The next place's phrases: heard and copied, then said cold.
3. **The conversation** (3 min). The new place, or an earlier one with a twist. Its details change
   every time, so it is answered by listening and not from memory.
4. **Look back**. What was said today beside the first week, and what comes tomorrow. If she keeps a
   voice diary, one phrase is recorded here, to play beside the same phrase weeks later.

A miss comes back once, before the conversation. The first visit asks which sounds like her: still
on the basics (no test, straight there with full help), knows phrases but freezes (a few spoken
moments to find the level, with the answer one tap away), or test me (the same, without).
Someone already playing can say at any time that they are still learning the basics (in the one-time
offer or in Settings): First steps goes to the top, help starts full again, and nothing is lost. After
a session on one of the First steps, **Keep going: next step** is there if wanted. From the street, any place can also be opened on its own: listen in, warm up, train
your ear, talk, or try a twist.

**What keeps it fun:** the scenes are places on a street, each behind its own noren curtain. A scene
earns up to three stamps (finished, finished without hints, twist without hints). The number that
grows is *sentences said out loud*, and the one that falls is *time to start speaking*. No hearts, no
leagues, no guilt messages. A missed day costs nothing. The apps can remind her once a day, if she asks.

## First steps

The beginners' chapter, level 0: eight very short scenes, each one new idea, two to four turns, answers
of one to three words at first. Partners are slow, clear and polite (です and ます, no keigo). Each
phrase says in plain words what it does and how it is built. Each scene leans on the ones before.

| | Scene | You learn |
| --- | --- | --- |
| 1 | Hello | おはようございます, こんにちは, こんばんは, では、また |
| 2 | Thanks and sorry | ありがとうございます, すみません |
| 3 | Yes please, no thank you | はい、お願いします, 〜は大丈夫です |
| 4 | Once more, please | もう一度お願いします, ゆっくりお願いします, わかりません |
| 5 | This one, please | これ／それをください, いくらですか, prices |
| 6 | Where is it? | 〜はどこですか, ここ, そこ, あそこ, 右, 左 |
| 7 | About you | your name, 〜から来ました, 〜が好きです, 〜がいいです |
| 8 | Your first chat | nothing new: a small real conversation from what you have |

One is met each day, without waiting for a second visit with a twist. Someone who starts at level 1 or
higher, or had already practised before the chapter arrived, finds it folded away on the street,
marked optional. The daily session doesn't send them back to it unless they open a scene themselves.

## The scenes

Then twenty-four, in order of how unpredictable the other person is. Titles and goals live in
`src/content/catalog.ts`.

| | Scene | You learn to | New chunks, for example | A twist |
| --- | --- | --- | --- | --- |
| 1 | Convenience store (コンビニ) | Answer the till's rapid questions | 〜は大丈夫です, 〜でお願いします | Nothing to heat; straight to the bag |
| 1 | Café (カフェ) | Order it your way | 〜を一つください, 店内で | They have run out of oat milk |
| 1 | Train station (駅) | Find the train and platform | 〜に行きたいんですが, 何番線 | The line is delayed |
| 1 | Taxi (タクシー) | Say where to, how long, where to stop | 〜までお願いします, 〜で止めてください | The driver doesn't know the place |
| 1 | Parcel at the door (宅配便) | Answer the bell, say where to put it | 今行きます, 〜に置いてください | It's for next door |
| 1 | Post office (郵便局) | Send a parcel home | 〜を送りたいんですが, 〜はいくらですか | You've come to collect one |
| 2 | Asking the way (道案内) | Ask, then follow the answer | 〜はどこですか, まっすぐ行って | It's quicker by bus |
| 2 | Ramen shop (ラーメン屋) | Get a seat, order your way, pay | 〜人です, おすすめは何ですか | An allergy to mention |
| 2 | Izakaya (居酒屋) | Order in rounds, toast | とりあえず〜, もう一杯 | A colleague pours for you |
| 2 | Clothes shopping (買い物) | Try on, ask for another size | 着てみてもいいですか, もう少し〜 | Only the wrong colour is left |
| 2 | Taking something back (返品) | Say what's wrong, ask for another | 〜ないんです, 〜できますか | You have no receipt |
| 2 | Hair salon (美容院) | Say how you want it, and how much off | 〜にしたいんですが, 〜くらい切ってください | It's still too long |
| 2 | Seeing the sights (観光) | Ask for a photo, say where you're from | 〜から来ました, 初めてです | No photos here |
| 3 | Everyday chat (世間話) | Say what you did, ask back | 〜に行ってきました, 〜はどうでしたか | They disagree with you |
| 3 | Making friends (友達づくり) | Introduce yourself, make a plan | 〜が好きなんです, 今度〜ませんか | They switch to casual speech |
| 3 | A new neighbour (ご近所さん) | Introduce yourself, learn the rubbish days | 〜に引っ越してきました, 〜はいつですか | You were noisy last night |
| 3 | Checking in at an inn (旅館) | Check in, ask about dinner and bath | 予約した〜です, 〜は何時からですか | Your booking can't be found |
| 3 | At work (職場) | Give a deadline, offer help, leave first | 〜までに, 〜ましょうか, お先に失礼します | It isn't finished |
| 3 | Visiting someone's home (お宅訪問) | Arrive, eat and leave politely | お邪魔します, そろそろ〜 | A dish you can't face |
| 4 | At the pharmacy (薬局) | Say what hurts, since when | 〜が痛いんです, 〜から | They ask about medicine you take |
| 4 | Phone booking (電話予約) | Do it all with no gestures | 〜名で予約したいんですが | That time is full |
| 4 | Lost property (忘れ物) | Say what, when, where and what's in it | 〜をなくしてしまったんですが, 〜に忘れました | Nobody has handed it in |
| 4 | Giving your details (お名前と番号) | Spell a name, give a number, check it | つづりは〜です, 電話番号は〜です | They mishear a letter |
| 4 | Running late (遅刻の電話) | Ring a friend, all in casual speech | 〜くらい遅れそう, 先に〜てて | This time your friend is late |

Every scene is written by hand, checked by `scenarioProblems` in the tests, and should be read by a
native speaker before the family relies on it.

## Principles

- **Fun first.** Speaking within a minute of opening the app, and never a question before the words to
  answer it with have been heard and copied.
- **No keys needed.** No account, no AI, no paid service. Scenes, judging and progress all run on the
  device.
- **Honest.** Say "I didn't hear that" when the microphone caught nothing. Never score pronunciation
  or pitch accent: a speech recogniser reports which words it heard, not how good they sounded.
- **Kind.** The learner is an adult, who may know plenty of words and no phrases. No baby talk, no shame.
- **Private.** Progress stays on the phone. If a phone's speech service sends audio to its maker, say
  so before the first use. Her voice is recorded only for the diary, only if she says yes, and stays on
  the device: never uploaded, and in a saved copy only if she puts it there.
- **Works in public.** Quiet mode swaps speaking for typing or tiles, anywhere, at any time.

## Architecture

TypeScript throughout, Node 22.13+. The app is a static site; the server only hands it out.

- `src/core/` — no browser, no React. `types.ts` (every shared contract), `ports.ts` (what the game
  needs from the device), `ruby.ts` (furigana markup), `validate.ts` (the scene checker). Judging,
  scheduling and the scene player go here too.
- `src/content/` — `catalog.ts` and one file per scene in `scenarios/`, found automatically, so
  scenes can be written in parallel without touching a shared list.
- `src/web/` — Vite, React and Tailwind. `theme.css` holds the design tokens.
- `src/server/` — Express: `/health` and the built app. Later, the optional AI partner.
- Tests: Vitest for the core, content and server; Playwright for the smoke path.

### Speaking and listening, on every phone

Web speech is patchy, so the game talks only to the interfaces in `ports.ts` and picks the best
option that the device really has:

| | Hearing the learner | Speaking to the learner |
| --- | --- | --- |
| Everywhere, first | See below | Recordings that come with the app, a pack for each scene ([docs/voices.md](docs/voices.md)) |
| Android, Chrome | Web Speech API; usually needs a connection | `speechSynthesis` |
| iPhone, Safari | Web Speech API; must be tried on a real phone, above all from the home screen | `speechSynthesis` |
| Native apps | `@capacitor-community/speech-recognition` (the web view has no reliable recogniser) | `@capacitor-community/text-to-speech` |
| Nothing available, or offline | Record and compare by ear, type, or tiles | The recordings of places already opened, then text |

Offline, everything works except recognition on phones that need a connection for it, and those fall
back to the last row. The phone's own
voice varies, so it is only used for what isn't recorded, such as an unusual name.

**Judging without AI:** even out spelling (kanji to kana, number forms, punctuation, polite fillers),
compare every recogniser guess with every accepted answer, take the nearest, then line up the pieces
to find the one slip worth mentioning. Same input, same result.

**Off the path, without AI:** when the answer isn't one of those, `core/surprises.ts` works out what a
person would do about it: say it again, explain a word, take another choice and use it from then on,
accept a no, answer a question, wait. Each scene's own replies are in `content/surprises/`. What it
can't place gets "sorry?" and an easier question, never a pretend success.

**Recording** (`game/record.ts`) never runs while speech is being checked, since some phones can't do both.
The voice diary (`core/diary.ts`) is apart from `UserProgress`, so it can't leave in an export by accident.
**Reminders** (`core/reminders.ts`) are single notifications for the next seven days, set again at each
practice and each return to the app. Native apps only.

### Optional AI partner

A second `ConversationPartner` for free talk once a scene is mastered. Off unless the server has a
key, which stays on the server. It gets the scene and its chunks, stays in character, and hands back
the same `SpeechEvaluation` as the scripted one. If the connection drops, the scripted partner takes
over. Nothing in the first six stages depends on it.

### Phones

- **Installable web app** first: manifest, icons and a service worker that keeps the app offline. A
  new version takes over by itself; the page reloads to match only before the first tap or out on the
  street, so it never reloads mid-scene.
- **Capacitor 8** for the App Store and Play Store, from the same build (`capacitor.config.ts`).
  Version 9 needs Node 24. iOS builds need the MacBook.
- **Progress** is one `UserProgress` document in IndexedDB (native: Capacitor Preferences or a file),
  with export and import as a file. iPhones can clear a website's storage when it isn't used, so ask for persistent
  storage and suggest adding it to the home screen.

### Hosting

Follows the marcusball.nz conventions: `Dockerfile` and `docker-compose.yml` for Synology Container
Manager on port 3220, `https://hanasu.marcusball.nz` through the Cloudflare Tunnel, no hard-coded
origins, `/health` returns 200. Microphones only work over HTTPS (or on localhost).

## Build stages

Stage 1 is done. Stages 2, 3 and 4 share only `src/core/types.ts` and `ports.ts`, so they can run at
the same time.

1. **Scope and scaffold.** This plan, the shared contracts, the look, the convenience store scene,
   install and offline support, Docker, checks on every pull request.
2. **Voice and judging.** Voice in and out for the web with fallbacks, the answer judge with a test
   set of real near-misses, quiet mode.
3. **Scenes.** The other eleven, two or three per task, each with drills and at least one twist.
4. **Scene player and progress.** The turn engine, hints and rescue, drills, spaced repetition per
   skill, saving, export and import.
5. **The game.** The street, listen in, warm up, your turn, twist, look back, stamps, settings, first
   run with a sound and microphone check. Needs 2 and 4.
6. **Phones and launch.** iOS and Android projects with native voice plugins, tried on real phones;
   deploy to the NAS; Playwright path through a whole scene.
7. **AI partner.** Free talk, behind a server key. Only once the rest is in daily use.

**Done means:** the learner it was built for plays most days for two weeks, and says more on their
next trip than they did on the last.

## Not in scope

Teaching kana or kanji from zero (the basics are spoken, with furigana and romaji), JLPT lists, pronunciation or pitch scores, accounts and sync,
leaderboards, payments, other languages.
