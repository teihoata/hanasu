import type { ReactNode } from 'react';
import type { ScenarioId } from '../../core/types.js';

export type Mood = 'idle' | 'talking' | 'listening' | 'happy' | 'puzzled';

type Hair = 'crop' | 'bob' | 'bun' | 'waves' | 'side' | 'silver' | 'tied' | 'swept' | 'curls';
type Outfit =
  | ('uniform' | 'apron' | 'station' | 'coat' | 'towel' | 'happi' | 'shirt' | 'office' | 'hoodie' | 'kimono' | 'lab' | 'headset')
  | ('driver' | 'courier' | 'postal' | 'scarf' | 'stylist' | 'traveller' | 'cardigan' | 'lanyard' | 'homely' | 'clerk' | 'scrubs' | 'jacket');

/** Original characters, one for each place, dressed for what they do there. */
const cast: Record<ScenarioId, { hair: Hair; tone: string; outfit: Outfit; cloth: string; glasses?: boolean }> = {
  'first-hello': { hair: 'side', tone: 'var(--hair-3)', outfit: 'cardigan', cloth: 'var(--art-sky)' },
  'first-thanks': { hair: 'waves', tone: 'var(--hair-2)', outfit: 'jacket', cloth: 'var(--art-moss)' },
  'first-yes': { hair: 'bun', tone: 'var(--hair-3)', outfit: 'homely', cloth: 'var(--art-rose)' },
  'first-again': { hair: 'crop', tone: 'var(--hair-2)', outfit: 'coat', cloth: 'var(--art-steel)' },
  'first-this': { hair: 'bob', tone: 'var(--hair-2)', outfit: 'apron', cloth: 'var(--art-kaki)' },
  'first-where': { hair: 'side', tone: 'var(--hair-1)', outfit: 'station', cloth: 'var(--art-night)', glasses: true },
  'first-about': { hair: 'curls', tone: 'var(--hair-2)', outfit: 'shirt', cloth: 'var(--art-leaf)' },
  'first-chat': { hair: 'tied', tone: 'var(--hair-1)', outfit: 'hoodie', cloth: 'var(--art-plum)' },
  konbini: { hair: 'crop', tone: 'var(--hair-1)', outfit: 'uniform', cloth: 'var(--art-leaf)' },
  cafe: { hair: 'bob', tone: 'var(--hair-2)', outfit: 'apron', cloth: 'var(--art-moss)' },
  'train-station': { hair: 'crop', tone: 'var(--hair-1)', outfit: 'station', cloth: 'var(--art-night)' },
  directions: { hair: 'silver', tone: 'var(--hair-3)', outfit: 'coat', cloth: 'var(--art-plum)', glasses: true },
  restaurant: { hair: 'crop', tone: 'var(--hair-1)', outfit: 'towel', cloth: 'var(--art-night)' },
  izakaya: { hair: 'bun', tone: 'var(--hair-1)', outfit: 'happi', cloth: 'var(--art-dusk)' },
  shopping: { hair: 'waves', tone: 'var(--hair-2)', outfit: 'shirt', cloth: 'var(--art-plum)' },
  'daily-chat': { hair: 'side', tone: 'var(--hair-1)', outfit: 'office', cloth: 'var(--art-moss)', glasses: true },
  'making-friends': { hair: 'waves', tone: 'var(--hair-1)', outfit: 'hoodie', cloth: 'var(--art-glow)' },
  travel: { hair: 'bun', tone: 'var(--hair-3)', outfit: 'kimono', cloth: 'var(--art-moss)' },
  clinic: { hair: 'side', tone: 'var(--hair-2)', outfit: 'lab', cloth: 'var(--art-cream)', glasses: true },
  'phone-call': { hair: 'bob', tone: 'var(--hair-1)', outfit: 'headset', cloth: 'var(--art-night)' },
  taxi: { hair: 'side', tone: 'var(--hair-3)', outfit: 'driver', cloth: 'var(--art-night)' },
  delivery: { hair: 'tied', tone: 'var(--hair-1)', outfit: 'courier', cloth: 'var(--art-dusk)' },
  'post-office': { hair: 'crop', tone: 'var(--hair-2)', outfit: 'postal', cloth: 'var(--art-moss)', glasses: true },
  returns: { hair: 'bun', tone: 'var(--hair-2)', outfit: 'scarf', cloth: 'var(--art-plum)' },
  'hair-salon': { hair: 'swept', tone: 'var(--hair-2)', outfit: 'stylist', cloth: 'var(--art-night)' },
  sightseeing: { hair: 'silver', tone: 'var(--hair-3)', outfit: 'traveller', cloth: 'var(--art-leaf)' },
  neighbour: { hair: 'curls', tone: 'var(--hair-3)', outfit: 'cardigan', cloth: 'var(--art-rose)', glasses: true },
  workplace: { hair: 'bob', tone: 'var(--hair-1)', outfit: 'lanyard', cloth: 'var(--art-sky)' },
  'home-visit': { hair: 'curls', tone: 'var(--hair-1)', outfit: 'homely', cloth: 'var(--art-moss)' },
  'lost-property': { hair: 'swept', tone: 'var(--hair-1)', outfit: 'clerk', cloth: 'var(--art-steel)', glasses: true },
  'booking-details': { hair: 'tied', tone: 'var(--hair-2)', outfit: 'scrubs', cloth: 'var(--art-sky)' },
  'running-late': { hair: 'bob', tone: 'var(--hair-2)', outfit: 'jacket', cloth: 'var(--art-kaki)' },
};

