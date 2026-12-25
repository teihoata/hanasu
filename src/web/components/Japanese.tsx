import { rubyPieces } from '../../core/ruby.js';
import type { RubyText } from '../../core/types.js';
import { rubyToRomaji } from '../game/romaji.js';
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

/** The romaji under a line, when the learner has asked for it. */
export function Romaji({ text }: { text: RubyText }) {
  const { settings } = useGame();
  return settings.romaji ? <span className="block text-sm text-ink-soft italic">{rubyToRomaji(text)}</span> : null;
}
