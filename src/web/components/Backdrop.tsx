import { useId, type ReactNode } from 'react';
import type { ScenarioId } from '../../core/types.js';

/**
 * Twelve places, drawn for Hanasu. The partner stands in the middle, so what tells you where you
 * are sits to the sides. Everything matters between y 60 and y 260; above that is only depth.
 */
const c = {
  night: 'var(--art-night)',
  dusk: 'var(--art-dusk)',
  plum: 'var(--art-plum)',
  rose: 'var(--art-rose)',
  peach: 'var(--art-peach)',
  glow: 'var(--art-glow)',
  cream: 'var(--art-cream)',
  sand: 'var(--art-sand)',
  wood: 'var(--art-wood)',
  bark: 'var(--art-bark)',
  kaki: 'var(--art-kaki)',
  leaf: 'var(--art-leaf)',
  moss: 'var(--art-moss)',
  mist: 'var(--art-mist)',
  sky: 'var(--art-sky)',
  steel: 'var(--art-steel)',
};

const range = (n: number) => Array.from({ length: n }, (_, i) => i);

function Lantern({ x, y, r = 20, sign }: { x: number; y: number; r?: number; sign?: string }) {
  return (
    <g className="lantern" style={{ transformOrigin: `${x}px 0px` }}>
      <path d={`M${x} 0V${y - r * 1.3}`} stroke={c.bark} strokeWidth="2" />
      <circle cx={x} cy={y} r={r * 2.4} fill={c.glow} opacity=".14" />
      <ellipse cx={x} cy={y} rx={r} ry={r * 1.25} fill={c.glow} />
      <ellipse cx={x - r * 0.3} cy={y - r * 0.2} rx={r * 0.35} ry={r * 0.8} fill={c.cream} opacity=".45" />
      <path
        d={[-0.65, -0.22, 0.22, 0.65].map((k) => `M${x - r * Math.sqrt(1 - k * k)} ${y + k * r * 1.25}h${2 * r * Math.sqrt(1 - k * k)}`).join('')}
        stroke={c.kaki}
        strokeWidth="1"
        opacity=".6"
      />
      <path d={`M${x - r * 0.5} ${y - r * 1.25}h${r}M${x - r * 0.5} ${y + r * 1.25}h${r}`} stroke={c.bark} strokeWidth="4" strokeLinecap="round" />
      {sign && (
        <text x={x} y={y + r * 0.36} textAnchor="middle" fontSize={r} fontWeight="700" fill={c.bark}>
          {sign}
        </text>
      )}
    </g>
  );
}

const Steam = ({ x, y }: { x: number; y: number }) => (
  <g className="steam" stroke={c.cream} strokeWidth="4" fill="none" strokeLinecap="round" opacity=".7">
    <path d={`M${x} ${y}q-7-9 0-18t0-18`} />
    <path d={`M${x + 14} ${y}q-7-9 0-18t0-18`} />
  </g>
);

const Counter = ({ top = c.wood, front = c.bark, y = 226 }: { top?: string; front?: string; y?: number }) => (
  <>
    <rect y={y} width="390" height="40" fill={front} />
    <rect y={y} width="390" height="9" fill={top} />
  </>
);

/** A skyline of flats with some windows lit. */
const Skyline = ({ y, fill, lit = c.glow }: { y: number; fill: string; lit?: string }) => (
  <g>
    {[
      [0, 52, 44],
      [40, 88, 36],
      [74, 40, 46],
      [118, 70, 38],
      [154, 34, 52],
      [204, 62, 40],
      [242, 96, 34],
      [274, 48, 50],
      [322, 78, 36],
      [356, 56, 40],
    ].map(([x = 0, h = 0, w = 0], i) => (
      <g key={x}>
        <rect x={x} y={y - h} width={w} height={h + 60} fill={fill} />
        {range(6).map((n) =>
          (n * 7 + i * 3) % 4 === 0 ? <rect key={n} x={x + 7 + (n % 2) * 14} y={y - h + 9 + Math.floor(n / 2) * 15} width="7" height="8" rx="1" fill={lit} opacity=".85" /> : null,
        )}
      </g>
    ))}
  </g>
);

