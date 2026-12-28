import { useEffect, useState, type ReactNode } from 'react';
import { Capacitor } from '@capacitor/core';
import type { VoiceInputSupport } from '../../core/ports.js';
import { credits } from '../../content/cast.js';
import { sample } from '../../content/welcome.js';
import { Choice } from '../components/Choice.js';
import { Japanese, Romaji } from '../components/Japanese.js';
import { DiaryPromise } from '../components/Diary.js';
import { Icon } from '../components/Icon.js';
import { NameField } from '../components/NameField.js';
import { PaceSetting } from '../components/Pace.js';
import { ReminderSettings } from '../components/Reminder.js';
import { Replay } from '../components/ui.js';
import { showSpace, spaceUsed } from '../../core/diary.js';
import { pastBasics, toBasics } from '../../core/support.js';
import { useTakes } from '../game/diary.js';
import { canRecord } from '../game/record.js';
import { localDate, showDate } from '../game/progress.js';
import { useCanHear, useGame, useOnline } from '../game/state.js';
import { allBytes, keepAll, keptPacks } from '../game/recordings.js';
import { voiceInput } from '../game/voice.js';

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

function Status({ ok, children }: { ok?: boolean; children: ReactNode }) {
  return (
    <li className="flex gap-2">
      <Icon name={ok ? 'check' : 'bulb'} className={`mt-0.5 ${ok ? 'text-matcha-ink' : 'text-ink-soft'}`} size={18} />
      <span>{children}</span>
    </li>
  );
}

/** Each place saves its voices when she first goes there. This fetches the rest at once, before a flight. */
function Offline() {
  const [have, setHave] = useState<{ kept: number; all: number }>();
  const [state, setState] = useState<'idle' | 'busy' | 'failed'>('idle');
  useEffect(() => void keptPacks().then(setHave).catch(() => {}), []);
  if (!have) return null;
  const save = async () => {
    setState('busy');
    const saved = await keepAll(() => setHave((now) => now && { ...now, kept: Math.min(now.all, now.kept + 1) }));
    setHave(await keptPacks());
    setState(saved ? 'idle' : 'failed');
  };
  return (
    <div className="mt-3">
      <p className="text-sm" role="status">
        {have.kept >= have.all ? 'All the voices are on this phone' : `Voices saved for ${have.kept} of ${have.all} places. The rest are saved as you go there`}
        {state === 'failed' && '. That stopped partway: check the connection and the space on your phone'}
      </p>
      {have.kept < have.all && (
        <button type="button" className="chip mt-2" disabled={state === 'busy'} onClick={() => void save()}>
          <Icon name="save" size={18} /> {state === 'busy' ? 'Saving…' : `Save them all (${Math.round(allBytes / 1e6)} MB)`}
        </button>
      )}
    </div>
  );
}