const ink = 'var(--face-ink)';
const white = 'var(--art-cream)';

const behind: Partial<Record<Hair, ReactNode>> = {
  bob: <path d="M34 66C26-3 134-3 126 66l2 40q-8 8-18 4H50q-10 4-18-4z" />,
  waves: <path d="M34 62C26-3 134-3 126 62q10 14 4 28 8 16-6 32-12 8-22-2H58q-10 10-22 2-14-16-6-32-6-14 4-28z" />,
  tied: <path d="M112 40q30 2 30 36 0 26-10 40-10-14-12-40-2-22-8-36z" />,
  curls: (
    <>
      <circle cx="36" cy="60" r="15" />
      <circle cx="124" cy="60" r="15" />
      <circle cx="38" cy="82" r="12" />
      <circle cx="122" cy="82" r="12" />
    </>
  ),
};

const front: Record<Hair, ReactNode> = {
  crop: <path d="M38 66C27-1 133-1 122 66q-5-6-7-20-8-4-12-12-10 12-30 10-4-3-6-6-8 10-18 12-3 10-9 16z" />,
  bob: <path d="M37 70C26-3 134-3 123 70q-6-12-8-24-34 8-68-2-2 14-8 26z" />,
  bun: (
    <>
      <circle cx="80" cy="6" r="13" />
      <path d="M38 64C28 0 132 0 122 64q-14-6-22-28-16 20-60 28z" />
    </>
  ),
  waves: <path d="M37 72C24-4 136-4 123 72q-8-10-10-26-14-2-22-14-14 18-44 16 0 14-8 24z" />,
  side: <path d="M38 66C26-1 134-1 122 66q-5-8-7-22-40 4-60-10-2 16-10 18-2 8-5 14z" />,
  silver: <path d="M36 66q-8-14 2-22Q36 24 54 24 62 8 82 14q20-6 26 12 16 4 14 20 10 8 2 22-6-6-10-20-10-2-14-10-12 10-26 6-10 6-22 6-4 10-16 16z" />,
  tied: <path d="M37 66C27 0 133 0 123 66q-6-8-8-20-14-2-24-16-14 18-40 18-6 8-14 18z" />,
  swept: <path d="M37 64Q28 18 62 16 84-4 108 12q22 12 15 52-6-6-8-20-22 4-46-12-10 14-22 14-4 10-10 18z" />,
  curls: (
    <>
      <path d="M38 62C30 4 130 4 122 62q-6-8-10-18-30 6-64 0-4 10-10 18z" />
      <circle cx="48" cy="30" r="14" />
      <circle cx="68" cy="18" r="15" />
      <circle cx="92" cy="18" r="15" />
      <circle cx="112" cy="30" r="14" />
    </>
  ),
};

