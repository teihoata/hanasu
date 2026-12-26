import { useId, type ReactNode } from 'react';
import type { ScenarioId } from '../../core/types.js';

/**
 * A place for every scene, drawn for Hanasu. The partner stands in the middle, so what tells you where you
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

  // Inside the taxi: the windscreen, the meter and the seats.
  taxi: (id) => (
    <>
      <linearGradient id={id} x2="0" y2="1">
        <stop stopColor={c.night} />
        <stop offset="1" stopColor={c.dusk} />
      </linearGradient>
      <rect width="390" height="260" fill={`url(#${id})`} />
      <Skyline y={150} fill={c.plum} />
      <path d="M150 190l36-50h18l36 50z" fill={c.night} />
      <path d="M195 146v8M195 162v12" stroke={c.cream} strokeWidth="3" />
      {[
        [40, 158, c.kaki],
        [64, 158, c.kaki],
        [316, 156, c.cream],
        [344, 156, c.cream],
      ].map(([x, y, fill]) => (
        <circle key={String(x)} cx={Number(x)} cy={Number(y)} r="5" fill={String(fill)} />
      ))}
      {/* The frame of the car */}
      <path d="M0 0h390v34q-195-22-390 0z" fill={c.bark} />
      <path d="M0 20l34 170H0zM390 20l-34 170h34z" fill={c.bark} />
      <rect x="152" y="32" width="86" height="24" rx="9" fill={c.night} />
      <rect x="157" y="36" width="76" height="16" rx="6" fill={c.sky} />
      <path d="M0 184q195-22 390 0v80H0z" fill={c.night} />
      {/* The meter */}
      <rect x="284" y="176" width="86" height="46" rx="7" fill={c.bark} />
      <rect x="290" y="182" width="74" height="22" rx="3" fill={c.night} />
      <text x="358" y="199" textAnchor="end" fontSize="16" fontWeight="700" fill={c.kaki}>
        1,200
      </text>
      <rect x="292" y="209" width="18" height="7" rx="2" fill={c.leaf} />
      <rect x="316" y="209" width="18" height="7" rx="2" fill={c.steel} />
      <rect x="340" y="209" width="18" height="7" rx="2" fill={c.steel} />
      {/* The map, with where you're going */}
      <rect x="20" y="174" width="92" height="54" rx="6" fill={c.bark} />
      <rect x="26" y="180" width="80" height="42" rx="3" fill={c.mist} />
      <path d="M26 204h80M52 180v42M82 180v42" stroke="#fff" strokeWidth="5" />
      <path d="M52 220v-16h30v-14" stroke={c.dusk} strokeWidth="4" fill="none" />
      <circle cx="82" cy="188" r="5" fill={c.kaki} />
      <path d="M-10 262q0-26 36-26h70q30 0 34 26zM400 262q0-26-36-26h-70q-30 0-34 26z" fill={c.cream} />
      <path d="M8 250h108M274 250h108" stroke={c.sand} strokeWidth="3" />
    </>
  ),

  // Your own front door, seen from inside.
  delivery: () => (
    <>
      <rect width="390" height="260" fill={c.sand} />
      <rect y="206" width="390" height="60" fill={c.steel} />
      <path d="M0 206h390" stroke={c.wood} strokeWidth="6" />
      {/* The open door and the street */}
      <rect x="108" y="30" width="174" height="180" fill={c.bark} />
      <rect x="118" y="40" width="154" height="170" fill={c.sky} />
      <path d="M118 150q40-30 80-8t74-8v76H118z" fill={c.leaf} />
      <rect x="226" y="124" width="70" height="60" rx="6" fill={c.cream} />
      <path d="M226 152h46" stroke={c.moss} strokeWidth="8" />
      <circle cx="244" cy="186" r="10" fill={c.night} />
      <rect x="272" y="30" width="10" height="180" fill={c.bark} />
      <path d="M108 30L78 18v206l30-14z" fill={c.moss} />
      <circle cx="87" cy="126" r="4" fill={c.glow} />
      {/* The intercom, and coats on their hooks */}
      <rect x="22" y="84" width="38" height="52" rx="6" fill={c.cream} />
      <rect x="28" y="90" width="26" height="20" rx="3" fill={c.night} />
      <circle cx="34" cy="122" r="4" fill={c.leaf} />
      <path d="M44 119h10M44 125h10" stroke={c.steel} strokeWidth="2.5" />
      <rect x="300" y="68" width="80" height="6" rx="3" fill={c.wood} />
      <path d="M312 74q-12 14-9 62h25q2-48-9-62z" fill={c.plum} />
      <path d="M352 74q-12 14-10 52h27q2-38-10-52z" fill={c.kaki} />
      {/* The shoe cupboard */}
      <rect x="296" y="162" width="94" height="52" rx="3" fill={c.wood} />
      <path d="M343 166v44" stroke={c.bark} strokeWidth="2" />
      <path d="M318 162v-14h18v14z" fill={c.dusk} />
      <path d="M327 148q-12-6-10-18 12 4 10 18 0-16 12-18 0 14-12 18z" fill={c.leaf} />
      <path d="M20 236q0-9 12-9l16 5q10 2 10 8H20zM64 240q0-9 12-9l16 5q10 2 10 8H64z" fill={c.bark} />
      {/* The parcels */}
      <rect x="296" y="206" width="72" height="46" rx="2" fill={c.peach} />
      <path d="M332 206v46" stroke={c.wood} strokeWidth="7" />
      <rect x="302" y="232" width="22" height="13" rx="1" fill={c.cream} />
    </>
  ),

  'post-office': () => (
    <>
      <rect width="390" height="260" fill={c.cream} />
      <rect y="40" width="390" height="34" fill={c.kaki} />
      <text x="62" y="64" textAnchor="middle" fontSize="20" fontWeight="700" fill={c.cream}>
        〒 ゆうびん
      </text>
      <rect x="290" y="46" width="84" height="22" rx="4" fill={c.night} />
      <text x="332" y="63" textAnchor="middle" fontSize="15" fontWeight="700" fill={c.glow}>
        24
      </text>
      {/* Boxes to buy, smallest first */}
      <rect x="8" y="88" width="110" height="132" rx="4" fill={c.wood} />
      <path d="M8 132h110M8 176h110" stroke={c.bark} strokeWidth="5" />
      <g fill={c.peach}>
        <rect x="16" y="110" width="20" height="20" />
        <rect x="42" y="104" width="26" height="26" />
        <rect x="74" y="98" width="36" height="32" />
        <rect x="18" y="146" width="40" height="28" />
        <rect x="64" y="140" width="46" height="34" />
      </g>
      <path d="M26 110v20M55 104v26M92 98v32M38 146v28M87 140v34" stroke={c.wood} strokeWidth="3" />
      {/* Stamps and cards */}
      <rect x="284" y="86" width="92" height="74" rx="4" fill={c.moss} />
      {range(6).map((i) => (
        <g key={i}>
          <rect x={291 + (i % 3) * 28} y={93 + Math.floor(i / 3) * 32} width="23" height="27" rx="1" fill={c.cream} stroke={c.sand} strokeDasharray="2 2" />
          <circle cx={302.5 + (i % 3) * 28} cy={106 + Math.floor(i / 3) * 32} r="7" fill={[c.rose, c.sky, c.glow, c.leaf, c.dusk, c.kaki][i]} />
        </g>
      ))}
      <Counter top={c.wood} front={c.kaki} />
      {/* The scales, with a parcel on */}
      <rect x="288" y="206" width="84" height="20" rx="4" fill={c.steel} />
      <rect x="312" y="211" width="36" height="10" rx="2" fill={c.night} />
      <rect x="284" y="200" width="92" height="6" rx="3" fill={c.bark} />
      <rect x="302" y="168" width="58" height="32" rx="2" fill={c.peach} />
      <path d="M331 168v32M302 184h58" stroke={c.wood} strokeWidth="4" />
      <path d="M24 212h62l-6 14H30z" fill={c.steel} />
      <path d="M36 212l10-20M52 212l4-22M68 212l-2-20" stroke={c.night} strokeWidth="4" strokeLinecap="round" />
    </>
  ),

  // The help desk of a department store.
  returns: (id) => (
    <>
      <linearGradient id={id} x2="0" y2="1">
        <stop stopColor={c.rose} />
        <stop offset="1" stopColor={c.cream} />
      </linearGradient>
      <rect width="390" height="260" fill={`url(#${id})`} />
      <path d="M0 40h390" stroke={c.cream} strokeWidth="8" />
      {/* The escalator going up */}
      <path d="M-10 226L108 96h30L30 226z" fill={c.steel} />
      <path d={range(9).map((i) => `M${10 + i * 12} ${218 - i * 13}h20`).join('')} stroke={c.night} strokeWidth="3" />
      <path d="M-14 196L96 76h34" stroke={c.bark} strokeWidth="8" fill="none" strokeLinecap="round" />
      <rect x="14" y="56" width="66" height="26" rx="4" fill={c.plum} />
      <text x="47" y="75" textAnchor="middle" fontSize="15" fontWeight="700" fill={c.cream}>
        6階 ↑
      </text>
      {/* Bags and boxes behind the desk */}
      <rect x="272" y="126" width="118" height="6" rx="2" fill={c.wood} />
      <rect x="272" y="184" width="118" height="6" rx="2" fill={c.wood} />
      <g>
        <path d="M282 98h28v28h-28zM318 90h24v36h-24z" fill={c.dusk} />
        <path d="M350 104h32v22h-32z" fill={c.glow} />
        <path d="M288 98q8-16 16 0M323 90q7-14 14 0" stroke={c.bark} strokeWidth="2.5" fill="none" />
        <path d="M280 156h40v28h-40z" fill={c.cream} />
        <path d="M300 156v28M280 168h40" stroke={c.kaki} strokeWidth="4" />
        <path d="M330 146h26v38h-26z" fill={c.moss} />
        <path d="M336 146q7-14 14 0" stroke={c.bark} strokeWidth="2.5" fill="none" />
        <path d="M362 162h24v22h-24z" fill={c.peach} />
      </g>
      <Counter top={c.cream} front={c.plum} />
      {/* The till, and the thing you've brought back */}
      <path d="M30 192h48l6 34H24z" fill={c.kaki} />
      <rect x="34" y="180" width="40" height="22" rx="3" fill={c.night} />
      <path d="M40 188h20M40 194h12" stroke={c.glow} strokeWidth="2.5" />
      <path d="M296 196h50v30h-50z" fill={c.cream} />
      <path d="M306 196q15-22 30 0" stroke={c.bark} strokeWidth="3" fill="none" />
      <path d="M352 208h20v20h-20z" fill="#fff" />
      <path d="M355 213h14M355 218h14M355 223h8" stroke={c.steel} strokeWidth="2" />
    </>
  ),

  'hair-salon': () => (
    <>
      <rect width="390" height="260" fill={c.moss} />
      <rect y="212" width="390" height="50" fill={c.sand} />
      <path d={range(8).map((i) => `M${i * 56} 212l-20 50`).join('')} stroke={c.wood} strokeWidth="2" opacity=".5" />
      {/* Mirrors with lamps round them */}
      {[64, 326].map((x) => (
        <g key={x}>
          <rect x={x - 46} y="58" width="92" height="122" rx="46" fill={c.wood} />
          <rect x={x - 39} y="65" width="78" height="108" rx="39" fill={c.mist} />
          <path d={`M${x - 22} 142l36-60M${x - 6} 150l26-44`} stroke="#fff" strokeWidth="6" opacity=".5" strokeLinecap="round" />
          {[-46, 46].map((dx) => [92, 118, 144].map((y) => <circle key={`${dx}${y}`} cx={x + dx} cy={y} r="5" fill={c.glow} />))}
        </g>
      ))}
      <path d="M8 184h112v7H8zM270 184h112v7H270z" fill={c.cream} />
      {/* Bottles, brushes and scissors */}
      <g>
        <rect x="18" y="160" width="13" height="24" rx="3" fill={c.kaki} />
        <rect x="21" y="153" width="7" height="8" fill={c.cream} />
        <rect x="36" y="166" width="13" height="18" rx="3" fill={c.sky} />
        <rect x="92" y="164" width="18" height="20" rx="3" fill={c.steel} />
        <path d="M97 164v-16M105 164l3-14" stroke={c.night} strokeWidth="4" strokeLinecap="round" />
      </g>
      <path d="M352 184l-16-26M340 184l12-27" stroke={c.steel} strokeWidth="4" strokeLinecap="round" />
      <circle cx="338" cy="183" r="5" fill="none" stroke={c.kaki} strokeWidth="3" />
      <circle cx="354" cy="183" r="5" fill="none" stroke={c.kaki} strokeWidth="3" />
      <rect x="284" y="162" width="13" height="22" rx="3" fill={c.rose} />
      {/* The chair */}
      <path d="M22 262v-40q0-10 12-10h52q12 0 12 10v40z" fill={c.kaki} />
      <path d="M14 238h16v24H14zM90 238h16v24H90z" fill={c.night} />
      <path d="M304 262q-10-30 4-52l12 8 10-10 12 10 12-8q12 24 4 52z" fill={c.leaf} />
      <path d="M306 236h50l-6 26h-38z" fill={c.cream} />
    </>
  ),

  // Temple steps, with the pagoda behind.
  sightseeing: (id) => (
    <>
      <linearGradient id={id} x2="0" y2="1">
        <stop stopColor={c.sky} />
        <stop offset="1" stopColor={c.peach} />
      </linearGradient>
      <rect width="390" height="260" fill={`url(#${id})`} />
      <circle cx="300" cy="62" r="20" fill={c.cream} opacity=".9" />
      <path d="M0 190q70-70 150-30t240-24v124H0z" fill={c.moss} opacity=".55" />
      {/* The pagoda */}
      <path d="M66 24V6" stroke={c.bark} strokeWidth="4" />
      {range(4).map((i) => (
        <g key={i}>
          <rect x={46 - i * 4} y={38 + i * 42} width={40 + i * 8} height="32" fill={c.kaki} />
          <path d={range(3).map((n) => `M${54 - i * 4 + n * (12 + i * 3)} ${46 + i * 42}v20`).join('')} stroke={c.cream} strokeWidth="6" />
          <path d={`M${24 - i * 6} ${42 + i * 42}q16-4 ${42 + i * 6}-20q${26 + i * 2} 16 ${42 + i * 6} 20z`} fill={c.night} />
        </g>
      ))}
      <rect x="18" y="194" width="96" height="14" fill={c.steel} />
      {/* Autumn leaves */}
      <path d="M390 230q-22-60-20-140" stroke={c.bark} strokeWidth="9" fill="none" />
      <path d="M374 130q-26-6-40-24" stroke={c.bark} strokeWidth="5" fill="none" />
      {[
        [374, 84, 30, c.kaki],
        [334, 100, 24, c.kaki],
        [352, 74, 22, c.glow],
        [386, 120, 24, c.rose],
        [322, 118, 14, c.glow],
      ].map(([x, y, r, fill], i) => (
        <circle key={i} cx={Number(x)} cy={Number(y)} r={Number(r)} fill={String(fill)} />
      ))}
      {/* A stone lantern, and the path */}
      <path d="M296 214v-26M288 188h16v-14h-16zM280 174h32l-16-13z" stroke={c.steel} strokeWidth="7" fill={c.glow} strokeLinejoin="round" />
      <rect y="210" width="390" height="54" fill={c.sand} />
      <path d="M0 226h390M0 244h390M60 210v16M180 226v18M330 210v16M90 244v18M280 244v18" stroke={c.wood} strokeWidth="2" opacity=".45" />
      <g fill={c.kaki}>
        <circle cx="318" cy="236" r="4" />
        <circle cx="346" cy="222" r="3.5" />
        <circle cx="64" cy="236" r="3.5" />
        <circle cx="286" cy="252" r="4" />
      </g>
    </>
  ),

  // The landing outside your door.
  neighbour: () => (
    <>
      <rect width="390" height="260" fill={c.mist} />
      <rect y="0" width="390" height="40" fill={c.steel} />
      <circle cx="195" cy="40" r="12" fill={c.glow} />
      <circle cx="195" cy="40" r="34" fill={c.glow} opacity=".25" />
      {/* Two front doors */}
      {[
        [14, c.dusk, '201'],
        [282, c.moss, '202'],
      ].map(([x, fill, number]) => (
        <g key={String(x)}>
          <rect x={Number(x) - 6} y="66" width="98" height="160" fill={c.cream} />
          <rect x={Number(x)} y="72" width="86" height="154" fill={String(fill)} />
          <rect x={Number(x) + 25} y="86" width="36" height="16" rx="2" fill={c.cream} />
          <text x={Number(x) + 43} y="99" textAnchor="middle" fontSize="12" fontWeight="700" fill={c.night}>
            {number}
          </text>
          <circle cx={Number(x) + 43} cy="116" r="3.5" fill={c.night} />
          <rect x={Number(x) + 25} y="164" width="36" height="7" rx="2" fill={c.steel} />
          <path d={`M${Number(x) + 74} 140v20`} stroke={c.glow} strokeWidth="6" strokeLinecap="round" />
        </g>
      ))}
      <rect x="110" y="122" width="14" height="22" rx="3" fill={c.cream} />
      <circle cx="117" cy="136" r="3.5" fill={c.kaki} />
      <rect y="222" width="390" height="42" fill={c.sand} />
      {/* A pot, an umbrella, and the rubbish on its day */}
      <path d="M8 232h32l-5 26H13z" fill={c.kaki} />
      <path d="M24 232q-20-10-18-34 18 8 18 34 0-30 18-36 4 26-18 36z" fill={c.leaf} />
      <path d="M94 250l14-66" stroke={c.plum} strokeWidth="8" strokeLinecap="round" />
      <path d="M108 184q4-12 12-6" stroke={c.wood} strokeWidth="4" fill="none" strokeLinecap="round" />
      <path d="M322 256q-12-34 14-44l-6-10h24l-6 10q26 10 14 44z" fill="#fff" opacity=".9" />
      <path d="M330 212h24" stroke={c.leaf} strokeWidth="5" />
    </>
  ),

  workplace: (id) => (
    <>
      <linearGradient id={id} x2="0" y2="1">
        <stop stopColor={c.dusk} />
        <stop offset="1" stopColor={c.peach} />
      </linearGradient>
      <rect width="390" height="260" fill={c.cream} />
      <rect x="0" y="48" width="390" height="112" fill={`url(#${id})`} />
      <g transform="translate(0 14)">
        <Skyline y={146} fill={c.plum} />
      </g>
      <rect y="160" width="390" height="100" fill={c.sand} />
      <path d="M0 48h390M0 160h390M96 48v112M196 48v112M294 48v112" stroke={c.cream} strokeWidth="7" />
      {/* Quarter to six */}
      <circle cx="344" cy="78" r="21" fill={c.night} />
      <circle cx="344" cy="78" r="16" fill={c.cream} />
      <path d="M344 78l-11 1M344 78l1 10" stroke={c.night} strokeWidth="3" strokeLinecap="round" />
      {/* The board of who is where */}
      <rect x="10" y="66" width="76" height="66" rx="3" fill="#fff" stroke={c.steel} strokeWidth="4" />
      <path d="M18 80h26M18 92h34M18 104h22M18 116h30" stroke={c.steel} strokeWidth="3" />
      <circle cx="74" cy="80" r="4" fill={c.kaki} />
      <circle cx="74" cy="92" r="4" fill={c.leaf} />
      <circle cx="74" cy="104" r="4" fill={c.leaf} />
      <circle cx="74" cy="116" r="4" fill={c.kaki} />
      <Counter top={c.wood} front={c.steel} />
      {/* A desk either side */}
      <rect x="16" y="168" width="82" height="50" rx="5" fill={c.night} />
      <rect x="21" y="173" width="72" height="40" rx="2" fill={c.sky} />
      <path d="M28 182h36M28 190h50M28 198h28" stroke="#fff" strokeWidth="3" />
      <path d="M50 218h14v9H50z" fill={c.night} />
      <g>
        <rect x="292" y="216" width="58" height="10" fill={c.kaki} />
        <rect x="296" y="206" width="52" height="10" fill={c.cream} />
        <rect x="290" y="196" width="56" height="10" fill={c.moss} />
        <rect x="298" y="188" width="44" height="8" fill={c.glow} />
      </g>
      <path d="M358 206h18v14a6 6 0 0 1-6 6h-6a6 6 0 0 1-6-6z" fill={c.rose} />
      <path d="M376 210q8 3 0 9" stroke={c.rose} strokeWidth="3" fill="none" />
      <Steam x={361} y={200} />
    </>
  ),

  // A family's living room, dinner on the low table.
  'home-visit': () => (
    <>
      <rect width="390" height="260" fill={c.sand} />
      <rect y="0" width="390" height="46" fill={c.wood} />
      <path d="M0 46h390" stroke={c.bark} strokeWidth="6" />
      {/* Paper screens, lit from outside */}
      <rect x="6" y="52" width="112" height="152" fill={c.bark} />
      {range(12).map((i) => (
        <rect key={i} x={11 + (i % 3) * 35} y={57 + Math.floor(i / 3) * 36} width="32" height="33" fill={c.cream} />
      ))}
      {/* The alcove, with a scroll and flowers */}
      <rect x="280" y="52" width="110" height="152" fill={c.moss} />
      <rect x="312" y="60" width="42" height="92" fill={c.cream} />
      <path d="M308 60h50M308 152h50" stroke={c.bark} strokeWidth="5" />
      <text x="333" y="98" textAnchor="middle" fontSize="26" fontWeight="700" fill={c.night}>
        和
      </text>
      <circle cx="346" cy="136" r="5" fill={c.kaki} />
      <rect x="276" y="184" width="114" height="22" fill={c.wood} />
      <path d="M362 184q-9-14 0-22h8q9 8 0 22z" fill={c.dusk} />
      <path d="M366 162q-4-20-14-28M366 162q2-18 12-26" stroke={c.leaf} strokeWidth="3" fill="none" />
      <circle cx="352" cy="134" r="6" fill={c.rose} />
      <circle cx="378" cy="136" r="6" fill={c.rose} />
      <Lantern x={195} y={40} r={18} />
      <rect y="204" width="390" height="60" fill={c.leaf} opacity=".55" />
      <path d="M0 204h390M130 204v60M260 204v60" stroke={c.moss} strokeWidth="4" />
      {/* The table */}
      <rect x="-10" y="222" width="410" height="12" rx="5" fill={c.wood} />
      <rect x="-10" y="232" width="410" height="30" fill={c.bark} />
      <Steam x={48} y={186} />
      <path d="M22 200h72q0 24-20 24H42q-20 0-20-24z" fill={c.kaki} />
      <path d="M16 198h84" stroke={c.bark} strokeWidth="7" strokeLinecap="round" />
      <circle cx="58" cy="191" r="5" fill={c.bark} />
      <path d="M286 206h34q0 18-12 18h-10q-12 0-12-18z" fill={c.cream} />
      <path d="M288 206q15-18 30 0z" fill="#fff" />
      <path d="M334 212h40q0 12-12 12h-16q-12 0-12-12z" fill={c.dusk} />
      <circle cx="346" cy="209" r="6" fill={c.glow} />
      <circle cx="358" cy="208" r="6" fill={c.peach} />
      <path d="M112 219h28" stroke={c.kaki} strokeWidth="3" strokeLinecap="round" />
    </>
  ),

  // Shelves of things people left behind.
  'lost-property': () => (
    <>
      <rect width="390" height="260" fill={c.dusk} />
      <rect x="112" y="36" width="166" height="30" rx="5" fill={c.cream} />
      <text x="195" y="58" textAnchor="middle" fontSize="18" fontWeight="700" fill={c.night}>
        お忘れ物
      </text>
      {[0, 278].map((x) => (
        <g key={x}>
          <rect x={x} y="76" width="112" height="152" fill={c.night} />
          <path d={`M${x} 78h112M${x} 126h112M${x} 176h112`} stroke={c.steel} strokeWidth="6" />
        </g>
      ))}
      {/* Umbrellas, so many umbrellas */}
      {[c.kaki, c.sky, c.cream, c.rose, c.leaf].map((fill, i) => (
        <g key={i}>
          <path d={`M${14 + i * 21} 122l4-34`} stroke={fill} strokeWidth="8" strokeLinecap="round" />
          <path d={`M${18 + i * 21} 88q2-8 8-4`} stroke={c.wood} strokeWidth="3" fill="none" />
        </g>
      ))}
      <rect x="10" y="142" width="42" height="31" rx="5" fill={c.wood} />
      <path d="M22 142q9-13 18 0" stroke={c.wood} strokeWidth="4" fill="none" />
      <path d="M62 173q-2-30 18-32 20 2 18 32z" fill={c.moss} />
      <rect x="69" y="156" width="22" height="13" rx="3" fill={c.leaf} />
      <path d="M14 214q0-24 20-24t20 24z" fill={c.peach} />
      <path d="M8 215h54" stroke={c.peach} strokeWidth="6" strokeLinecap="round" />
      <path d="M70 218v-20h10l8 8h14v12z" fill={c.cream} />
      <path d="M290 122v-24q0-10 10-10h18q10 0 10 10v24z" fill={c.kaki} />
      <rect x="296" y="104" width="26" height="14" rx="3" fill={c.glow} />
      <circle cx="350" cy="106" r="13" fill="none" stroke={c.cream} strokeWidth="6" />
      <rect x="336" y="104" width="9" height="16" rx="4" fill={c.sky} />
      <rect x="356" y="104" width="9" height="16" rx="4" fill={c.sky} />
      <path d="M288 173q-4-18 8-22l4-8 5 7h12l5-7 4 8q12 6 8 22z" fill={c.sand} />
      <circle cx="304" cy="160" r="2.5" fill={c.night} />
      <circle cx="318" cy="160" r="2.5" fill={c.night} />
      <rect x="342" y="146" width="38" height="27" rx="3" fill={c.rose} />
      <path d="M361 146v27" stroke={c.cream} strokeWidth="4" />
      <Counter top={c.sand} front={c.wood} />
      <rect x="284" y="196" width="52" height="32" rx="3" fill={c.cream} />
      <path d="M292 206h34M292 213h34M292 220h20" stroke={c.steel} strokeWidth="2.5" />
      <path d="M344 224l22-26" stroke={c.kaki} strokeWidth="5" strokeLinecap="round" />
      <path d="M44 226a16 16 0 0 1 32 0z" fill={c.glow} />
      <circle cx="60" cy="208" r="4" fill={c.bark} />
    </>
  ),

  // The dentist's front desk.
  'booking-details': (id) => (
    <>
      <linearGradient id={id} x2="0" y2="1">
        <stop stopColor={c.mist} />
        <stop offset="1" stopColor={c.cream} />
      </linearGradient>
      <rect width="390" height="260" fill={`url(#${id})`} />
      <path d="M0 176h390" stroke={c.sky} strokeWidth="10" />
      {/* The tooth on the wall */}
      <circle cx="62" cy="100" r="40" fill={c.sky} />
      <path d="M42 86q0-14 13-12 7 3 14 0 13-2 13 12 0 12-5 20-2 18-8 18-4 0-6-13-1-4-2 0-2 13-6 13-6 0-8-18-5-8-5-20z" fill="#fff" />
      <path d="M50 84q2-5 7-4" stroke={c.mist} strokeWidth="3" fill="none" strokeLinecap="round" />
      {/* This month's bookings */}
      <rect x="284" y="62" width="92" height="88" rx="5" fill="#fff" />
      <rect x="284" y="62" width="92" height="19" rx="5" fill={c.leaf} />
      {range(20).map((i) => (
        <rect key={i} x={291 + (i % 5) * 16.5} y={88 + Math.floor(i / 5) * 15} width="12" height="10" rx="2" fill={i === 13 ? c.kaki : i % 4 === 1 ? c.sky : c.mist} />
      ))}
      <Counter top={c.cream} front={c.sky} />
      {/* A phone, off the hook */}
      <path d="M22 226l8-26h52l8 26z" fill={c.night} />
      {range(9).map((i) => (
        <rect key={i} x={42 + (i % 3) * 11} y={205 + Math.floor(i / 3) * 7} width="7" height="4" rx="1" fill={c.cream} />
      ))}
      <path d="M90 220q22-4 22-22" stroke={c.night} strokeWidth="3" fill="none" strokeDasharray="3 3" />
      {/* Toothbrushes in a cup, and the notepad */}
      <path d="M292 198h26v28h-26z" fill={c.rose} />
      <path d="M299 198l-6-32M306 198v-36M312 198l7-30" stroke={c.dusk} strokeWidth="4" strokeLinecap="round" />
      <path d="M290 164h7v10h-7zM303 160h7v10h-7zM315 166h7v10h-7z" fill="#fff" />
      <rect x="330" y="200" width="46" height="26" rx="2" fill="#fff" transform="rotate(-4 353 213)" />
      <text x="353" y="218" textAnchor="middle" fontSize="13" fontWeight="700" fill={c.night} transform="rotate(-4 353 213)">
        090-…
      </text>
    </>
  ),

  // A café window on a cold afternoon, with two seats and one of them empty.
  'running-late': (id) => (
    <>
      <linearGradient id={id} x2="0" y2="1">
        <stop stopColor={c.steel} />
        <stop offset="1" stopColor={c.mist} />
      </linearGradient>
      <rect width="390" height="260" fill={c.bark} />
      <rect x="10" y="44" width="370" height="156" rx="4" fill={`url(#${id})`} />
      <g transform="translate(0 10)">
        <Skyline y={166} fill={c.dusk} />
      </g>
      <rect x="10" y="176" width="370" height="24" fill={c.cream} />
      <path d="M44 200v-52q0-8 8-8" stroke={c.night} strokeWidth="5" fill="none" />
      <circle cx="58" cy="142" r="8" fill={c.glow} />
      {/* Snow */}
      <g fill="#fff">
        {range(26).map((i) => (
          <circle key={i} cx={20 + ((i * 67) % 350)} cy={54 + ((i * 41) % 130)} r={2 + (i % 3)} />
        ))}
      </g>
      <path d="M10 44h370v156H10zM130 44v156M262 44v156" stroke={c.wood} strokeWidth="7" fill="none" />
      <path d="M0 0h390v34H0z" fill={c.kaki} />
      <path d={range(10).map((i) => `M${i * 40} 0h20v34h-20z`).join('')} fill={c.cream} />
      <path d={range(10).map((i) => `M${i * 40} 33a10 10 0 0 0 20 0zM${i * 40 + 20} 33a10 10 0 0 0 20 0z`).join('')} fill={c.rose} />
      {/* The empty chair, and what they ordered */}
      <path d="M306 262v-68q0-14 14-14h34q14 0 14 14v68z" fill={c.moss} />
      <path d="M318 194h38M318 206h38" stroke={c.leaf} strokeWidth="5" strokeLinecap="round" />
      <rect x="-10" y="226" width="410" height="10" rx="4" fill={c.sand} />
      <rect x="-10" y="235" width="410" height="30" fill={c.wood} />
      <path d="M40 206h28v12a9 9 0 0 1-9 9H49a9 9 0 0 1-9-9z" fill={c.cream} />
      <path d="M68 210q9 4 0 11" stroke={c.cream} strokeWidth="3.5" fill="none" />
      <Steam x={46} y={200} />
      <rect x="86" y="212" width="16" height="14" rx="2" fill={c.night} transform="rotate(-8 94 219)" />
      <path d="M286 200h20l-3 26h-14z" fill={c.sky} opacity=".8" />
      <path d="M288 210h16l-2 14h-12z" fill={c.bark} />
      <path d="M298 200l5-14" stroke={c.kaki} strokeWidth="3" strokeLinecap="round" />
    </>
  ),

  // The beginners' places are on the same streets.
  'first-hello': (id) => places.neighbour(id),
  'first-thanks': (id) => places.sightseeing(id),
  'first-yes': (id) => places['home-visit'](id),
  'first-again': (id) => places.directions(id),
  'first-this': (id) => places.cafe(id),
  'first-where': (id) => places['train-station'](id),
  'first-about': (id) => places['daily-chat'](id),
  'first-chat': (id) => places['making-friends'](id),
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
