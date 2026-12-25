import { useId } from 'react';

/** The street the game is played on: Fuji, the moon, and shop windows as the lamps come on. */
export function Street() {
  const id = `s${useId().replace(/[^\w-]/g, '')}`;
  return (
    <svg viewBox="0 0 390 340" preserveAspectRatio="xMidYMax slice" className="scenery" aria-hidden="true">
      <defs>
        <linearGradient id={id} x2="0" y2="1">
          <stop stopColor="var(--art-night)" />
          <stop offset=".42" stopColor="var(--art-dusk)" />
          <stop offset=".68" stopColor="var(--art-rose)" />
          <stop offset="1" stopColor="var(--art-peach)" />
        </linearGradient>
      </defs>
      <rect width="390" height="340" fill={`url(#${id})`} />
      <circle cx="318" cy="140" r="50" fill="var(--art-glow)" opacity=".14" />
      <circle cx="318" cy="140" r="25" fill="var(--art-glow)" />
      <g fill="var(--art-cream)">
        {[
          [30, 116, 1.6],
          [84, 134, 1.2],
          [142, 108, 1.5],
          [214, 120, 1.2],
          [262, 104, 1.6],
          [366, 112, 1.3],
        ].map(([x, y, r]) => (
          <circle key={x} cx={x} cy={y} r={r} />
        ))}
      </g>
      <path d="M36 268q92-26 124-94h52q32 68 124 94z" fill="var(--art-plum)" />
      <path d="M160 174h52l15 27-13-6-10 12-13-13-12 14-11-13-22 9z" fill="var(--art-cream)" />
      {/* Bands of mist, as in a painted screen */}
      <g fill="var(--art-cream)" opacity=".5">
        <rect x="-20" y="206" width="112" height="11" rx="5.5" />
        <rect x="24" y="217" width="96" height="9" rx="4.5" />
        <rect x="262" y="192" width="150" height="11" rx="5.5" />
        <rect x="236" y="203" width="96" height="9" rx="4.5" />
      </g>
      {/* Shops on both sides */}
      <g fill="var(--art-night)">
        <path d="M-10 236h92v110h-92zM-22 240l16-24h76l24 24z" />
        <path d="M94 256h62v90H94zM84 260l14-18h56l12 18z" />
        <path d="M246 252h58v94h-58zM236 256l12-18h52l14 18z" />
        <path d="M310 230h90v116h-90zM296 234l24-26h90v26z" />
      </g>
      <g fill="var(--art-glow)">
        <rect x="6" y="252" width="26" height="24" rx="2" />
        <rect x="42" y="252" width="26" height="24" rx="2" />
        <rect x="104" y="268" width="17" height="16" rx="2" />
        <rect x="129" y="268" width="17" height="16" rx="2" />
        <rect x="255" y="266" width="17" height="16" rx="2" />
        <rect x="279" y="266" width="17" height="16" rx="2" />
        <rect x="324" y="248" width="26" height="24" rx="2" />
        <rect x="358" y="248" width="26" height="24" rx="2" />
      </g>
      <path d="M19 252v24M55 252v24M6 264h26M42 264h26M337 248v24M371 248v24M324 260h26M358 260h26" stroke="var(--art-night)" strokeWidth="2" />
      <path d="M0 284h84v14l-14-3-14 3-14-3-14 3-14-3-14 3zM308 280h90v14l-15-3-15 3-15-3-15 3-15-3-15 3z" fill="var(--art-kaki)" />
      {/* A string of lanterns across the road */}
      <path d="M0 178q100 56 195 42t195-52" stroke="var(--art-night)" strokeWidth="1.6" fill="none" />
      {[
        [40, 206],
        [98, 223],
        [292, 212],
        [350, 193],
      ].map(([x = 0, y = 0]) => (
        <g key={x} className="lantern" style={{ transformOrigin: `${x}px ${y - 12}px` }}>
          <circle cx={x} cy={y} r="22" fill="var(--art-glow)" opacity=".2" />
          <ellipse cx={x} cy={y} rx="9" ry="11" fill="var(--art-glow)" />
          <path d={`M${x - 8} ${y - 4}h16M${x - 8} ${y + 4}h16`} stroke="var(--art-kaki)" />
          <path d={`M${x - 4} ${y - 11}h8M${x - 4} ${y + 11}h8`} stroke="var(--art-night)" strokeWidth="3" />
        </g>
      ))}
      <path d="M0 340q195-60 390 0z" fill="var(--art-sand)" />
      <path d="M0 312h390v28H0z" fill="var(--art-sand)" />
    </svg>
  );
}
