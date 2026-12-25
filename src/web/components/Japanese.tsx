import { kanaToRomaji } from '../../core/romaji.js';
import { rubyPieces, rubyToReading } from '../../core/ruby.js';
import type { RubyText } from '../../core/types.js';
import { useGame } from '../game/state.js';

/**
 * Japanese text with its readings. Always show Japanese through this: `lang` is what makes phones
 * draw the Japanese shape of a kanji instead of the Chinese one, and screen readers switch voice.
 */
export function Japanese({ text, className }: { text: RubyText; className?: string }) {
  return (
    <span lang="ja" className={className}>
      {rubyPieces(text).map((piece, i) =>
        piece.reading ? (
          <ruby key={i}>
            {piece.base}
            <rt>{piece.reading}</rt>
          </ruby>
        ) : (
          piece.base
        ),
      )}
    </span>
  );
}

/** The romaji under a line, when the learner has asked for it. The scene's own is used if it has one. */
export function Romaji({ text, romaji }: { text: RubyText; romaji?: string }) {
  const { settings } = useGame();
  return settings.romaji ? <span className="block text-sm text-ink-soft italic">{romaji ?? kanaToRomaji(rubyToReading(text))}</span> : null;
}
