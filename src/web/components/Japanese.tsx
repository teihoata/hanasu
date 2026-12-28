import { Fragment, useEffect, useId, useMemo, useRef, useState } from 'react';
import { wordsWith } from '../../content/words.js';
import { kanaToRomaji } from '../../core/romaji.js';
import { rubyPieces, rubyToPlain, rubyToReading } from '../../core/ruby.js';
import type { RubyText } from '../../core/types.js';
import { romajiOf } from '../../core/words.js';
import { useGame } from '../game/state.js';

const ruby = (text: RubyText) =>
  rubyPieces(text).map((piece, i) =>
    piece.reading ? (
      <ruby key={i}>
        {piece.base}
        <rt>{piece.reading}</rt>
      </ruby>
    ) : (
      piece.base
    ),
  );

/**
 * Japanese text with its readings. Always show Japanese through this: `lang` is what makes phones
 * draw the Japanese shape of a kanji instead of the Chinese one, and screen readers switch voice.
 * With `words`, each word can be tapped to see what it does.
 */
export function Japanese({ text, className, words }: { text: RubyText; className?: string; words?: boolean }) {
  if (words) return <Tappable key={text} text={text} className={className} />;
  return (
    <span lang="ja" className={className}>
      {ruby(text)}
    </span>
  );
}

/** One word at a time opens a slip under the line, so nothing lies over Play or the microphone. */
function Tappable({ text, className }: { text: RubyText; className?: string }) {
  const { settings } = useGame();
  const [open, setOpen] = useState<number | null>(null);
  const root = useRef<HTMLSpanElement>(null);
  const tapped = useRef<HTMLButtonElement | null>(null);
  const id = useId();
  const segments = useMemo(() => wordsWith(settings.name)(text), [text, settings.name]);
  const close = () => {
    setOpen(null);
    tapped.current?.focus();
  };

  useEffect(() => {
    if (open === null) return;
    // On the click, not the press: the slip must not move a button before it is clicked.
    const away = (event: MouseEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(null);
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      setOpen(null);
      tapped.current?.focus();
    };
    document.addEventListener('click', away, true);
    document.addEventListener('keydown', escape);
    return () => {
      document.removeEventListener('click', away, true);
      document.removeEventListener('keydown', escape);
    };
  }, [open]);

  // A word keeps the punctuation after it, so a 。 never starts a line.
  const groups: number[][] = [];
  segments.forEach((segment, i) => {
    const last = groups.at(-1);
    if (!segment.word && last && /^[、。？！…」]/u.test(segment.text)) last.push(i);
    else groups.push([i]);
  });
  const word = open === null ? undefined : segments[open]?.word;
  const plain = word && rubyToPlain(word.jp);
  const reading = word && rubyToReading(word.jp);

  return (
    <span ref={root} className="block">
      <span lang="ja" className={className}>
        {groups.map((group) => (
          <span key={group[0]} className="whitespace-nowrap">
            {group.map((i) => {
              const segment = segments[i];
              if (!segment?.word) return <Fragment key={i}>{ruby(segment?.text ?? '')}</Fragment>;
              return (
                <button
                  key={i}
                  type="button"
                  className="word"
                  aria-label={rubyToPlain(segment.text)}
                  aria-expanded={open === i}
                  aria-controls={id}
                  onClick={(event) => {
                    tapped.current = event.currentTarget;
                    setOpen(open === i ? null : i);
                  }}
                >
                  {ruby(segment.text)}
                </button>
              );
            })}
          </span>
        ))}
      </span>
      <span id={id} className="block" aria-live="polite">
        {word && (
          <span className="word-slip pop">
            <span className="min-w-0 flex-1">
              <span className="block">
                <span lang="ja" className="text-lg font-bold">
                  {plain}
                </span>{' '}
                {reading !== plain && (
                  <span lang="ja" className="ml-2">
                    {reading}
                  </span>
                )}{' '}
                <span className="ml-2 text-ink-soft italic">{romajiOf(word)}</span>
              </span>
              <span className="block font-bold">{word.meaning}</span>
            </span>
            <button type="button" className="grid size-11 shrink-0 place-items-center text-2xl text-ink-soft" aria-label="Close" onClick={close}>
              <span aria-hidden="true">×</span>
            </button>
          </span>
        )}
      </span>
    </span>
  );
}

/** The romaji under a line, when the learner has asked for it. The scene's own is used if it has one. */
export function Romaji({ text, romaji }: { text: RubyText; romaji?: string }) {
  const { settings } = useGame();
  return settings.romaji ? <span className="block text-sm text-ink-soft italic">{romaji ?? kanaToRomaji(rubyToReading(text))}</span> : null;
}
