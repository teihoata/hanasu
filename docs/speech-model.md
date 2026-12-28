# The recogniser inside the Android app

For phones with no speech service that works, the app has its own: ReazonSpeech k2 v2 (int8, about
160 MB), run by [sherpa-onnx](https://github.com/k2-fsa/sherpa-onnx), with Silero to tell talking from
noise. What it hears goes to the same judge as everything else (`src/core/judge.ts`). It is never told
what answer to expect.

## Choosing it

Measured on 28/12/2026 on 200 of the app's model answers. **Passed** means the judge called the line
natural or understood when asked its own question. **Wrong passed** means it did so when asked another
question from the same scene.

| Model | Licence | Passed | With noise (10 dB) | Wrong passed | Size |
| --- | --- | --- | --- | --- | --- |
| ReazonSpeech k2 v2 | Apache 2.0 | 93% | 90% | 2 of 200 | about 160 MB |
| Moonshine tiny, Japanese | Moonshine Community (not open) | 92% | 79% | 2 of 200 | 72 MB |
| Vosk small, Japanese, best of 5 | Apache 2.0 | 73% | not measured | 2 of 200 | 97 MB |

The owner chose ReazonSpeech.

**Those recordings flatter ReazonSpeech**: each was accepted by checking it with that very model
([voices.md](voices.md)). So it was also given voices it never vetted:

| The same 200 lines | Passed | With noise |
| --- | --- | --- |
| The app's recordings | 93% | 90% |
| The same, three semitones up or down and a fifth faster or slower | 91% | 85% |
| Another computer voice (Open JTalk) | 86% | 56% |
| The app's recordings at a twentieth of the volume | 93% | |

All of it is computer voices. A learner's accent, hesitation and a real room are harder, and nobody has
measured them.

## Wrong lines that pass

The judge passes these (as natural, or "close") when they are **typed** too, so they are the judge's
leniency about near-identical lines and not the recogniser's mistake:

| Said | Asked for |
| --- | --- |
| 今行きます。 | 今開けます。 |
| では、失礼します。 | 失礼します。 |
| 百円です。 | 百円ですね。 |
| コーヒーが好きです。 | コーヒーがいいです。 |
| これをください。 | それをください。 |
| これはいくらですか？ | 子どもはいくらですか？ |
| ねぎ抜きでお願いします。 | 氷抜きでお願いします。 |
| 財布をなくしてしまったんですが。 | 切符をなくしてしまったんですが。 |

## Measuring again

```sh
npx tsx scripts/speech/sample.ts android/app/src/androidTest/assets/lines 40 12   # needs ffmpeg
cd android && ./gradlew :app:assembleDebug :app:assembleDebugAndroidTest
adb install -r app/build/outputs/apk/debug/app-debug.apk
adb install -r app/build/outputs/apk/androidTest/debug/app-debug-androidTest.apk
adb shell am instrument -w -r -e class nz.marcusball.hanasu.speech.InsideRecogniserTest \
  nz.marcusball.hanasu.test/androidx.test.runner.AndroidJUnitRunner
```

It prints `HEARD<tab>id<tab>milliseconds<tab>text`. Keep the second and fourth fields and score them with
`npx tsx scripts/speech/score.ts <file> 40 12 --list`. `npx vitest` doesn't cover the Java: the choice
between services is tested by `./gradlew :app:testDebugUnitTest`.