const places: Record<ScenarioId, (id: string) => ReactNode> = {
  konbini: () => (
    <>
      <rect width="390" height="260" fill={c.mist} />
      <path d="M0 34h390" stroke={c.cream} strokeWidth="10" />
      <rect y="46" width="390" height="8" fill={c.leaf} />
      <rect y="54" width="390" height="8" fill={c.cream} />
      <rect y="62" width="390" height="8" fill={c.sky} />
      {/* The drinks fridge */}
      <rect x="-6" y="80" width="130" height="150" rx="6" fill={c.steel} />
      {[0, 1].map((d) => (
        <g key={d}>
          <rect x={2 + d * 60} y="88" width="54" height="134" rx="3" fill={c.cream} />
          {[0, 1, 2].map((r) => (
            <g key={r}>
              {range(4).map((i) => (
                <g key={i} fill={[c.leaf, c.kaki, c.sky, c.rose, c.glow][(i + r * 2 + d) % 5]}>
                  <rect x={6 + d * 60 + i * 12} y={101 + r * 43} width="9" height="23" rx="3" />
                  <rect x={8.5 + d * 60 + i * 12} y={96 + r * 43} width="4" height="6" />
                </g>
              ))}
              <rect x={2 + d * 60} y={124 + r * 43} width="54" height="4" fill={c.steel} />
            </g>
          ))}
          <path d={`M${8 + d * 60} 214l30-120`} stroke="#fff" strokeWidth="7" opacity=".28" />
        </g>
      ))}
      {/* Rice balls and boxed lunches */}
      <rect x="262" y="80" width="140" height="90" rx="6" fill={c.sand} />
      {[0, 1].map((r) => (
        <g key={r}>
          {range(4).map((i) =>
            r === 0 ? (
              <g key={i}>
                <path d={`M${272 + i * 30} 118l10-18q3-5 6 0l10 18q2 5-4 5h-18q-6 0-4-5z`} fill={c.cream} />
                <rect x={280 + i * 30} y="111" width="10" height="12" fill={c.night} />
              </g>
            ) : (
              <g key={i}>
                <rect x={270 + i * 30} y="142" width="26" height="20" rx="3" fill={c.bark} />
                <rect x={272 + i * 30} y="144" width="11" height="16" rx="2" fill={c.cream} />
                <circle cx={277.5 + i * 30} cy="152" r="2.5" fill={c.kaki} />
                <rect x={285 + i * 30} y="144" width="9" height="7" rx="1.5" fill={c.leaf} />
                <rect x={285 + i * 30} y="153" width="9" height="7" rx="1.5" fill={c.glow} />
              </g>
            ),
          )}
          <rect x="262" y={123 + r * 40} width="140" height="5" fill={c.wood} />
        </g>
      ))}
      <Counter top={c.cream} front={c.leaf} />
      {/* The hot case by the till */}
      <rect x="284" y="176" width="90" height="52" rx="6" fill={c.steel} />
      <rect x="290" y="182" width="78" height="38" rx="3" fill={c.glow} />
      <g fill={c.kaki}>
        <circle cx="304" cy="210" r="9" />
        <circle cx="324" cy="212" r="8" />
        <rect x="336" y="204" width="26" height="15" rx="7" />
      </g>
      <path d="M296 218l16-36" stroke="#fff" strokeWidth="6" opacity=".4" />
    </>
  ),

  cafe: (id) => (
    <>
      <linearGradient id={id} x2="0" y2="1">
        <stop stopColor={c.bark} />
        <stop offset="1" stopColor={c.wood} />
      </linearGradient>
      <rect width="390" height="260" fill={`url(#${id})`} />
      <path d={range(10).map((i) => `M${i * 42 + 12} 0v230`).join('')} stroke={c.bark} strokeWidth="2" opacity=".35" />
      {[54, 340].map((x) => (
        <g key={x} className="lantern" style={{ transformOrigin: `${x}px 0px` }}>
          <path d={`M${x} 0v56`} stroke={c.night} strokeWidth="2" />
          <path d={`M${x - 60} 170l36-94h48l36 94z`} fill={c.glow} opacity=".12" />
          <path d={`M${x - 22} 78q0-24 22-24t22 24z`} fill={c.moss} />
          <circle cx={x} cy="79" r="7" fill={c.glow} />
        </g>
      ))}
      {/* Cups and beans on the shelf */}
      <rect x="6" y="146" width="112" height="6" rx="2" fill={c.sand} />
      {[c.cream, c.rose, c.cream].map((fill, i) => (
        <g key={i}>
          <path d={`M${14 + i * 24} 130h18v9a7 7 0 0 1-7 7h-4a7 7 0 0 1-7-7z`} fill={fill} />
          <path d={`M${32 + i * 24} 133q6 3 0 8`} stroke={fill} strokeWidth="2.5" fill="none" />
        </g>
      ))}
      <rect x="90" y="118" width="22" height="28" rx="5" fill={c.mist} opacity=".8" />
      <rect x="92" y="128" width="18" height="16" rx="3" fill={c.bark} />
      {/* The board */}
      <rect x="276" y="96" width="98" height="72" rx="5" fill={c.sand} />
      <rect x="281" y="101" width="88" height="62" rx="2" fill={c.night} />
      <text x="325" y="118" textAnchor="middle" fontSize="12" fontWeight="700" fill={c.cream}>
        コーヒー
      </text>
      <path d="M290 130h34M290 140h42M290 150h28M346 130h14M346 140h14M346 150h14" stroke={c.peach} strokeWidth="2.5" strokeLinecap="round" />
      <Counter top={c.sand} front={c.moss} />
      {/* The espresso machine */}
      <rect x="14" y="168" width="94" height="18" rx="6" fill={c.steel} />
      <rect x="20" y="184" width="82" height="32" fill={c.cream} />
      <rect x="14" y="214" width="94" height="12" rx="4" fill={c.steel} />
      <path d="M40 186v9h-8M82 186v9h8" stroke={c.bark} strokeWidth="6" fill="none" strokeLinecap="round" />
      <path d="M32 204h16v5a5 5 0 0 1-5 5h-6a5 5 0 0 1-5-5zM74 204h16v5a5 5 0 0 1-5 5h-6a5 5 0 0 1-5-5z" fill={c.kaki} />
      <Steam x={36} y={164} />
      {/* A cake under glass */}
      <path d="M296 222a34 34 0 0 1 68 0z" fill={c.mist} opacity=".45" />
      <path d="M312 222v-15l36-6v21z" fill={c.cream} />
      <path d="M312 214h36" stroke={c.rose} strokeWidth="4" />
      <circle cx="342" cy="198" r="4" fill={c.kaki} />
      <rect x="288" y="221" width="84" height="5" rx="2" fill={c.steel} />
    </>
  ),

  'train-station': (id) => (
    <>
      <linearGradient id={id} x2="0" y2="1">
        <stop stopColor={c.dusk} />
        <stop offset=".6" stopColor={c.rose} />
        <stop offset="1" stopColor={c.peach} />
      </linearGradient>
      <rect width="390" height="260" fill={`url(#${id})`} />
      <Skyline y={160} fill={c.plum} />
      {/* The train */}
      <rect x="-20" y="112" width="430" height="100" rx="16" fill={c.cream} />
      <rect x="-20" y="172" width="430" height="10" fill={c.leaf} />
      <rect x="-20" y="184" width="430" height="4" fill={c.kaki} />
      {[8, 60, 132, 214, 286, 338].map((x, i) =>
        i % 3 === 2 ? (
          <g key={x}>
            <rect x={x - 6} y="122" width="60" height="84" rx="5" fill={c.steel} />
            <rect x={x} y="128" width="22" height="42" rx="4" fill={c.glow} />
            <rect x={x + 26} y="128" width="22" height="42" rx="4" fill={c.glow} />
          </g>
        ) : (
          <rect key={x} x={x} y="128" width="42" height="34" rx="6" fill={c.glow} />
        ),
      )}
      {/* The roof, the sign and the clock */}
      <path d="M0 0h390v26l-390 14z" fill={c.night} />
      <path d="M30 38v28M128 34v32M340 30v24" stroke={c.night} strokeWidth="4" />
      <rect x="14" y="64" width="130" height="40" rx="5" fill={c.cream} />
      <rect x="14" y="88" width="130" height="7" fill={c.leaf} />
      <text x="79" y="83" textAnchor="middle" fontSize="15" fontWeight="700" fill={c.night}>
        はなす
      </text>
      <circle cx="340" cy="74" r="22" fill={c.night} />
      <circle cx="340" cy="74" r="17" fill={c.cream} />
      <path d="M340 62v12l9 5" stroke={c.night} strokeWidth="3" fill="none" strokeLinecap="round" />
      <rect y="212" width="390" height="50" fill={c.steel} />
      <rect y="218" width="390" height="10" fill={c.glow} />
      <path d={range(33).map((i) => `M${i * 12 + 4} 223h.1`).join('')} stroke={c.kaki} strokeWidth="4" strokeLinecap="round" />
    </>
  ),

  directions: (id) => (
    <>
      <linearGradient id={id} x2="0" y2="1">
        <stop stopColor={c.sky} />
        <stop offset="1" stopColor={c.cream} />
      </linearGradient>
      <rect width="390" height="260" fill={`url(#${id})`} />
      <g fill="#fff" opacity=".8">
        <rect x="52" y="54" width="64" height="12" rx="6" />
        <rect x="74" y="45" width="40" height="12" rx="6" />
        <rect x="276" y="36" width="70" height="12" rx="6" />
      </g>
      <path d="M120 210q40-70 80-70t80 70z" fill={c.moss} opacity=".6" />
      {/* Houses with tiled roofs */}
      <rect x="-10" y="126" width="98" height="110" fill={c.cream} />
      <path d="M-20 130l22-30h74l24 30z" fill={c.dusk} />
      <path d={range(6).map((i) => `M${4 + i * 14} 102l${-6 + i * 3} 26`).join('')} stroke={c.night} strokeWidth="2" opacity=".5" />
      <rect x="6" y="146" width="30" height="28" rx="2" fill={c.glow} />
      <path d="M21 146v28M6 160h30" stroke={c.bark} strokeWidth="2.5" />
      <rect x="50" y="160" width="28" height="72" fill={c.wood} />
      <path d="M50 160h28v18h-28z" fill={c.dusk} />
      <rect x="306" y="110" width="100" height="126" fill={c.sand} />
      <path d="M294 114l20-26h90v26z" fill={c.moss} />
      <rect x="318" y="180" width="62" height="54" fill={c.mist} />
      <path d="M312 170h74l6 16h-86z" fill={c.kaki} />
      <path d="M326 170l-2 16M342 170v16M358 170l2 16M374 170l4 16" stroke={c.cream} strokeWidth="5" />
      <rect x="320" y="128" width="24" height="26" rx="2" fill={c.glow} />
      <rect x="354" y="128" width="24" height="26" rx="2" fill={c.glow} />
      {/* The pole and its wires */}
      <path d="M284 232V52M266 64h36M270 76h28" stroke={c.bark} strokeWidth="5" />
      <path d="M0 48q140 40 268 16M302 64q50 6 90-14M0 66q140 34 272 10" stroke={c.night} strokeWidth="1.5" fill="none" />
      <rect y="226" width="390" height="40" fill={c.steel} />
      <path d={range(7).map((i) => `M${20 + i * 58} 260l8-28h26l-4 28z`).join('')} fill={c.cream} />
      {/* The signpost */}
      <path d="M112 236v-82" stroke={c.steel} strokeWidth="5" strokeLinecap="round" />
      <path d="M94 150h44l10 9-10 9h-44z" fill={c.leaf} />
      <path d="M130 172H92l-9 8 9 8h38z" fill={c.dusk} />
      <text x="117" y="163.5" textAnchor="middle" fontSize="11" fontWeight="700" fill={c.cream}>
        駅
      </text>
      <path d="M97 180h22" stroke={c.cream} strokeWidth="3" strokeLinecap="round" />
    </>
  ),

  restaurant: () => (
    <>
      <rect width="390" height="260" fill={c.kaki} />
      <rect y="150" width="390" height="80" fill={c.bark} />
      <path d={range(14).map((i) => `M${i * 30} 150v80`).join('')} stroke={c.wood} strokeWidth="2" opacity=".5" />
      {/* The curtain over the kitchen */}
      <rect y="40" width="390" height="7" rx="3" fill={c.wood} />
      {['ラ', 'ー', 'メ', 'ン'].map((k, i) => (
        <g key={i}>
          <path d={`M${i * 98 + 1} 47h95v44q-24 7-48 2t-47 2z`} fill={c.night} />
          <text x={i * 98 + 48} y="80" textAnchor="middle" fontSize="28" fontWeight="700" fill={c.cream}>
            {k}
          </text>
        </g>
      ))}
      {/* The menu, a dish a strip */}
      {[
        [8, 'しお'],
        [36, 'みそ'],
        [64, 'つけ'],
        [92, '餃子'],
        [282, '醤油'],
        [310, '替玉'],
        [338, '半熟'],
        [366, '大盛'],
      ].map(([x, name], i) => (
        <g key={i} transform={`rotate(${(i % 3) - 1} ${Number(x) + 11} 104)`}>
          <rect x={Number(x)} y="102" width="22" height="58" rx="1.5" fill={c.cream} />
          {[...String(name)].map((k, n) => (
            <text key={n} x={Number(x) + 11} y={121 + n * 16} textAnchor="middle" fontSize="13" fontWeight="700" fill={c.bark}>
              {k}
            </text>
          ))}
        </g>
      ))}
      <Counter top={c.sand} front={c.wood} />
      {/* The bowl */}
      <Steam x={322} y={178} />
      <ellipse cx="330" cy="194" rx="42" ry="10" fill={c.cream} />
      <ellipse cx="330" cy="194" rx="36" ry="7" fill={c.glow} />
      <ellipse cx="318" cy="192" rx="9" ry="5" fill="#fff" />
      <circle cx="319" cy="192" r="3" fill={c.kaki} />
      <path d="M334 188l20-14v18z" fill={c.night} />
      <path d="M288 195q4 32 28 32h28q24 0 28-32-42 14-84 0z" fill={c.night} />
      <path d="M296 208q34 12 68 0" stroke={c.cream} strokeWidth="2.5" fill="none" />
      {[0, 1, 2, 3].map((i) => (
        <path key={i} d={`M24 ${222 - i * 10}h62l-6 9H30z`} fill={i % 2 ? c.cream : c.night} />
      ))}
    </>
  ),

  izakaya: (id) => (
    <>
      <linearGradient id={id} x2="0" y2="1">
        <stop stopColor={c.night} />
        <stop offset="1" stopColor={c.plum} />
      </linearGradient>
      <rect width="390" height="260" fill={`url(#${id})`} />
      <path d="M0 40h390M0 48h390" stroke={c.bark} strokeWidth="5" />
      {/* Bottles, each with somebody's name on it */}
      {[0, 268].map((x) => (
        <g key={x}>
          <rect x={x} y="160" width="122" height="7" fill={c.wood} />
          {range(6).map((i) => (
            <g key={i}>
              <path d={`M${x + 8 + i * 19} 160v-34q0-5 4-7v-12h7v12q4 2 4 7v34z`} fill={[c.moss, c.bark, c.sky, c.moss, c.wood, c.leaf][i]} />
              <rect x={x + 8 + i * 19} y="133" width="15" height="17" fill={c.cream} />
            </g>
          ))}
        </g>
      ))}
      <rect x="0" y="176" width="390" height="54" fill={c.bark} opacity=".6" />
      <Lantern x={42} y={78} r={23} sign="酒" />
      <Lantern x={112} y={62} r={15} />
      <Lantern x={284} y={62} r={15} />
      <Lantern x={350} y={80} r={23} sign="肴" />
      <Counter top={c.wood} front={c.bark} />
      {/* A round for the table */}
      {[22, 62].map((x) => (
        <g key={x}>
          <path d={`M${x + 28} 196q14 0 14 10t-14 10`} stroke={c.mist} strokeWidth="5" fill="none" />
          <rect x={x} y="184" width="30" height="44" rx="4" fill={c.glow} />
          <path d={`M${x + 8} 196v24M${x + 16} 196v24M${x + 24} 196v24`} stroke={c.kaki} strokeWidth="2" opacity=".5" />
          <path d={`M${x - 3} 190a8 8 0 0 1 10-9 9 9 0 0 1 16 0 8 8 0 0 1 10 9z`} fill={c.cream} />
        </g>
      ))}
      <ellipse cx="326" cy="224" rx="44" ry="7" fill={c.cream} />
      {[0, 1, 2].map((i) => (
        <g key={i} transform={`rotate(-14 ${302 + i * 22} 210)`}>
          <path d={`M${302 + i * 22} 180v44`} stroke={c.sand} strokeWidth="2.5" />
          <circle cx={302 + i * 22} cy="190" r="7" fill={c.wood} />
          <circle cx={302 + i * 22} cy="203" r="7" fill={i === 1 ? c.leaf : c.wood} />
          <circle cx={302 + i * 22} cy="216" r="7" fill={c.wood} />
        </g>
      ))}
    </>
  ),

  shopping: () => (
    <>
      <rect width="390" height="260" fill={c.peach} />
      <path d="M120 260V96a75 75 0 0 1 150 0v164z" fill={c.cream} opacity=".55" />
      {[
        [0, [c.dusk, c.cream, c.leaf, c.rose]],
        [272, [c.kaki, c.mist, c.plum, c.glow]],
      ].map(([x, clothes]) => (
        <g key={String(x)}>
          <path d={`M${Number(x)} 86h118`} stroke={c.bark} strokeWidth="5" strokeLinecap="round" />
          {(clothes as string[]).map((fill, i) => {
            const at = Number(x) + 6 + i * 28;
            return (
              <g key={i}>
                <path d={`M${at + 13} 86v7l-11 7M${at + 13} 93l11 7`} stroke={c.wood} strokeWidth="2.5" fill="none" />
                {i % 2 ? (
                  <path d={`M${at + 6} 98h14l6 74h-26z`} fill={fill} />
                ) : (
                  <path d={`M${at + 6} 98l-10 9 5 14 4-3v38h16v-38l4 3 5-14-10-9q-7 6-14 0z`} fill={fill} />
                )}
                {i % 2 === 0 && <path d={`M${at + 5} 130h16M${at + 5} 140h16`} stroke={c.cream} strokeWidth="3" opacity=".6" />}
              </g>
            );
          })}
        </g>
      ))}
      <rect y="206" width="390" height="60" fill={c.wood} />
      {/* Folded, bagged, shoes out */}
      <rect x="0" y="186" width="104" height="48" rx="3" fill={c.sand} />
      {[c.sky, c.cream, c.rose].map((fill, i) => (
        <rect key={i} x="14" y={176 - i * 10} width="46" height="9" rx="4" fill={fill} />
      ))}
      <path d="M306 190h50l5 44h-60z" fill={c.cream} />
      <path d="M318 192v-8a13 13 0 0 1 26 0v8" stroke={c.bark} strokeWidth="3" fill="none" />
      <text x="331" y="219" textAnchor="middle" fontSize="18" fontWeight="700" fill={c.dusk}>
        服
      </text>
      <path d="M72 184v-10q8 0 10 5l14 3v5H72z" fill={c.bark} />
    </>
  ),

  'daily-chat': (id) => (
    <>
      <linearGradient id={id} x2="0" y2="1">
        <stop stopColor={c.sky} />
        <stop offset="1" stopColor={c.peach} />
      </linearGradient>
      <rect width="390" height="260" fill={c.cream} />
      <rect x="18" y="30" width="354" height="150" rx="6" fill={`url(#${id})`} />
      <circle cx="312" cy="82" r="18" fill={c.glow} />
      <clipPath id={`${id}w`}>
        <rect x="18" y="30" width="354" height="150" rx="6" />
      </clipPath>
      <g clipPath={`url(#${id}w)`}>
        <Skyline y={164} fill={c.dusk} lit={c.peach} />
      </g>
      <path d="M136 30v150M254 30v150" stroke={c.cream} strokeWidth="7" />
      <rect x="18" y="30" width="354" height="150" rx="6" fill="none" stroke={c.sand} strokeWidth="7" />
      <path d="M18 34h354v12H18z" fill={c.sand} />
      <Counter top={c.sand} front={c.mist} y={214} />
      {/* The office kettle, two mugs, and a plant somebody waters */}
      <path d="M22 214l5-34q14-10 30 0l5 34z" fill={c.steel} />
      <path d="M58 188q18 0 12 22" stroke={c.night} strokeWidth="6" fill="none" strokeLinecap="round" />
      <rect x="36" y="168" width="12" height="8" rx="3" fill={c.night} />
      <Steam x={32} y={166} />
      <path d="M84 196h20v12a6 6 0 0 1-6 6h-8a6 6 0 0 1-6-6z" fill={c.rose} />
      <path d="M306 186h40l-5 28h-30z" fill={c.kaki} />
      <g fill={c.leaf}>
        <path d="M326 188q-34-10-36-46 32 6 36 46z" />
        <path d="M326 188q34-10 40-52-34 8-40 52z" />
        <path d="M326 188q-14-34 2-66 14 34-2 66z" fill={c.moss} />
      </g>
    </>
  ),

  'making-friends': (id) => (
    <>
      <linearGradient id={id} x2="0" y2="1">
        <stop stopColor={c.sky} />
        <stop offset="1" stopColor={c.cream} />
      </linearGradient>
      <rect width="390" height="260" fill={`url(#${id})`} />
      <Skyline y={176} fill={c.mist} lit={c.cream} />
      <path d="M0 196q90-30 190-8t200-6v90H0z" fill={c.leaf} />
      <path d="M0 226q120-20 390 0v40H0z" fill={c.moss} />
      <path d="M150 260q20-50 60-68l12 2q-22 24-10 66z" fill={c.sand} />
      {/* Cherry trees, meeting overhead */}
      <path d="M40 236q8-60-6-110M36 160l28-30M340 236q-10-60 6-116M342 160l-26-26" stroke={c.bark} strokeWidth="11" fill="none" strokeLinecap="round" />
      <g fill={c.rose}>
        {[
          [-4, 88, 34],
          [36, 66, 38],
          [80, 92, 28],
          [96, 52, 24],
          [392, 86, 36],
          [350, 62, 38],
          [306, 88, 28],
          [292, 48, 24],
        ].map(([x, y, r]) => (
          <circle key={x} cx={x} cy={y} r={r} />
        ))}
      </g>
      <g fill={c.cream} opacity=".55">
        {[
          [20, 70, 15],
          [62, 60, 12],
          [4, 104, 12],
          [88, 84, 9],
          [340, 50, 15],
          [374, 76, 13],
          [310, 78, 10],
        ].map(([x, y, r]) => (
          <circle key={x} cx={x} cy={y} r={r} />
        ))}
      </g>
      <g fill={c.rose}>
        {[
          [112, 128],
          [134, 176],
          [262, 118],
          [282, 158],
          [84, 214],
          [308, 220],
        ].map(([x = 0, y = 0], i) => (
          <path key={x} d={`M${x} ${y}q8-6 10 2-6 6-10-2z`} transform={`rotate(${i * 50} ${x} ${y})`} />
        ))}
      </g>
      <path d="M14 208h86M18 222h78M24 208v28M90 208v28" stroke={c.wood} strokeWidth="6" strokeLinecap="round" />
    </>
  ),

  travel: (id) => (
    <>
      <rect width="390" height="260" fill={c.sand} />
      <clipPath id={id}>
        <circle cx="330" cy="116" r="62" />
      </clipPath>
      {/* The paper screens */}
      <rect x="0" y="36" width="142" height="190" fill={c.wood} />
      {[4, 74].map((x) => (
        <g key={x}>
          <rect x={x} y="42" width="64" height="178" fill={c.cream} />
          <path d={`M${x + 21} 42v178M${x + 43} 42v178M${x} 78h64M${x} 114h64M${x} 150h64M${x} 186h64`} stroke={c.wood} strokeWidth="2.5" />
        </g>
      ))}
      <path d="M0 220V60q70 60 142 40v120z" fill={c.glow} opacity=".18" />
      {/* The round window on the garden */}
      <g clipPath={`url(#${id})`}>
        <rect x="260" y="50" width="140" height="140" fill={c.dusk} />
        <circle cx="350" cy="86" r="17" fill={c.glow} />
        <path d="M260 160q40-46 80-10t70-20v70H260z" fill={c.moss} />
        <path d="M290 190V60M304 190V50M318 190V70" stroke={c.leaf} strokeWidth="6" />
        <path d="M290 92h.1M290 128h.1M304 82h.1M304 118h.1M304 154h.1M318 104h.1M318 140h.1" stroke={c.moss} strokeWidth="8" />
        <path d="M304 84q18-12 30-4-16 10-30 4zM318 112q20-10 30 0-18 8-30 0zM290 96q-16-10-26 0 14 8 26 0z" fill={c.leaf} />
        <path d="M350 172h18v-12h-18zM345 160h28l-14-11z" fill={c.steel} />
      </g>
      <circle cx="330" cy="116" r="62" fill="none" stroke={c.bark} strokeWidth="7" />
      <path d="M0 30h390" stroke={c.bark} strokeWidth="12" />
      <Counter top={c.wood} front={c.bark} />
      {/* Flowers, and the bell */}
      <path d="M44 226q-12-34 6-34h12q18 0 6 34z" fill={c.dusk} />
      <path d="M54 194q-6-40-28-58M58 194q2-34 24-46" stroke={c.bark} strokeWidth="3.5" fill="none" />
      <g fill={c.rose}>
        <circle cx="26" cy="136" r="8" />
        <circle cx="40" cy="156" r="6" />
        <circle cx="82" cy="148" r="8" />
        <circle cx="68" cy="162" r="5" />
      </g>
      <path d="M306 226a18 18 0 0 1 36 0z" fill={c.glow} />
      <circle cx="324" cy="206" r="3.5" fill={c.bark} />
    </>
  ),

  clinic: () => (
    <>
      <rect width="390" height="260" fill={c.mist} />
      <rect y="36" width="390" height="6" fill={c.leaf} />
      {/* A wall of small drawers, as herbalists kept */}
      <rect x="-4" y="74" width="126" height="154" rx="4" fill={c.wood} />
      {range(20).map((i) => (
        <g key={i}>
          <rect x={3 + (i % 4) * 29} y={81 + Math.floor(i / 4) * 29} width="26" height="25" rx="2" fill={c.sand} />
          <rect x={8 + (i % 4) * 29} y={85 + Math.floor(i / 4) * 29} width="16" height="7" fill={c.cream} />
          <circle cx={16 + (i % 4) * 29} cy={99 + Math.floor(i / 4) * 29} r="2.5" fill={c.bark} />
        </g>
      ))}
      {/* The sign, then bottles and boxes */}
      <rect x="296" y="56" width="62" height="46" rx="10" fill={c.leaf} />
      <path d="M327 65v28M313 79h28" stroke={c.cream} strokeWidth="9" />
      <rect x="268" y="110" width="126" height="118" rx="4" fill={c.cream} />
      {[0, 1].map((r) => (
        <g key={r}>
          {range(5).map((i) =>
            (i + r) % 2 ? (
              <g key={i}>
                <rect x={276 + i * 23} y={132 + r * 48} width="17" height="24" rx="3" fill={[c.kaki, c.sky, c.rose][i % 3]} />
                <rect x={279 + i * 23} y={126 + r * 48} width="11" height="7" rx="2" fill={c.steel} />
                <rect x={276 + i * 23} y={140 + r * 48} width="17" height="9" fill={c.cream} />
              </g>
            ) : (
              <g key={i}>
                <rect x={275 + i * 23} y={128 + r * 48} width="19" height="28" rx="1.5" fill={[c.leaf, c.dusk, c.glow][i % 3]} />
                <path d={`M${279 + i * 23} ${136 + r * 48}h11`} stroke={c.cream} strokeWidth="3" />
              </g>
            ),
          )}
          <rect x="268" y={156 + r * 48} width="126" height="5" fill={c.sand} />
        </g>
      ))}
      <Counter top={c.cream} front={c.leaf} />
      <path d="M26 196h34l4 30H22z" fill={c.cream} />
      <path d="M43 203v14M36 210h14" stroke={c.leaf} strokeWidth="4" />
      <rect x="296" y="218" width="54" height="9" rx="4" fill={c.steel} />
    </>
  ),

  'phone-call': (id) => (
    <>
      <linearGradient id={id} x2="0" y2="1">
        <stop stopColor={c.night} />
        <stop offset="1" stopColor={c.dusk} />
      </linearGradient>
      <rect width="390" height="260" fill={`url(#${id})`} />
      <g fill={c.cream}>
        {[
          [24, 40],
          [70, 66],
          [120, 30],
          [262, 42],
          [306, 24],
          [372, 70],
        ].map(([x, y]) => (
          <circle key={x} cx={x} cy={y} r="1.8" />
        ))}
      </g>
      <path d="M66 86a24 24 0 1 0 22-32 20 20 0 0 1-22 32z" fill={c.glow} />
      <Skyline y={214} fill={c.plum} />
      {/* The other end of the line: a lit restaurant window */}
      <circle cx="195" cy="170" r="104" fill={c.wood} />
      <circle cx="195" cy="170" r="96" fill={c.peach} />
      <path d="M99 170h192" stroke={c.sand} strokeWidth="0" />
      <g stroke={c.glow} strokeWidth="5" fill="none" strokeLinecap="round" className="ringing">
        <path d="M66 138q-16 32 0 64" />
        <path d="M48 128q-22 42 0 84" opacity=".6" />
        <path d="M324 138q16 32 0 64" />
        <path d="M342 128q22 42 0 84" opacity=".6" />
      </g>
      <Counter top={c.wood} front={c.bark} />
      <path d="M22 228l4-22h50l4 22z" fill={c.moss} />
      <path d="M14 204q0-12 14-12h46q14 0 14 12v5H72v-6H30v6H14z" fill={c.night} />
      <circle cx="51" cy="217" r="8" fill={c.cream} />
      <path d="M300 226l-4-20 34 5 34-5-4 20-30 4z" fill={c.cream} />
      <path d="M330 211v18M304 213l20 3M304 219l20 3M338 216l18-3" stroke={c.dusk} strokeWidth="2" />
    </>
  ),
};

/** The place itself. `full` shows the middle of it, for cards. */
export function Backdrop({ id, align = 'YMax' }: { id: ScenarioId; align?: 'YMax' | 'YMid' }) {
  const unique = useId();
  return (
    <svg viewBox="0 0 390 260" preserveAspectRatio={`xMid${align} slice`} className="scenery" lang="ja" aria-hidden="true">
      {places[id](`p${unique.replace(/[^\w-]/g, '')}`)}
    </svg>
  );
}
