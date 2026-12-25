import type { ScenarioId } from '../../core/types.js';

export type Mood = 'idle' | 'talking' | 'listening' | 'happy' | 'puzzled';

/** Original characters: one face, dressed for each scene. */
const looks: Record<ScenarioId, { hair: string; clothes: string; style: number; glasses?: boolean }> = {
  konbini: { hair: 'var(--hair-1)', clothes: 'var(--cloth-green)', style: 0 },
  cafe: { hair: 'var(--hair-2)', clothes: 'var(--cloth-brown)', style: 1 },
  'train-station': { hair: 'var(--hair-1)', clothes: 'var(--cloth-blue)', style: 2 },
  directions: { hair: 'var(--hair-3)', clothes: 'var(--cloth-rose)', style: 1, glasses: true },
  restaurant: { hair: 'var(--hair-2)', clothes: 'var(--cloth-blue)', style: 0 },
  izakaya: { hair: 'var(--hair-1)', clothes: 'var(--cloth-brown)', style: 2 },
  shopping: { hair: 'var(--hair-3)', clothes: 'var(--cloth-rose)', style: 0 },
  'daily-chat': { hair: 'var(--hair-3)', clothes: 'var(--cloth-green)', style: 1, glasses: true },
  'making-friends': { hair: 'var(--hair-2)', clothes: 'var(--cloth-rose)', style: 2 },
  travel: { hair: 'var(--hair-3)', clothes: 'var(--cloth-green)', style: 1 },
  clinic: { hair: 'var(--hair-1)', clothes: 'var(--cloth-white)', style: 0, glasses: true },
  'phone-call': { hair: 'var(--hair-2)', clothes: 'var(--cloth-blue)', style: 1 },
};

export function Avatar({ id, mood = 'idle', size = 120 }: { id: ScenarioId; mood?: Mood; size?: number }) {
  const look = looks[id];
  const ink = 'var(--face-ink)';
  return (
    <svg viewBox="0 0 120 120" width={size} height={size} className="avatar" data-mood={mood} aria-hidden="true">
      {look.style === 1 && <path d="M22 62c0-52 76-52 76 0v30H22z" fill={look.hair} />}
      <path d="M18 120c2-26 20-34 42-34s40 8 42 34z" fill={look.clothes} />
      <path d="M48 88l12 16 12-16" fill="var(--cloth-white)" />
      <g className="head">
        <ellipse cx="60" cy="56" rx="32" ry="34" fill="var(--skin)" />
        <path
          d={
            look.style === 2
              ? 'M27 52C24 8 96 8 93 52c-8-4-12-14-14-20-12 12-32 16-52 20z'
              : 'M27 56C20 8 100 8 93 56c-6-10-8-18-10-22-14 8-38 10-48 2-4 6-6 12-8 20z'
          }
          fill={look.hair}
        />
        {look.style === 2 && <circle cx="60" cy="16" r="10" fill={look.hair} />}
        {mood === 'happy' ? (
          <path d="M42 60q5-7 10 0M68 60q5-7 10 0" stroke={ink} strokeWidth="3" fill="none" strokeLinecap="round" />
        ) : (
          <g className="eyes" fill={ink}>
            <ellipse cx="47" cy="59" rx="3.5" ry={mood === 'listening' ? 5 : 4} />
            <ellipse cx="73" cy="59" rx="3.5" ry={mood === 'listening' ? 5 : 4} />
          </g>
        )}
        {mood === 'puzzled' && <path d="M41 50l12-3M79 49l-12 1" stroke={ink} strokeWidth="2.5" strokeLinecap="round" />}
        {look.glasses && (
          <path d="M38 59a9 9 0 1 0 18 0a9 9 0 1 0-18 0M64 59a9 9 0 1 0 18 0a9 9 0 1 0-18 0M56 58h8" stroke={ink} strokeWidth="1.8" fill="none" />
        )}
        <g fill="var(--blush)">
          <ellipse cx="39" cy="70" rx="6" ry="3.5" />
          <ellipse cx="81" cy="70" rx="6" ry="3.5" />
        </g>
        {mood === 'talking' ? (
          <ellipse className="mouth-talk" cx="60" cy="75" rx="7" ry="6" fill={ink} />
        ) : mood === 'happy' ? (
          <path d="M49 72q11 14 22 0z" fill={ink} />
        ) : mood === 'puzzled' ? (
          <path d="M52 77q5-4 9 0t9-1" stroke={ink} strokeWidth="2.5" fill="none" strokeLinecap="round" />
        ) : (
          <path d="M52 74q8 7 16 0" stroke={ink} strokeWidth="2.8" fill="none" strokeLinecap="round" />
        )}
      </g>
    </svg>
  );
}

