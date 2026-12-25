export type KotoMood = 'idle' | 'happy' | 'cheer' | 'puzzled' | 'sleepy' | 'listening';

/**
 * Koto, who keeps you company: a kotodama (言霊), the spirit the old poems say lives in words said
 * aloud. A speech bubble with a headband, so they only come alive when you talk.
 */
export function Koto({ mood = 'idle', size = 96, className = '' }: { mood?: KotoMood; size?: number; className?: string }) {
  const ink = 'var(--face-ink)';
  const up = mood === 'cheer' || mood === 'happy';
  return (
    <svg viewBox="0 0 120 124" width={size} height={(size * 124) / 120} className={`koto ${className}`} data-mood={mood} aria-hidden="true">
      <ellipse cx="60" cy="119" rx="28" ry="4" fill={ink} opacity=".14" />
      <g className="koto-body">
        <g stroke="var(--koto-shade)" strokeWidth="11" strokeLinecap="round" fill="none">
          <path d={up ? 'M20 66Q6 58 8 44' : 'M20 70Q8 76 10 86'} />
          <path d={up ? 'M100 66q14-8 12-22' : mood === 'listening' ? 'M100 62q14-8 6-22' : 'M100 70q12 6 10 16'} />
        </g>
        <path d="M60 14c32 0 46 18 46 42S92 98 66 98q-4 0-7 0-7 14-22 16 8-8 6-19C23 91 14 76 14 56c0-24 14-42 46-42z" fill="var(--koto)" />
        <path d="M94 34q12 22 0 46-14 16-38 14 40-6 38-60z" fill="var(--koto-shade)" opacity=".7" />
        <path d="M30 34q8-10 20-12" stroke="#fff" strokeWidth="5" strokeLinecap="round" fill="none" />
        {/* The headband */}
        <path d="M17 45q43-16 86 0l1 10q-44-16-88 0z" fill="var(--ai)" />
        <path d="M30 47l4-4M46 43l4-4M64 42l4-4M82 45l4-4" stroke="var(--on-ai)" strokeWidth="3" strokeLinecap="round" opacity=".85" />
        <path d="M101 46l15-9M102 49l16 4" stroke="var(--ai)" strokeWidth="7" strokeLinecap="round" />
        <g fill="var(--blush)" opacity=".85">
          <ellipse cx="33" cy="75" rx="7" ry="4.5" />
          <ellipse cx="83" cy="75" rx="7" ry="4.5" />
        </g>
        {up ? (
          <path d="M38 67q6-9 12 0M66 67q6-9 12 0" stroke={ink} strokeWidth="4" fill="none" strokeLinecap="round" />
        ) : mood === 'sleepy' ? (
          <path d="M38 66q6 5 12 0M66 66q6 5 12 0" stroke={ink} strokeWidth="4" fill="none" strokeLinecap="round" />
        ) : (
          <g className="eyes">
            <ellipse cx="44" cy="66" rx="4.6" ry="6" fill={ink} />
            <ellipse cx="72" cy="66" rx="4.6" ry="6" fill={ink} />
            <circle cx="45.8" cy="63.6" r="1.7" fill="#fff" />
            <circle cx="73.8" cy="63.6" r="1.7" fill="#fff" />
          </g>
        )}
        {up ? (
          <path d="M49 74q9 3 18 0-1 12-9 12t-9-12z" fill={ink} />
        ) : mood === 'puzzled' ? (
          <path d="M51 79q4-4 7 0t7-1" stroke={ink} strokeWidth="3" fill="none" strokeLinecap="round" />
        ) : mood === 'sleepy' ? (
          <circle cx="58" cy="78" r="2.6" fill={ink} />
        ) : (
          <path d="M51 76q7 6 14 0" stroke={ink} strokeWidth="3.2" fill="none" strokeLinecap="round" />
        )}
      </g>
    </svg>
  );
}