function Clothes({ outfit, cloth }: { outfit: Outfit; cloth: string }) {
  const body = <path d="M22 176q-2-48 38-54h40q40 6 38 54z" fill={cloth} />;
  const collar = <path d="M62 121l18 24 18-24 7 4-25 34-25-34z" fill={white} />;
  switch (outfit) {
    case 'uniform':
      return (
        <>
          {body}
          <path d="M42 128v48M118 128v48" stroke={white} strokeWidth="9" />
          <path d="M42 128v48M118 128v48" stroke="var(--art-kaki)" strokeWidth="3" />
          <path d="M64 121l16 16 16-16" stroke={white} strokeWidth="6" fill="none" strokeLinejoin="round" />
          <rect x="88" y="146" width="22" height="12" rx="2" fill={white} />
          <path d="M92 152h14" stroke={ink} strokeWidth="2" />
        </>
      );
    case 'apron':
      return (
        <>
          <path d="M22 176q-2-48 38-54h40q40 6 38 54z" fill={white} />
          <path d="M58 122l4 26h36l4-26" stroke={cloth} strokeWidth="7" fill="none" />
          <path d="M52 146h56l8 30H44z" fill={cloth} />
          <path d="M72 158h16v5a6 6 0 0 1-6 6h-4a6 6 0 0 1-6-6z" fill="var(--art-peach)" />
        </>
      );
    case 'station':
      return (
        <>
          {body}
          {collar}
          <path d="M80 140l6 8-6 26-6-26z" fill="var(--art-kaki)" />
          <g fill="var(--art-glow)">
            <circle cx="56" cy="156" r="3" />
            <circle cx="104" cy="156" r="3" />
            <path d="M24 138l18-10 3 6-18 12zM136 138l-18-10-3 6 18 12z" />
          </g>
        </>
      );
    case 'coat':
      return (
        <>
          {body}
          <path d="M80 142v34" stroke={ink} strokeWidth="2" opacity=".4" />
          <path d="M50 122q30 26 60 0l4 12q-34 26-68 0z" fill="var(--art-peach)" />
          <path d="M92 138l14 28-14 3-8-26z" fill="var(--art-peach)" />
        </>
      );
    case 'towel':
      return (
        <>
          {body}
          <path d="M62 121q18 16 36 0" stroke={white} strokeWidth="5" fill="none" />
          <circle cx="80" cy="156" r="12" fill={white} />
          <text x="80" y="161" textAnchor="middle" fontSize="14" fontWeight="700" fill={cloth}>
            麺
          </text>
        </>
      );
    case 'happi':
      return (
        <>
          {body}
          <path d="M66 121l14 16 14-16v55H66z" fill="var(--art-night)" />
          <path d="M60 121l10 55M100 121l-10 55" stroke={white} strokeWidth="9" />
          <path d="M28 150h22M132 150h-22M26 160h22M134 160h-22" stroke={white} strokeWidth="3" opacity=".7" />
        </>
      );
    case 'shirt':
      return (
        <>
          {body}
          {collar}
          <path d="M56 122q-8 28 0 50M104 122q10 28 2 50" stroke="var(--art-glow)" strokeWidth="6" fill="none" />
          <path d="M54 134h5M53 144h5M53 154h5M106 134h5M107 144h5M107 154h5" stroke={ink} strokeWidth="1.5" />
        </>
      );
    case 'office':
      return (
        <>
          <path d="M22 176q-2-48 38-54h40q40 6 38 54z" fill={white} />
          <path d="M22 176q-2-48 38-54l12 54zM138 176q2-48-38-54l-12 54z" fill={cloth} />
          <path d="M62 121l18 32 18-32" stroke="var(--art-sky)" strokeWidth="3" fill="none" />
          <rect x="72" y="152" width="16" height="20" rx="2" fill="var(--art-sky)" />
        </>
      );
    case 'hoodie':
      return (
        <>
          {body}
          <path d="M50 124q30 30 60 0l6 10q-36 32-72 0z" fill="var(--art-kaki)" />
          <path d="M70 142v18M90 142v18" stroke={white} strokeWidth="3" strokeLinecap="round" />
        </>
      );
    case 'kimono':
      return (
        <>
          {body}
          <path d="M62 121l26 40M98 121l-34 52" stroke={white} strokeWidth="9" />
          <path d="M56 122l32 46M104 122l-38 54" stroke="var(--art-dusk)" strokeWidth="5" />
          <rect x="46" y="162" width="68" height="16" fill="var(--art-rose)" />
          <rect x="46" y="168" width="68" height="4" fill="var(--art-glow)" />
          <g fill={white} opacity=".6">
            <circle cx="36" cy="156" r="4" />
            <circle cx="124" cy="150" r="4" />
            <circle cx="118" cy="164" r="3" />
          </g>
        </>
      );
    case 'lab':
      return (
        <>
          <path d="M22 176q-2-48 38-54h40q40 6 38 54z" fill="var(--art-sky)" />
          <path d="M22 176q-2-48 38-54l14 54zM138 176q2-48-38-54l-14 54z" fill="#fff" />
          <path d="M60 122l-4 20 12 8M100 122l4 20-12 8" stroke="var(--art-steel)" strokeWidth="2.5" fill="none" />
          <path d="M112 152v12M106 158h12" stroke="var(--art-leaf)" strokeWidth="4" />
        </>
      );
    case 'headset':
      return (
        <>
          <path d="M22 176q-2-48 38-54h40q40 6 38 54z" fill={white} />
          <path d="M38 130l42 46 42-46 10 46H28z" fill={cloth} />
          <path d="M70 136l10 8 10-8v14l-10-6-10 6z" fill="var(--art-kaki)" />
        </>
      );
    case 'driver':
      return (
        <>
          {body}
          {collar}
          <path d="M80 141l7 8-7 27-7-27z" fill="var(--art-dusk)" />
          <rect x="98" y="150" width="20" height="10" rx="2" fill="var(--art-glow)" />
        </>
      );
    case 'courier':
      return (
        <>
          {body}
          <path d="M23 154q57 12 114 0v11q-57 12-114 0z" fill="var(--art-glow)" />
          <path d="M62 121q18 18 36 0" stroke={white} strokeWidth="6" fill="none" />
          <path d="M80 134v42" stroke={white} strokeWidth="2.5" />
        </>
      );
    case 'postal':
      return (
        <>
          {body}
          {collar}
          <path d="M80 144v32" stroke={ink} strokeWidth="2" opacity=".5" />
          <circle cx="106" cy="154" r="9" fill="var(--art-kaki)" />
          <path d="M101 150h10M101 154h10M106 154v6" stroke={white} strokeWidth="2" />
        </>
      );
    case 'scarf':
      return (
        <>
          {body}
          <path d="M58 121q22 22 44 0l4 9q-26 24-52 0z" fill="var(--art-glow)" />
          <path d="M86 138l16 20-14 4-10-20z" fill="var(--art-glow)" />
          <rect x="44" y="150" width="20" height="9" rx="2" fill={white} />
        </>
      );
    case 'stylist':
      return (
        <>
          {body}
          <path d="M62 121q18 24 36 0l3 3q-21 30-42 0z" fill="var(--skin-shade)" />
          <path d="M28 160q52 14 104 0l3 16H26z" fill="var(--art-wood)" />
          <path d="M58 164v-12M66 166v-15M98 166l4-14" stroke="var(--art-steel)" strokeWidth="4" strokeLinecap="round" />
        </>
      );
    case 'traveller':
      return (
        <>
          {body}
          {collar}
          <path d="M46 126l8 50M114 126l-8 50" stroke="var(--art-wood)" strokeWidth="9" />
          <path d="M60 128q20 30 40 0" stroke={ink} strokeWidth="2.5" fill="none" />
          <rect x="67" y="146" width="26" height="18" rx="4" fill={ink} />
          <circle cx="80" cy="155" r="6" fill="var(--art-sky)" />
        </>
      );
    case 'cardigan':
      return (
        <>
          <path d="M22 176q-2-48 38-54h40q40 6 38 54z" fill={white} />
          <path d="M22 176q-2-48 38-54l16 54zM138 176q2-48-38-54l-16 54z" fill={cloth} />
          <g fill="var(--art-bark)">
            <circle cx="68" cy="160" r="2.5" />
            <circle cx="71" cy="171" r="2.5" />
          </g>
        </>
      );
    case 'lanyard':
      return (
        <>
          {body}
          {collar}
          <path d="M60 124l20 30 20-30" stroke="var(--art-kaki)" strokeWidth="4" fill="none" />
          <rect x="71" y="152" width="18" height="22" rx="2" fill={white} />
          <circle cx="80" cy="160" r="4" fill="var(--art-peach)" />
          <path d="M75 169h10" stroke={ink} strokeWidth="2" />
        </>
      );
    case 'homely':
      return (
        <>
          <path d="M22 176q-2-48 38-54h40q40 6 38 54z" fill="var(--art-rose)" />
          <path d="M54 124q-4 14 0 24M106 124q4 14 0 24" stroke={cloth} strokeWidth="9" fill="none" />
          <path d="M44 144q36 12 72 0l6 32H38z" fill={cloth} />
          <path d="M66 160h28v10q-14 8-28 0z" fill="var(--art-glow)" />
        </>
      );
    case 'clerk':
      return (
        <>
          {body}
          {collar}
          <path d="M80 141l7 8-7 27-7-27z" fill="var(--art-moss)" />
          <path d="M26 156h20v14H25zM134 156h-20v14h21z" fill="var(--art-night)" />
        </>
      );
    case 'scrubs':
      return (
        <>
          {body}
          <path d="M62 121l18 28 18-28z" fill="var(--skin-shade)" />
          <path d="M60 121l20 31 20-31" stroke={white} strokeWidth="5" fill="none" />
          <rect x="96" y="152" width="22" height="18" rx="2" fill={white} opacity=".55" />
          <path d="M104 164v-16" stroke="var(--art-kaki)" strokeWidth="3" strokeLinecap="round" />
        </>
      );
    case 'jacket':
      return (
        <>
          {body}
          <path d="M80 140v36" stroke={white} strokeWidth="3" />
          <path d="M48 120q32 22 64 0l3 15q-35 24-70 0z" fill="var(--art-dusk)" />
          <path d="M54 132q26 14 52 0" stroke="var(--art-sky)" strokeWidth="3" fill="none" />
        </>
      );
  }
}