/** What stands behind the partner: a few shapes that say where you are. */
export function Backdrop({ id }: { id: ScenarioId }) {
  const scene: 'shelves' | 'lanterns' | 'platform' | 'street' | 'room' =
    id === 'konbini' || id === 'shopping'
      ? 'shelves'
      : id === 'izakaya' || id === 'restaurant' || id === 'travel'
        ? 'lanterns'
        : id === 'train-station'
          ? 'platform'
          : id === 'directions' || id === 'making-friends'
            ? 'street'
            : 'room';
  return (
    <svg viewBox="0 0 390 150" preserveAspectRatio="xMidYMax slice" className="absolute inset-0 h-full w-full" aria-hidden="true">
      <rect width="390" height="150" fill="var(--ai)" />
      {scene === 'shelves' &&
        [42, 86, 130].map((y) => (
          <g key={y}>
            {Array.from({ length: 13 }, (_, i) => (
              <rect key={i} x={i * 30 + 6} y={y - 18 - (i % 3) * 4} width="18" height={18 + (i % 3) * 4} rx="4" fill="var(--on-ai)" opacity={0.1 + (i % 4) * 0.05} />
            ))}
            <rect y={y} width="390" height="4" fill="var(--ai-deep)" />
          </g>
        ))}
      {scene === 'lanterns' &&
        [34, 100, 290, 356].map((x, i) => (
          <g key={x} className="lantern" style={{ transformOrigin: `${x}px 0` }}>
            <path d={`M${x} 0v${18 + (i % 2) * 14}`} stroke="var(--on-ai)" opacity=".4" />
            <ellipse cx={x} cy={44 + (i % 2) * 14} rx="22" ry="28" fill="var(--glow)" />
            <path d={`M${x - 20} ${36 + (i % 2) * 14}h40M${x - 20} ${52 + (i % 2) * 14}h40`} stroke="var(--ai-deep)" opacity=".35" />
          </g>
        ))}
      {scene === 'platform' && (
        <g fill="var(--on-ai)">
          <rect x="16" y="20" width="120" height="44" rx="6" opacity=".18" />
          <rect x="250" y="34" width="160" height="70" rx="18" opacity=".22" />
          {[266, 306, 346].map((x) => (
            <rect key={x} x={x} y="48" width="28" height="24" rx="5" opacity=".5" />
          ))}
          <rect y="118" width="390" height="7" fill="var(--glow)" />
        </g>
      )}
      {scene === 'street' && (
        <g fill="var(--on-ai)">
          {[0, 58, 116, 250, 308, 360].map((x, i) => (
            <rect key={x} x={x} y={40 + (i % 3) * 22} width="50" height="120" rx="3" opacity={0.1 + (i % 3) * 0.06} />
          ))}
          <circle cx="330" cy="30" r="14" fill="var(--glow)" />
        </g>
      )}
      {scene === 'room' && (
        <g stroke="var(--on-ai)" strokeWidth="3" fill="none" opacity=".2">
          <path d="M20 14h110v100H20zM75 14v100M20 64h110M260 14h110v100H260zM315 14v100M260 64h110" />
        </g>
      )}
      <rect y="136" width="390" height="14" fill="var(--ai-deep)" />
    </svg>
  );
}
