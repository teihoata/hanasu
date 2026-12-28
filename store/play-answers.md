# Play Console: drafted answers

Drafts for the person who fills in the forms. Each is from the code as of 1.4 (5); read the form's
current wording before ticking. **Questions for you** are at the end.

## Privacy policy

`https://hanasu.marcusball.nz/privacy.html`. Deploy the site first and open it once.

## App access

**All functionality is available without special access.** No sign-in, account or code: there is no
login screen or account code in `src/`, and the server has only `/health` and static files
(`src/server/app.ts`).

## Ads

**No, the app contains no ads.** No ad SDK in `package.json` or `android/app/build.gradle`.

## Data safety

**Recommended: the app does not collect or share any user data.** (See question 1.)

| What | Where it goes | Evidence |
| --- | --- | --- |
| Progress, settings, name | On the device (`localStorage`) | `src/web/game/state.tsx`, `core/types.ts` |
| Voice diary | On the device, kept out of backup | `src/web/game/diary.ts`, `res/xml/backup_rules.xml`, `data_extraction_rules.xml` |
| Speech for checking | Android's `SpeechRecognizer`: the phone's speech service, which may use the network. Where none works, the recogniser inside the app, on the device. The app gets text and keeps none | `android/.../speech/` (`Turn`, `PhoneEngine`, `InsideEngine`); notice in `components/AnswerPad.tsx` |
| Unrecorded lines, maybe with the name | The phone's text-to-speech engine | `voice.ts` (`nativeOutput`) |
| Saved copy | Only where the person sends it from the share sheet | `src/web/game/copy.ts`, `screens/Progress.tsx` |
| Progress and name in Android backup | The person's own backup | `allowBackup="true"` in the manifest |
| Analytics, crash reports | None in the app. The website's Cloudflare statistics are not in the app, which loads only bundled files | `package.json`; the only `fetch` calls are `recordings.ts` and `ambience.ts` |

Google's definition: "'Collect' means transmitting data from your app off a user's device", and data
processed only on the device need not be declared ([help page](https://support.google.com/googleplay/android-developer/answer/10787469),
read 27/12/2026). If the form asks anyway: encrypted in transit, not applicable; deletion, uninstall
or clear the app's storage (there is nothing on a server); no account creation.

## Content rating (IARC)

Category: the reference, news or educational one (not a game).

| Topic | Answer | Evidence |
| --- | --- | --- |
| Violence, fear | No | No such content in `src/content/` |
| Sexual content or nudity | No | As above |
| Bad language | No | As above |
| Alcohol, tobacco, drugs | **Alcohol is referred to.** No tobacco or illegal drugs | The izakaya scene orders beer, highballs, sake and plum wine and joins a toast (`scenarios/izakaya.ts`, `surprises/izakaya.ts`); a beer may be offered on a home visit (`surprises/home-visit.ts`). No drunkenness, and nothing urges anyone to drink |
| Medicines | Mentioned: buying painkillers and similar at a pharmacy, and being told not to drink with them | `scenarios/clinic.ts`, `surprises/clinic.ts` |
| Gambling | No | |
| Users interact or share content with each other | No | No server or chat; the partners are scripted. The share sheet only hands on the person's own saved copy |
| Shares location | No | No location permission |
| Buys digital goods | No | No billing library |

Answer the alcohol question truthfully as a reference in a language lesson. The rating that results is
IARC's to decide.

## Target audience and content

- **Target age: 18 and over.** It is aimed at adults learning Japanese (`PLAN.md`: someone a year into Duolingo), and mentions
  alcohol.
- **Not directed at children.** See question 3 about the cartoon mascot.
- News app: **No.** COVID-19 tracing or status: **No.**

## Health

**No health features.** The pharmacy and symptom phrases are Japanese practice; the app gives no
medical advice and records nothing about anyone's health (`scenarios/clinic.ts`).

## Financial features

**None.** No payments, banking, loans or crypto. "Paying by card" is a line in a scene.

## Government

**Not a government app**, and it does not speak for one.

## Advertising ID

**No.** No `AD_ID` permission in the merged release manifest.

## Questions for you

1. **Speech checking in Data safety.** Google's page does not say whether audio that the phone's own
   speech service sends to its maker counts as the app collecting it. "No data collected" rests on it
   being the phone's service, not ours. The cautious alternative is to declare *Voice or sound
   recordings*: collected, processed ephemerally, optional, for app functionality, encrypted in
   transit. The same page is silent on Android backup. Which do you want?
2. **Contact email.** Play requires one on the listing and shows it publicly. Which address?
3. **Children.** Koto, the cartoon helper, could be read as appealing to children. If Play asks, the
   intended answer is that the app is for adults. Are you content with 18+?
4. **Developer account.** A personal account created after 13/11/2023 needs a closed test with at
   least 12 testers for 14 days before production. Is that yours, and who are the testers?
5. **Countries.** Where should the closed test be available?
6. **Voices.** `docs/voices.md` says to read the voice terms again before a big release. They were read
   on 25/12/2026.