/** What goes on over the hair. */
function Extras({ outfit }: { outfit: Outfit }) {
  if (outfit === 'station')
    return (
      <>
        <path d="M34 40Q32 8 80 8t46 32q-46-12-92 0z" fill="var(--art-night)" />
        <path d="M34 40q46-12 92 0l-2 9q-44-12-88 0z" fill="var(--art-kaki)" />
        <path d="M46 47q34-9 68 0 2 6-4 8-30-10-60 0-6-2-4-8z" fill={ink} />
        <circle cx="80" cy="24" r="6" fill="var(--art-glow)" />
      </>
    );
  if (outfit === 'driver')
    return (
      <>
        <path d="M36 38Q36 12 80 10q44 2 44 28-44-12-88 0z" fill="var(--art-night)" />
        <path d="M44 42q36-10 72 0 4 7-4 8-32-9-64 0-8-1-4-8z" fill={ink} />
        <path d="M37 36q43-11 86 0" stroke="var(--art-glow)" strokeWidth="3" fill="none" />
      </>
    );
  if (outfit === 'courier')
    return (
      <>
        <path d="M37 42Q38 8 80 8t43 34q-43-14-86 0z" fill="var(--art-dusk)" />
        <path d="M62 38q36-10 66 4 8 6 2 10-30-14-66-6z" fill="var(--art-glow)" />
      </>
    );
  if (outfit === 'traveller')
    return (
      <>
        <path d="M42 36Q46 4 80 4t38 32z" fill="var(--art-sand)" />
        <path d="M42 34h76" stroke="var(--art-kaki)" strokeWidth="6" />
        <path d="M22 42q58-18 116 0-58 10-116 0z" fill="var(--art-sand)" />
      </>
    );
  if (outfit === 'towel')
    return (
      <>
        <path d="M37 46q43-22 86 0v-11q-43-24-86 0z" fill={white} />
        <path d="M44 42l9-13M62 35l9-12M82 33l9-11M102 37l8-11" stroke="var(--art-sky)" strokeWidth="4" />
        <path d="M120 38l14-9M121 42l16 3" stroke={white} strokeWidth="7" strokeLinecap="round" />
      </>
    );
  if (outfit === 'headset')
    return (
      <>
        <path d="M33 68Q28-8 80-8t47 76" stroke="var(--art-steel)" strokeWidth="6" fill="none" />
        <rect x="28" y="60" width="13" height="24" rx="6" fill={ink} />
        <rect x="119" y="60" width="13" height="24" rx="6" fill={ink} />
        <path d="M34 82q2 22 28 20" stroke={ink} strokeWidth="3.5" fill="none" />
        <circle cx="64" cy="101" r="4.5" fill={ink} />
      </>
    );
  if (outfit === 'kimono')
    return (
      <>
        <path d="M94 3l22-10" stroke="var(--art-glow)" strokeWidth="4" strokeLinecap="round" />
        <circle cx="96" cy="4" r="6" fill="var(--art-rose)" />
      </>
    );
  return null;
}

