import { useEffect, useState, type ReactNode } from 'react';
import { Capacitor } from '@capacitor/core';
import type { VoiceInputSupport } from '../../core/ports.js';
import type { Utterance } from '../../core/types.js';
import { Japanese, Romaji } from '../components/Japanese.js';
import { DiaryPromise } from '../components/Diary.js';
import { Icon } from '../components/Icon.js';
import { NameField } from '../components/NameField.js';
import { ReminderSettings } from '../components/Reminder.js';
import { Replay } from '../components/ui.js';
import { showSpace, spaceUsed } from '../../core/diary.js';
import { useTakes } from '../game/diary.js';
import { canRecord } from '../game/record.js';
import { localDate, showDate } from '../game/progress.js';
import { useGame, useJapaneseVoice, useOnline } from '../game/state.js';
import { voiceInput } from '../game/voice.js';

const sample: Utterance = { jp: '{温|あたた}めますか？', en: 'Shall I heat it up?' };

function Toggle({ label, help, on, onChange }: { label: string; help: string; on: boolean; onChange: (on: boolean) => void }) {
  return (
    <label className="flex min-h-14 items-center justify-between gap-4 py-2">
      <span>
        <span className="block font-bold">{label}</span>
        <span className="block text-sm text-ink-soft">{help}</span>
      </span>
      <input type="checkbox" role="switch" className="switch" checked={on} onChange={(e) => onChange(e.target.checked)} />
    </label>
  );
}

function Choice<T extends string | number>({ label, value, options, onChange }: { label: string; value: T; options: [T, string][]; onChange: (v: T) => void }): ReactNode {
  return (
    <fieldset className="py-3">
      <legend className="mb-2 font-bold">{label}</legend>
      <div className="grid gap-2" style={{ gridTemplateColumns: `repeat(${options.length}, 1fr)` }}>
        {options.map(([option, name]) => (
          <button
            key={option}
            type="button"
            aria-pressed={value === option}
            className="chip !rounded-slip !px-1"
            data-on={value === option}
            onClick={() => onChange(option)}
          >
            {name}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

function Status({ ok, children }: { ok?: boolean; children: ReactNode }) {
  return (
    <li className="flex gap-2">
      <Icon name={ok ? 'check' : 'bulb'} className={`mt-0.5 ${ok ? 'text-matcha-ink' : 'text-ink-soft'}`} size={18} />
      <span>{children}</span>
    </li>
  );
}

export function Settings() {
  const { progress, settings, set } = useGame();
  const online = useOnline();
  const takes = useTakes() ?? [];
  const voice = useJapaneseVoice();
  const [input, setInput] = useState<VoiceInputSupport>();
  const native = Capacitor.isNativePlatform();
  const [saved, setSaved] = useState(native);
  useEffect(() => {
    void voiceInput.support().then(setInput);
    // In the apps the files are on the phone; on the web the service worker holds them.
    if (!native) void navigator.serviceWorker?.getRegistration().then((r) => setSaved(!!r?.active));
  }, [native]);

  return (
    <div className="enter">
      <main className="page-column with-nav space-y-5 pt-[calc(1.25rem+var(--safe-top))]">
        <h1 className="text-2xl font-bold">Settings</h1>
        <section className="slip p-4">
          <Japanese text={sample.jp} className="spoken-line block" />
          <Romaji text={sample.jp} romaji={sample.romaji} />
          <Replay line={sample} />
        </section>
        <section className="slip p-4">
          <NameField />
        </section>
        <section className="slip divide-y divide-thread px-4 py-1">
          <Toggle label="Furigana" help="Small kana above kanji" on={settings.furigana !== 'never'} onChange={(on) => set({ furigana: on ? 'always' : 'never' })} />
          <Toggle label="Romaji" help="Roman letters under lines" on={settings.romaji} onChange={(romaji) => set({ romaji })} />
          <Toggle label="Quiet mode" help="Answer with tiles or typing, not your voice" on={settings.quietMode} onChange={(quietMode) => set({ quietMode })} />
          <Toggle label="Sounds" help="Taps and chimes. Voices always play" on={settings.sounds !== false} onChange={(sounds) => set({ sounds })} />
          <Choice label="Speaking speed" value={settings.speechRate} onChange={(speechRate) => set({ speechRate })} options={[[0.75, 'Slow'], [1, 'Natural'], [1.2, 'Fast']]} />
          <Choice label="Way of talking to practise" value={settings.focus ?? 'polite'} onChange={(focus) => set({ focus })} options={[['polite', 'Polite です'], ['casual', 'Casual']]} />
          <Choice label="Sentences a day" value={settings.dailyGoalSentences} onChange={(dailyGoalSentences) => set({ dailyGoalSentences })} options={[[5, '5'], [10, '10'], [20, '20']]} />
        </section>
        <ReminderSettings />
        {(canRecord() || takes.length > 0) && (
          <section className="slip p-4 pt-2">
            <Toggle
              label="Voice diary"
              help={settings.voiceDiary ? 'On. Turning it off keeps what you’ve recorded' : 'Hear week one beside today'}
              on={!!settings.voiceDiary}
              onChange={(voiceDiary) => set({ voiceDiary })}
            />
            <DiaryPromise />
            {takes.length > 0 && (
              <a href="#/diary" className="chip mt-3 w-fit">
                {takes.length} {takes.length === 1 ? 'recording' : 'recordings'}, {showSpace(spaceUsed(takes))}: hear or delete
              </a>
            )}
          </section>
        )}
        <section className="slip p-4">
          <h2 className="text-lg font-bold">On this phone</h2>
          <ul className="mt-2 space-y-2 text-sm">
            <Status ok={online}>{online ? 'Online' : 'Offline. Everything but speech checking still works'}</Status>
            <Status ok={saved}>{saved ? 'Saved for offline use' : 'Not saved for offline use yet. Open it once more while online'}</Status>
            <Status ok={voice}>
              {voice === undefined ? 'Checking the voice…' : voice ? 'Japanese voice ready' : 'No Japanese voice, so lines are shown to read. Add one in your phone’s text-to-speech settings'}
            </Status>
            <Status ok={input && input !== 'none'}>
              {input === undefined
                ? 'Checking the microphone…'
                : input === 'none'
                  ? 'Can’t check speech here. Record yourself, type or use tiles'
                  : input === 'online'
                    ? 'Speech checking, with a connection'
                    : 'Speech checking on this phone'}
            </Status>
          </ul>
          {!native && <p className="mt-3 text-sm text-ink-soft">On iPhone, use Share, then “Add to Home Screen”, so your progress isn’t cleared.</p>}
          <p className="mt-3 text-sm text-ink-soft">Learning since {showDate(localDate(progress.createdAt))}</p>
        </section>
      </main>
    </div>
  );
}