export function Settings() {
  const { progress, settings, set, update } = useGame();
  const online = useOnline();
  const takes = useTakes() ?? [];
  const voice = useCanHear(sample);
  const [input, setInput] = useState<VoiceInputSupport>();
  const native = Capacitor.isNativePlatform();
  const [saved, setSaved] = useState(native);
  useEffect(() => {
    void voiceInput.support().then(setInput);
  }, [online]);
  useEffect(() => {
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
        <section className="slip px-4 py-1">
          <Choice
            label="Help with what to say"
            value={settings.support ?? 'none'}
            // Turning the help up brings the romaji with it; it can be switched off again below.
            onChange={(support) => set(support === 'full' && settings.support !== 'full' ? { support, romaji: true } : { support })}
            options={[['full', 'Show me'], ['some', 'A little'], ['none', 'None']]}
          />
          <p className="pb-3 text-sm text-ink-soft">
            {settings.support === 'full'
              ? 'The answer first, fading as each phrase sticks.'
              : settings.support === 'some'
                ? 'You get what it means in English, and find the Japanese.'
                : 'Just the moment. “Show me what to say” is still one tap away.'}{' '}
            A new phrase is always shown first.
          </p>
          <PaceSetting />
          <div className="border-t border-thread">
            <Toggle
              label="I am still learning the basics"
              help="First steps comes first, with everything shown. Nothing is lost"
              on={progress.placement?.level === 0}
              onChange={(on) => update((p) => (on ? toBasics(p, Date.now()) : pastBasics(p, Date.now())))}
            />
          </div>
        </section>
        <section className="slip divide-y divide-thread px-4 py-1">
          <Toggle label="Furigana" help="Small kana above kanji" on={settings.furigana !== 'never'} onChange={(on) => set({ furigana: on ? 'always' : 'never' })} />
          <Toggle label="Romaji" help="Roman letters under lines" on={settings.romaji} onChange={(romaji) => set({ romaji })} />
          <Toggle label="Quiet mode" help="Answer with tiles or typing, not your voice" on={settings.quietMode} onChange={(quietMode) => set({ quietMode })} />
          <Toggle label="Sounds" help="Taps and chimes. Voices always play" on={settings.sounds !== false} onChange={(sounds) => set({ sounds })} />
          <Toggle label="Background sound" help="A busy izakaya, a station, a street. Quiet while you speak" on={settings.background === true} onChange={(background) => set({ background })} />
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
            <Status ok={online}>{online ? 'Online' : input === 'on-device' ? 'Offline. Everything still works' : 'Offline. Everything but speech checking still works'}</Status>
            <Status ok={saved}>{saved ? 'Saved for offline use' : 'Not saved for offline use yet. Open it once more while online'}</Status>
            <Status ok={voice}>
              {voice === undefined ? 'Checking the voice…' : voice ? 'Japanese voices ready' : 'The voices couldn’t be fetched, so lines are shown to read. Try again with a connection'}
            </Status>
            <Status ok={input && input !== 'none'}>
              {input === undefined
                ? 'Checking the microphone…'
                : input === 'none'
                  ? 'Can’t check speech here. Record yourself, type or use tiles'
                  : input === 'online'
                    ? native
                      ? 'Speech checking through your phone’s speech service'
                      : 'Speech checking, with a connection'
                    : 'Speech checking on this phone'}
            </Status>
          </ul>
          {!native && <Offline />}
          {!native && <p className="mt-3 text-sm text-ink-soft">On iPhone, use Share, then “Add to Home Screen”, so your progress isn’t cleared.</p>}
          <p className="mt-3 text-sm text-ink-soft">Learning since {showDate(localDate(progress.createdAt))}</p>
          <p className="text-xs text-ink-soft">
            Version of {showDate(localDate(Date.parse(__BUILD__)))}, {new Date(__BUILD__).toLocaleTimeString('en-NZ', { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })}
          </p>
        </section>
        <section className="slip p-4">
          <h2 className="text-lg font-bold">Privacy</h2>
          <p className="mt-1 text-sm">No accounts and no ads. What stays on your phone, and what can leave it, is set out in plain English.</p>
          <a className="flex min-h-11 items-center font-bold text-ai-ink underline" href="/privacy.html">
            Privacy policy
          </a>
        </section>
        {Capacitor.getPlatform() === 'android' && (
          <section className="slip p-4">
            <h2 className="text-lg font-bold">Speech checking</h2>
            <p className="mt-1 text-sm">Where the phone’s own can’t, Hanasu uses ReazonSpeech, run by sherpa-onnx on your phone.</p>
            <a className="flex min-h-11 items-center font-bold text-ai-ink underline" href="/speech-licences.txt">
              Licences
            </a>
          </section>
        )}
        <section className="slip p-4">
          <h2 className="text-lg font-bold">Voices</h2>
          <p className="mt-1 text-sm">
            The people here are computer voices, made with{' '}
            <a className="font-bold text-ai-ink underline" href="https://voicevox.hiroshiba.jp/" target="_blank" rel="noreferrer">
              VOICEVOX
            </a>
            . They sound natural, but nobody recorded these lines, so the melody of a word is now and then off.
          </p>
          <details className="mt-1">
            <summary className="min-h-11 content-center font-bold text-ai-ink">Credits</summary>
            <ul className="space-y-1 text-sm" lang="ja">
              {credits.map((credit) => (
                <li key={credit}>{credit}</li>
              ))}
            </ul>
          </details>
        </section>
      </main>
    </div>
  );
}