const Hand = ({ d, cx, cy, cloth }: { d: string; cx: number; cy: number; cloth: string }) => (
  <g className="hand">
    <path d={d} stroke={cloth} strokeWidth="19" fill="none" strokeLinecap="round" />
    <circle cx={cx} cy={cy} r="9.5" fill="var(--skin)" />
  </g>
);

/** The person you are talking to. They lean in to listen, and it shows when they have understood. */
export function Avatar({ id, mood = 'idle', size = 120 }: { id: ScenarioId; mood?: Mood; size?: number }) {
  const { hair, tone, outfit, cloth, glasses } = cast[id];
  const sleeve = outfit === 'lab' ? '#fff' : outfit === 'apron' || outfit === 'headset' ? white : outfit === 'homely' ? 'var(--art-rose)' : cloth;
  return (
    <svg viewBox="0 0 160 176" width={size} height={size * 1.1} className="avatar" data-mood={mood} lang="ja" aria-hidden="true">
      <g className="head">
        <g fill={tone}>{behind[hair]}</g>
      </g>
      <path d="M66 100h28v26q-14 14-28 0z" fill="var(--skin-shade)" />
      <Clothes outfit={outfit} cloth={cloth} />
      <g className="head">
        <circle cx="38" cy="72" r="8" fill="var(--skin-shade)" />
        <circle cx="122" cy="72" r="8" fill="var(--skin-shade)" />
        <path d="M38 62q0-40 42-40t42 40q2 50-42 50T38 62z" fill="var(--skin)" />
        <g fill={tone}>{front[hair]}</g>
        <path d="M52 30q14-12 34-9" stroke="#fff" strokeWidth="5" strokeLinecap="round" fill="none" opacity=".16" />
        <Extras outfit={outfit} />
        <g fill="var(--blush)" opacity={mood === 'happy' ? 1 : 0.65}>
          <ellipse cx="53" cy="86" rx="8.5" ry="5" />
          <ellipse cx="107" cy="86" rx="8.5" ry="5" />
        </g>
        <g stroke={ink} strokeWidth="3" fill="none" strokeLinecap="round" className="brows">
          {mood === 'puzzled' ? <path d="M54 64q5-6 13-6M93 56q8-1 13 5" /> : mood === 'happy' ? <path d="M54 57q7-5 14-1M92 56q7-4 14 1" /> : <path d="M55 60q6-4 12-1M93 59q6-3 12 1" />}
        </g>
        {mood === 'happy' ? (
          <path d="M55 75q7-10 14 0M91 75q7-10 14 0" stroke={ink} strokeWidth="4" fill="none" strokeLinecap="round" />
        ) : (
          <g className="eyes">
            <g fill={ink}>
              <ellipse cx="62" cy="73" rx="5.2" ry={mood === 'listening' ? 7.4 : 6.4} />
              <ellipse cx="98" cy="73" rx="5.2" ry={mood === 'listening' ? 7.4 : 6.4} />
            </g>
            <g fill="#fff">
              <circle cx="64" cy="70.4" r="1.9" />
              <circle cx="100" cy="70.4" r="1.9" />
            </g>
          </g>
        )}
        <path d="M78 82q2 2 4 0" stroke="var(--skin-line)" strokeWidth="2.4" fill="none" strokeLinecap="round" />
        {glasses && (
          <g stroke={ink} strokeWidth="2.6" fill="#fff" fillOpacity=".14">
            <circle cx="62" cy="73" r="12.5" />
            <circle cx="98" cy="73" r="12.5" />
            <path d="M74.5 71q5.5-4 11 0M49.5 71l-9-2M110.5 71l9-2" fill="none" />
          </g>
        )}
        {mood === 'talking' ? (
          <g className="mouth-talk">
            <ellipse cx="80" cy="95" rx="8.5" ry="7" fill={ink} />
            <ellipse cx="80" cy="99" rx="5" ry="3" fill="var(--blush)" />
          </g>
        ) : mood === 'happy' ? (
          <>
            <path d="M66 90q14 4 28 0-2 16-14 16T66 90z" fill={ink} />
            <path d="M72 102q8-6 16 0-8 7-16 0z" fill="var(--blush)" />
          </>
        ) : mood === 'puzzled' ? (
          <path d="M71 97q5-5 9-1t9-1" stroke={ink} strokeWidth="3" fill="none" strokeLinecap="round" />
        ) : mood === 'listening' ? (
          <path d="M74 95q6 4 12 0" stroke={ink} strokeWidth="3.2" fill="none" strokeLinecap="round" />
        ) : (
          <path d="M70 93q10 9 20 0" stroke={ink} strokeWidth="3.2" fill="none" strokeLinecap="round" />
        )}
        {mood === 'puzzled' && <path className="sweat" d="M118 40q9 12 0 16-9-4 0-16z" fill="var(--art-sky)" />}
      </g>
      {mood === 'listening' && <Hand d="M136 170Q152 130 136 92" cx={131} cy={80} cloth={sleeve} />}
      {mood === 'puzzled' && <Hand d="M30 172Q36 142 62 126" cx={68} cy={117} cloth={sleeve} />}
      {mood === 'happy' && (
        <>
          <Hand d="M24 170Q6 150 14 126" cx={14} cy={114} cloth={sleeve} />
          <Hand d="M136 170Q154 150 146 126" cx={146} cy={114} cloth={sleeve} />
        </>
      )}
    </svg>
  );
}
