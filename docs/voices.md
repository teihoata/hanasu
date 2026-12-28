# The voices

Everyone in Hanasu speaks from recordings that come with the app. They are made on our own computer
with [VOICEVOX](https://voicevox.hiroshiba.jp/) 0.26.2, a free Japanese speech engine. Nothing is sent
anywhere, there is no account and no key, and the app never runs the engine itself: it only plays the
finished recordings. The phone's own voice stands in where there is no recording.

These are synthetic voices. **No native speaker has listened to them yet.**

## What the terms allow

Read on 25/12/2026. Terms change, so read them again before a big release or before charging money.

**The software.** [VOICEVOX's terms](https://voicevox.hiroshiba.jp/term/) allow any use of the audio,
commercial or not. They require a credit that shows VOICEVOX was used, and that each voice's own
terms are followed. Anyone we let use the audio has to do the same. We don't pass on the software, so
its rule against redistributing it doesn't come up.

**The voices.** Each belongs to a character with an owner and terms of its own. We use 18:

| Credit, as it must be written | Terms | What they say that matters here |
| --- | --- | --- |
| VOICEVOX:四国めたん, VOICEVOX:九州そら, VOICEVOX:中国うさぎ, VOICEVOX:東北ずん子, VOICEVOX:東北イタコ, VOICEVOX:中部つるぎ | [zunko.jp](https://zunko.jp/con_ongen_kiyaku.html) | Commercial or not, with a credit. **For apps: put it on a screen people can find.** Not for adult businesses or misleading content |
| VOICEVOX:玄野武宏, VOICEVOX:白上虎太郎, VOICEVOX:雀松朱司, VOICEVOX:麒ヶ島宗麟, VOICEVOX:黒沢冴白 | [VirVox Project](https://www.virvoxproject.com/voicevoxの利用規約) (down for maintenance that day: read in the [Internet Archive's copy of 08/10/2026](http://web.archive.org/web/20261008172306/https://www.virvoxproject.com/voicevox%E3%81%AE%E5%88%A9%E7%94%A8%E8%A6%8F%E7%B4%84)) | Commercial or not, with a credit. Audio handed out as material must carry the same terms. Not to be sold for others to broadcast, and not for training models |
| VOICEVOX:冥鳴ひまり | [official site](https://meimeihimari.wixsite.com/himari/terms-of-use) | Commercial or not, people or companies, no need to ask. Credit needed |
| VOICEVOX:雨晴はう | [amehau.com](https://amehau.com/?page_id=225) | Commercial or not. VOICEVOX must be credited; the name is welcome |
| VOICEVOX:波音リツ | [canon-voice.com](https://www.canon-voice.com/terms) | Anything goes, and VOICEVOX must be credited |
| VOICEVOX:WhiteCUL | [whitecul.net](https://www.whitecul.net/guideline) | Commercial or not, with a credit. Not to be sold for others to broadcast, and not for training models |
| VOICEVOX:離途 | [litmus9.com](https://litmus9.com/#/voicebank#rules) | Commercial or not, with a credit. Not for political, religious or adult content, or for training models |
| VOICEVOX:春歌ナナ | [nanahira.jp](https://nanahira.jp/haruka_nana/guideline.html) | Commercial or not, with a credit |
| VOICEVOX:小夜/SAYO | [official site](https://316soramegu.wixsite.com/sayo-official/guideline) | Commercial or not, with a credit. Audio handed out as material must carry the same terms |

VOICEVOX also sums up every voice's terms in one place, in
[the terms of its voice models](https://github.com/VOICEVOX/voicevox_vvm/blob/main/TERMS.txt).

The voices are published characters whose owners offer them for this. None is a copy we made of
somebody's voice, and nothing here names or imitates a real person.

**Two bans we read narrowly.** 離途's site forbids passing on "this site's content" (当サイトのコンテンツ) and
小夜/SAYO's forbids passing on "materials" (素材). We take both to mean their downloads and pictures: 離途's
terms name generated speech (音声波形) separately and allow its commercial use, and 小夜/SAYO's say what to do
when generated audio is passed on. If an owner ever says otherwise, change the voice in `cast.ts`.

**Left out on purpose:** 青山龍星, もち子さん, 後鬼, No.7, Voidoll, ぞん子 and ユーレイちゃん (some or all
uses need permission first); 春日部つむぎ (its terms forbid "secondary distribution" without saying of
what); 剣崎雌雄, ちび式じい, 栗田まろん and 琴詠ニア (their full terms couldn't be read).

## What we have to do

- **Credits.** Settings → Voices → Credits lists them all, from `credits` in `src/content/cast.ts`. A
  voice added to the cast is credited by itself. Put the same list in the App Store and Play Store
  descriptions.
- **The recordings aren't free material.** They are in this repository and in the app, and anyone who
  takes them from there is bound by the same terms: credit, and no training of voice models on them.
  `src/web/public/audio/TERMS.txt` says so beside them.
- **Before Hanasu makes money**, read the terms again. All 18 allow it today.

## Who speaks

`src/content/cast.ts` gives each partner a voice, and the learner's model answers one of their own that no
partner has. There are 34 speaking parts and 18 voices, so many share one. The beginners' chapter uses eight
different ones, slowed a little. Those are set at
another pitch or speed, and are never next to each other on the path.

## How a line is played

1. A line is looked up sentence by sentence in the scene's pack, then in the pack for her name.
2. A sentence with 20 versions or fewer is recorded whole. One with more (any day, at any hour, for any
   number of people) is recorded in its phrases, and they are said one after another.
3. Slow, and the speeds in Settings, are the same recording stretched without changing its pitch
   (`src/core/stretch.ts`).
4. If some of a line isn't recorded, or its pack can't be fetched within six seconds, the phone's own
   voice says all of it. That covers a name outside the list in `cast.ts`.

A pack is fetched when its place is first opened and then kept on the phone. Settings can save them all.

## Background sound

Off until it is turned on, in Settings or with the speaker button in a conversation, and quiet while the
microphone is open. `scripts/voices/ambience.ts` makes all six. The murmur is these same voices, many at
once and muffled, so the credits above cover it. The rest is noise and tones made in the script.

## Size

Recordings are 24 kbit/s MP3. All 95 packs are 57.1 MB and the six background sounds 0.4 MB. A place is 1.1
to 5.0 MB, fetched when it is first opened ("On the phone" is the largest). A name is about 0.1 MB, and
only hers is fetched. The website's first load gets the background sounds but no voices. The phone apps
carry all of it: a debug build for Android is 56.2 MB. The iPhone app hasn't been built, and gains the same 53 MB.

## Checking the readings

Two checks, both run on 25/12/2026:

1. **Before recording**, the engine says in kana how it is about to read a line. That has to match the
   furigana, or the misread word is given to it in kana. If it still differs, the script stops. All lines passed.
2. **After recording**, a speech recogniser that has never seen the text (ReazonSpeech's model, through
   sherpa-onnx, both Apache 2.0) wrote down what it heard in all 10,104 recordings. 9,080 came back as
   written or as the same sounds. 1,024 did not: [voices-mismatches.tsv](voices-mismatches.tsv) lists
   every one, unedited.

We read the 1,024 by how far they are from the furigana, the furthest first, and of the nearest ones a
sample of about a hundred. None of those read was a wrong reading. They were:

- names on their own, taken for a word: ジョー as そう, ボブ as 五分, マシュー as 真っ白
- phone and booking numbers written as sums, and single letters: T as いい, D as B
- ends and beginnings of short phrases: ですね as です, あ as あっ, をお二つ as を二つ
- lines with a pause where it stopped listening. Cut at the pause and heard again, every such sentence
  was all there

What this can't show: where the recogniser writes the same kanji for two readings (七時 is しちじ or ななじ),
only the first check covers it. Neither check hears pitch accent. A native speaker should listen first to
the names, ペイペイ (heard as ケイティ), つけめん, 担々麺 and the model answers' いいえ (often heard as いえ),
which were misheard more than once.

**First steps (26/12/2026).** The 974 recordings made for the beginners' chapter went through both
checks. 785 came back as written and 55 as the same sounds; 134 did not, and all 134 were read. They are
the same kinds as above (names on their own, あ heard as あっ, short words and phrases cut at an end), and
a few single-word lines heard as another word (千円 as 青年, 駅はあそこです as nonsense). The engine's
own reading of those matched the furigana. They are not added to voices-mismatches.tsv. Nobody has
listened to them.

**These checks and the app's own recogniser.** The Android app's recogniser is the same model,
ReazonSpeech. The recordings were accepted by it, so how well it does on them flatters it:
[speech-model.md](speech-model.md) has harder tests.

## Making the recordings again

Needed after changing any Japanese line, or `cast.ts`. `tests/voices.test.ts` fails until it is done.

```sh
docker run --rm -d --name hanasu-voices --cpus 3 -p 127.0.0.1:50921:50021 voicevox/voicevox_engine:cpu-0.26.2
npm run voices        # needs ffmpeg; records only what changed
docker stop hanasu-voices
```

Commit what changes in `src/web/public/audio/`, `src/content/voices.json` and `scripts/voices/made.json`. If two
branches both changed them, take either side and run it again.
