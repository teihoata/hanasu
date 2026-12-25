import { useState } from 'react';
import { useGame } from '../game/state.js';

const KANA = /^[\u3041-\u3096\u30a1-\u30faー・]+$/;

/** What people in the scenes call her. In kana, so that the voices can say it. */
export function NameField() {
  const { settings, set } = useGame();
  const [text, setText] = useState(settings.name ?? '');
  const trimmed = text.trim();
  const wrong = trimmed !== '' && !KANA.test(trimmed);
  return (
    <label className="block text-left">
      <span className="block font-bold">Your name in kana</span>
      <span className="block text-sm text-ink-soft">Optional. People in the scenes will use it, and it stays on this phone.</span>
      <input
        lang="ja"
        className="mt-2 min-h-12 w-full rounded-slip border-2 border-thread bg-paper px-4 text-lg"
        placeholder="アレックス"
        autoComplete="off"
        autoCorrect="off"
        maxLength={16}
        value={text}
        onChange={(event) => {
          setText(event.target.value);
          const name = event.target.value.trim();
          if (name === '' || KANA.test(name)) set({ name: name || undefined });
        }}
      />
      {wrong && (
        <span role="status" className="mt-1 block text-sm">
          Kana only, please, like アレックス.
        </span>
      )}
    </label>
  );
}
