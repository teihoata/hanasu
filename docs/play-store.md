# Google Play

App id `nz.marcusball.hanasu`. The store words, pictures and form answers are in [`store/`](../store/).

## The upload key

Play checks every upload against this key. It is not in the repository, and must never be.

| | |
| --- | --- |
| Keystore | `~/.config/hanasu/upload.keystore` (mode 600, in a folder of mode 700) |
| Password | `~/.config/hanasu/upload.password` (mode 600; one random line) |
| Alias | `upload` |
| Certificate | `CN=Hanasu`, RSA 4096, valid to 19/12/2056 |
| SHA-256 | `38:C2:63:87:F7:35:29:CF:E0:98:E2:40:3E:8D:D7:0E:22:5D:DF:3A:14:A9:40:FC:20:08:6B:1A:FF:BE:1C:57` |

**Back up both files** somewhere safe off this machine, such as a password manager that holds files.
With Play App Signing (the default for a new app) a lost upload key can be replaced by asking Google,
but that takes days; a leaked one should be replaced the same way.

The build looks elsewhere if `HANASU_KEYSTORE`, `HANASU_KEYSTORE_PASSWORD_FILE` or
`HANASU_KEYSTORE_PASSWORD` is set. Without a key, debug builds and CI work as usual,
`assembleRelease` gives an unsigned APK and `bundleRelease` stops with a message.

## Building the bundle

Needs Node 22.13+, JDK 21 and the Android SDK (platform 36).

```sh
export JAVA_HOME=~/opt/jdk-21 ANDROID_HOME=~/android-sdk
npm ci
npm run android:aab   # build, cap sync, bundleRelease
cp android/app/build/outputs/bundle/release/app-release.aab ~/.config/hanasu/Hanasu-<versionName>.aab
"$JAVA_HOME/bin/jarsigner" -verify ~/.config/hanasu/Hanasu-<versionName>.aab   # "jar verified."
```

## The speech model

The app carries its own speech recogniser. `android/app/speech-model.gradle` fetches it on the first
build (about 220 MB, from GitHub and Hugging Face, checked by SHA-256) and the build stops if it can't.
It is not in git. Credits and licences: `src/web/public/speech-licences.txt`, linked from Settings in the
Android app.

A phone downloads about 197 MB (measured with `bundletool get-size total` on a debug bundle,
28/12/2026). Google's [limit](https://support.google.com/googleplay/android-developer/answer/9859372) for
the base module was 500 MB that day. Only ARM phones are built for.

## Version numbers

`versionCode` in `android/app/build.gradle` **must rise for every upload**: Play refuses a number it
has seen, even from a release that was never published. `versionName` is what people see. The current
version is 1.6 (7); 1.4 (5) was the first upload.

## Permissions in the release build

From the merged manifest (`android/app/build/intermediates/merged_manifest/release/`).

| Permission | Why it is there |
| --- | --- |
| `RECORD_AUDIO` | Speech checking, and the voice diary |
| `MODIFY_AUDIO_SETTINGS` | The web view needs it to use the microphone for the diary |
| `INTERNET` | Capacitor's standard web view setup. The app's own code fetches only its bundled files |
| `POST_NOTIFICATIONS` | The daily reminder (Android 13 and newer ask first) |
| `RECEIVE_BOOT_COMPLETED` | From the notifications plugin: puts reminders back after a restart |
| `WAKE_LOCK` | From the notifications plugin, for delivering a reminder |
| `nz.marcusball.hanasu.DYNAMIC_RECEIVER_NOT_EXPORTED_PERMISSION` | Added by AndroidX; private to the app |

`SCHEDULE_EXACT_ALARM` is removed on purpose. The microphone is marked as not required.

## Privacy policy

<https://hanasu.marcusball.nz/privacy.html> (`src/web/public/privacy.html`). It answers only once the
site has been deployed with it ([deploy.md](deploy.md)). Keep it, [`store/play-answers.md`](../store/play-answers.md)
and the code saying the same thing.
