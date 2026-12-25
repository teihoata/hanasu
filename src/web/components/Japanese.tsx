import { rubyPieces } from '../../core/ruby.js';
import type { RubyText } from '../../core/types.js';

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
