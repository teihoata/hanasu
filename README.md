# Hanasu

Speak Japanese out loud, one real-life scene at a time. A conversation game for people who have
learned words and still freeze when someone talks to them.

The idea and the stages are in [PLAN.md](PLAN.md); commands and conventions are in
[AGENTS.md](AGENTS.md).

```sh
npm ci
npm run dev
```

On the NAS: `docker compose up -d --build`, then `http://<nas address>:3220/health` answers
`{"ok":true}`. All the steps, with the public address: [docs/deploy.md](docs/deploy.md).

## Phones

On the web, open the site and add it to the home screen: it then works offline (checking speech may
still need a connection). The Android app can check speech with no connection, with a recogniser of
its own.

Native apps, from the same build (Capacitor 8):

```sh
npm run android:apk   # JDK 21 and the Android SDK; the APK lands in android/app/build/outputs/apk/debug/
npm run cap:ios       # on a Mac with Xcode and CocoaPods
```

The iOS project uses CocoaPods, because the speech recognition plugin has no Swift package.
