import { useEffect, useState, type ReactNode } from 'react';
import type { VoiceInputSupport } from '../../core/ports.js';
import type { Utterance } from '../../core/types.js';
import { Japanese, Romaji } from '../components/Japanese.js';
import { Replay, TopBar } from '../components/ui.js';
import { showDate } from '../game/progress.js';
import { useGame, useOnline } from '../game/state.js';
import { voiceInput, voiceOutput } from '../game/voice.js';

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
    <fieldset className="py-2">
      <legend className="mb-2 font-bold">{label}</legend>
      <div className="grid gap-2" style={{ gridTemplateColumns: `repeat(${options.length}, 1fr)` }}>
        {options.map(([option, name]) => (
          <button
            key={option}
            type="button"
            aria-pressed={value === option}
            className={`min-h-11 rounded-slip border-2 px-2 font-bold ${value === option ? 'border-ai bg-ai text-on-ai' : 'border-thread bg-slip'}`}
            onClick={() => onChange(option)}
          >
            {name}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

export function Settings() {
  const { progress, settings, set } = useGame();
  const online = useOnline();
  const [voice, setVoice] = useState<boolean>();
  const [input, setInput] = useState<VoiceInputSupport>();
  const [saved, setSaved] = useState(false);
  useEffect(() => {
    void voiceOutput.hasJapaneseVoice().then(setVoice);
    void voiceInput.support().then(setInput);
    // In the apps the files are on the phone; on the web the service worker holds them.
    void navigator.serviceWorker?.getRegistration().then((r) => setSaved(!!r?.active));
  }, []);

  return (
    <div>
      <TopBar title="Settings" />
      <main className="page-column space-y-4">
        <section className="rounded-slip border border-thread bg-slip p-4">
          <Japanese text={sample.jp} className="spoken-line block" />
          <Romaji text={sample.jp} romaji={sample.romaji} />
          <Replay line={sample} />
        </section>
        <section className="divide-y divide-thread">
          <Toggle label="Furigana" help="Small kana above kanji" on={settings.furigana !== 'never'} onChange={(on) => set({ furigana: on ? 'always' : 'never' })} />
          <Toggle label="Romaji" help="Roman letters under lines" on={settings.romaji} onChange={(romaji) => set({ romaji })} />
          <Toggle label="Quiet mode" help="Answer with tiles or typing, not your voice" on={settings.quietMode} onChange={(quietMode) => set({ quietMode })} />
          <Choice label="Speaking speed" value={settings.speechRate} onChange={(speechRate) => set({ speechRate })} options={[[0.75, 'Slow'], [1, 'Natural'], [1.2, 'Fast']]} />
          <Choice label="Way of talking to practise" value={settings.focus ?? 'polite'} onChange={(focus) => set({ focus })} options={[['polite', 'Polite です'], ['casual', 'Casual']]} />
          <Choice label="Sentences a day" value={settings.dailyGoalSentences} onChange={(dailyGoalSentences) => set({ dailyGoalSentences })} options={[[5, '5'], [10, '10'], [20, '20']]} />
        </section>
        <section>
          <h2 className="text-lg font-bold">On this phone</h2>
          <ul className="mt-2 space-y-1 text-sm">
            <li>{online ? '✓ Online' : '✗ Offline'}</li>
            <li>{saved ? '✓ Saved for offline use' : 'Offline copy not saved yet (the installed app has its own)'}</li>
            <li>{voice === undefined ? 'Checking the voice…' : voice ? '✓ Japanese voice ready' : '✗ No Japanese voice. Add one in your phone’s text-to-speech settings.'}</li>
            <li>{input === undefined ? 'Checking the microphone…' : input === 'none' ? '✗ Can’t check speech here: record, type or use tiles' : input === 'online' ? '✓ Speech checking (needs a connection)' : '✓ Speech checking on this phone'}</li>
            <li>Learning since {showDate(new Date(progress.createdAt).toLocaleDateString('sv'))}</li>
          </ul>
          <p className="mt-3 text-sm text-ink-soft">On iPhone, use Share, then “Add to Home Screen”, so your progress isn’t cleared.</p>
        </section>
      </main>
    </div>
  );
}
