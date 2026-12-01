import { useId } from 'react';
import { dishFor } from './dishes';

/**
 * Hand-built top-down food illustrations (inline SVG, no image files, ~0 KB over the wire).
 * They stand in for real photos until the media library exists, so every recipe already looks
 * appetising and recognisable. Everything is deterministic: same recipe → same picture.
 * viewBox 200×150, dish centred on (100, 76).
 */
const rng = (seed) => {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
};

/** n points inside a circle (radius r) around (cx, cy), nicely spread. */
const scatter = (seed, n, r, cx = 100, cy = 76) => {
  const rand = rng(seed);
  return Array.from({ length: n }, (_, i) => {
    const a = rand() * Math.PI * 2 + i;
    const d = Math.sqrt(rand()) * r;
    return { x: cx + Math.cos(a) * d, y: cy + Math.sin(a) * d, k: rand(), a: rand() * 360 };
  });
};

function Plate({ fill = '#ffffff', rim = '#ebe3d2' }) {
  return (
    <>
      <circle cx="104" cy="83" r="55" fill="#3b2a12" opacity="0.14" />
      <circle cx="100" cy="76" r="55" fill={fill} />
      <circle cx="100" cy="76" r="55" fill="none" stroke={rim} strokeWidth="2" />
      <circle cx="100" cy="76" r="42" fill="none" stroke={rim} strokeWidth="1.2" opacity="0.8" />
    </>
  );
}

function Bowl({ rim = '#ffffff', edge = '#e6dfcf', inner = '#fffdf8' }) {
  return (
    <>
      <circle cx="104" cy="83" r="56" fill="#3b2a12" opacity="0.16" />
      <circle cx="100" cy="76" r="56" fill={rim} />
      <circle cx="100" cy="76" r="56" fill="none" stroke={edge} strokeWidth="2" />
      <circle cx="100" cy="76" r="47" fill={inner} stroke={edge} strokeWidth="1.5" />
    </>
  );
}

const Shine = ({ x, y, r = 5 }) => <circle cx={x} cy={y} r={r} fill="#fff" opacity="0.5" />;

/* ───────── dishes ───────── */

function Omelet({ mushroom }) {
  const bits = scatter(11, 9, 30, 100, 76);
  return (
    <>
      <Plate />
      <path d="M50 80C50 50 150 50 150 80C150 104 50 104 50 80Z" fill="#e7a732" />
      <path d="M53 78C53 53 147 53 147 78C147 98 53 98 53 78Z" fill="#f8cb52" />
      <path d="M62 66C86 56 114 56 138 66" fill="none" stroke="#fde59a" strokeWidth="5" strokeLinecap="round" opacity="0.8" />
      <path d="M60 82Q100 64 140 82" fill="none" stroke="#e0a02a" strokeWidth="2" strokeLinecap="round" />
      {bits.map((b, i) =>
        mushroom ? (
          <g key={i} transform={`rotate(${b.a} ${b.x} ${b.y})`}>
            <ellipse cx={b.x} cy={b.y} rx="6.5" ry="4.2" fill="#d8b48a" />
            <ellipse cx={b.x} cy={b.y - 1} rx="4.5" ry="2" fill="#ecd2ae" />
          </g>
        ) : (
          <g key={i}>
            <rect x={b.x - 4.5} y={b.y - 4.5} width="9" height="9" rx="3" fill="#dc4638" transform={`rotate(${b.a} ${b.x} ${b.y})`} />
            <Shine x={b.x - 1.5} y={b.y - 1.8} r={1.6} />
          </g>
        ),
      )}
      {scatter(5, 7, 34).map((b, i) => (
        <ellipse key={i} cx={b.x} cy={b.y} rx="3" ry="1.4" fill="#4f9a45" transform={`rotate(${b.a} ${b.x} ${b.y})`} />
      ))}
    </>
  );
}

function Egg() {
  return (
    <>
      <Plate fill="#f4f0e6" rim="#e3dac5" />
      <path d="M58 82C52 60 82 42 106 50C130 44 152 64 146 88C142 108 114 114 96 108C74 112 64 100 58 82Z" fill="#fffefb" stroke="#ece5d3" strokeWidth="1.5" />
      <path d="M70 64C80 54 96 50 106 54" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity="0.9" />
      <circle cx="104" cy="80" r="21" fill="#f29a14" />
      <circle cx="102" cy="78" r="17" fill="#ffc23d" opacity="0.65" />
      <Shine x={96} y={71} r={6} />
      {scatter(21, 14, 38).map((b, i) => <circle key={i} cx={b.x} cy={b.y} r="1.1" fill="#3a3a36" opacity="0.7" />)}
      <path d="M128 100q6-4 10 0M132 94q5-5 10-1" stroke="#4f9a45" strokeWidth="2.2" fill="none" strokeLinecap="round" />
    </>
  );
}

function Pasta({ sauce = '#d94a34', creamy }) {
  return (
    <>
      <Plate />
      {[40, 32, 24, 16].map((r, i) => (
        <circle key={r} cx="100" cy="76" r={r} fill="none" stroke={i % 2 ? '#f0cc78' : '#f6d98c'} strokeWidth="8" strokeDasharray={`${34 + i * 6} ${5 + i}`} transform={`rotate(${i * 47} 100 76)`} strokeLinecap="round" />
      ))}
      <circle cx="100" cy="74" r="13" fill={sauce} />
      <circle cx="100" cy="74" r="13" fill="none" stroke="#fff" opacity="0.25" strokeWidth="1.5" />
      <Shine x={95} y={69} r={4} />
      {creamy
        ? scatter(3, 8, 10, 100, 74).map((b, i) => <circle key={i} cx={b.x} cy={b.y} r="1.6" fill="#d9c78f" />)
        : scatter(4, 6, 9, 100, 74).map((b, i) => <circle key={i} cx={b.x} cy={b.y} r="1.4" fill="#9a2a1d" />)}
      {[[70, 50, -30], [132, 56, 30], [128, 104, 150]].map(([x, y, a], i) => (
        <path key={i} d="M0 0C6-8 14-8 20 0C14 8 6 8 0 0Z" fill="#4f9a45" transform={`translate(${x} ${y}) rotate(${a}) scale(0.8)`} />
      ))}
    </>
  );
}

function Patties({ cutlet }) {
  const spots = (cx, cy, r, seed) => scatter(seed, 9, r, cx, cy);
  const base = cutlet ? ['#b4682a', '#d28d45'] : ['#c58532', '#e0a655'];
  const pos = [[76, 68, 23], [124, 70, 23], [100, 104, 21]];
  return (
    <>
      <Plate />
      {pos.map(([x, y, r], i) => (
        <g key={i}>
          <circle cx={x + 2} cy={y + 3} r={r} fill="#6b3d10" opacity="0.25" />
          <circle cx={x} cy={y} r={r} fill={base[0]} />
          <circle cx={x} cy={y} r={r - 3} fill={base[1]} />
          {spots(x, y, r - 7, 30 + i).map((b, j) => <circle key={j} cx={b.x} cy={b.y} r="1.8" fill="#f4cf8e" opacity="0.85" />)}
          {cutlet && <path d={`M${x - 8} ${y - 6}q8-5 16 0`} stroke="#9c5a20" strokeWidth="1.5" fill="none" strokeLinecap="round" />}
        </g>
      ))}
      <path d="M140 100c10-4 14 4 8 12-8 0-12-6-8-12Z" fill="#6fae4f" />
      <path d="M142 104l5 6" stroke="#4a8a35" strokeWidth="1.5" />
    </>
  );
}

function Soup({ liquid = '#d98a30', grain = '#f2b552', herb = '#5aa04a', rim = '#1f8a8a', swirl = '#fff6e3', beans }) {
  const items = scatter(8, beans ? 26 : 34, 38);
  return (
    <>
      <Bowl rim={rim} edge="#13696a" inner={liquid} />
      <circle cx="100" cy="76" r="40" fill={liquid} />
      <circle cx="100" cy="76" r="40" fill="none" stroke="#fff" strokeOpacity="0.14" strokeWidth="6" />
      {items.map((b, i) =>
        beans ? (
          <ellipse key={i} cx={b.x} cy={b.y} rx="5" ry="3.3" fill={i % 4 ? '#e9d2a4' : '#a63a26'} transform={`rotate(${b.a} ${b.x} ${b.y})`} />
        ) : (
          <circle key={i} cx={b.x} cy={b.y} r={2 + b.k * 1.8} fill={grain} opacity="0.85" />
        ),
      )}
      <path d="M72 82C84 70 92 94 104 80S124 70 130 78" fill="none" stroke={swirl} strokeWidth="4" strokeLinecap="round" opacity="0.9" />
      {scatter(9, 8, 32).map((b, i) => <ellipse key={i} cx={b.x} cy={b.y} rx="3.2" ry="1.4" fill={herb} transform={`rotate(${b.a} ${b.x} ${b.y})`} />)}
      <path d="M150 28c-5 6 5 9 0 16M162 30c-4 5 4 8 0 14" stroke="#fff" strokeWidth="2.4" fill="none" strokeLinecap="round" opacity="0.7" />
    </>
  );
}

function Chicken({ pepper }) {
  return (
    <>
      <rect x="150" y="70" width="42" height="12" rx="6" fill="#2f3431" />
      <circle cx="104" cy="83" r="56" fill="#000" opacity="0.18" />
      <circle cx="100" cy="76" r="56" fill="#3a403c" />
      <circle cx="100" cy="76" r="49" fill="#4b524d" />
      {scatter(14, 9, 34).map((b, i) => (
        <rect key={i} x={b.x - 6} y={b.y - 6} width="12" height="12" rx="3.5" fill={i % 2 ? '#f0c14e' : '#f7d46c'} transform={`rotate(${b.a} ${b.x} ${b.y})`} />
      ))}
      {pepper &&
        [[72, 62, '#d63a2b'], [124, 92, '#e6502f'], [80, 96, '#58a848'], [128, 58, '#d63a2b']].map(([x, y, c], i) => (
          <path key={i} d={`M${x - 9} ${y}a9 9 0 0 1 18 0`} fill="none" stroke={c} strokeWidth="5" strokeLinecap="round" transform={`rotate(${i * 50} ${x} ${y})`} />
        ))}
      {[[78, 78, 20, 14, -20], [120, 70, 20, 14, 25], [102, 100, 19, 13, 70]].map(([x, y, rx, ry, a], i) => (
        <g key={i} transform={`rotate(${a} ${x} ${y})`}>
          <ellipse cx={x + 1} cy={y + 2} rx={rx} ry={ry} fill="#000" opacity="0.22" />
          <ellipse cx={x} cy={y} rx={rx} ry={ry} fill="#bf6f26" />
          <ellipse cx={x - 2} cy={y - 2} rx={rx - 5} ry={ry - 4} fill="#e19a45" />
          <ellipse cx={x - 5} cy={y - 4} rx="5" ry="2.4" fill="#f6c785" opacity="0.8" />
        </g>
      ))}
      {scatter(16, 7, 36).map((b, i) => <ellipse key={i} cx={b.x} cy={b.y} rx="2.6" ry="1.2" fill="#7bbf5a" transform={`rotate(${b.a} ${b.x} ${b.y})`} />)}
    </>
  );
}

function Rice({ polo, saffron }) {
  const grains = scatter(2, 70, 38);
  return (
    <>
      <Plate fill="#eef3f2" rim="#d4e1de" />
      <ellipse cx="100" cy="78" rx="42" ry="34" fill="#f0e9d6" />
      <ellipse cx="100" cy="74" rx="40" ry="32" fill="#fffdf6" />
      {grains.map((b, i) => <ellipse key={i} cx={b.x} cy={b.y} rx="3.4" ry="1.3" fill={i % 5 === 0 ? '#efe6cc' : '#ffffff'} stroke="#ede4cc" strokeWidth="0.5" transform={`rotate(${b.a} ${b.x} ${b.y})`} />)}
      {polo && scatter(6, 18, 34).map((b, i) => <circle key={i} cx={b.x} cy={b.y} r="2.4" fill="#8a5a2b" />)}
      {polo && scatter(7, 8, 32).map((b, i) => <circle key={i} cx={b.x} cy={b.y} r="2" fill="#7a2f4a" />)}
      {saffron && (
        <>
          <path d="M74 64q16-14 36-6M90 52q14 2 22 14" stroke="#f3a43b" strokeWidth="5" strokeLinecap="round" fill="none" opacity="0.75" />
          <rect x="112" y="62" width="14" height="10" rx="3" fill="#fbe27a" />
          <rect x="114" y="63" width="8" height="3" rx="1.5" fill="#fff6bf" />
        </>
      )}
    </>
  );
}

function Pudding() {
  return (
    <>
      <Bowl rim="#fbe9f0" edge="#e6b8cb" inner="#fff8ea" />
      <circle cx="100" cy="76" r="40" fill="#fff8ea" />
      <circle cx="100" cy="76" r="40" fill="none" stroke="#f4e6c8" strokeWidth="5" />
      <clipPath id="pudclip"><circle cx="100" cy="76" r="38" /></clipPath>
      <g clipPath="url(#pudclip)">
      {[-24, -8, 8, 24].map((o) => <path key={o} d={`M${72 + o} 52L${128 + o} 100`} stroke="#a8642f" strokeWidth="2.6" strokeLinecap="round" opacity="0.8" />)}
      {[-18, 0, 18].map((o) => <path key={o} d={`M${128 + o - 6} 52L${72 + o - 6} 100`} stroke="#a8642f" strokeWidth="2.2" strokeLinecap="round" opacity="0.55" />)}
      </g>
      {scatter(12, 10, 30).map((b, i) => <ellipse key={i} cx={b.x} cy={b.y} rx="3" ry="1.5" fill="#7fb35a" transform={`rotate(${b.a} ${b.x} ${b.y})`} />)}
      {scatter(13, 7, 28).map((b, i) => <path key={i} d="M0 0q4-6 8 0q-4 6-8 0Z" fill="#ec8aa8" transform={`translate(${b.x} ${b.y}) rotate(${b.a})`} />)}
    </>
  );
}

function Salad() {
  const pieces = scatter(15, 30, 36);
  return (
    <>
      <Bowl rim="#ffffff" edge="#d9e8d2" inner="#f0f7ea" />
      {pieces.map((b, i) => {
        const t = i % 3;
        return t === 0 ? (
          <g key={i}>
            <rect x={b.x - 5} y={b.y - 5} width="10" height="10" rx="2.6" fill="#dd4636" transform={`rotate(${b.a} ${b.x} ${b.y})`} />
            <Shine x={b.x - 1.5} y={b.y - 1.8} r={1.5} />
          </g>
        ) : t === 1 ? (
          <g key={i}>
            <circle cx={b.x} cy={b.y} r="5.2" fill="#8cc467" />
            <circle cx={b.x} cy={b.y} r="3.2" fill="#d5ecb9" />
          </g>
        ) : (
          <path key={i} d={`M${b.x - 6} ${b.y}a6 6 0 0 1 12 0`} fill="none" stroke="#cdb0d8" strokeWidth="2.6" strokeLinecap="round" transform={`rotate(${b.a} ${b.x} ${b.y})`} />
        );
      })}
      {scatter(17, 6, 30).map((b, i) => <ellipse key={i} cx={b.x} cy={b.y} rx="3.4" ry="1.5" fill="#3f8f3a" transform={`rotate(${b.a} ${b.x} ${b.y})`} />)}
    </>
  );
}

function Yogurt() {
  return (
    <>
      <Bowl rim="#e4f2f0" edge="#b3d6d1" inner="#fdfdf8" />
      <circle cx="100" cy="76" r="40" fill="#fffefa" />
      <path d="M68 92C84 104 116 104 132 92" fill="none" stroke="#f1ead8" strokeWidth="5" strokeLinecap="round" opacity="0.8" />
      {[[80, 62], [112, 58], [124, 84], [94, 88], [70, 84]].map(([x, y], i) => (
        <g key={i}>
          <circle cx={x} cy={y} r="9" fill="#78b95a" />
          <circle cx={x} cy={y} r="6.4" fill="#d9efbd" />
          <circle cx={x} cy={y} r="2" fill="#a6d27f" />
        </g>
      ))}
      {scatter(19, 22, 36).map((b, i) => <circle key={i} cx={b.x} cy={b.y} r="1.2" fill="#4a8a3a" opacity="0.85" />)}
      <path d="M98 68c6-9 16-6 14 2-8 4-14 2-14-2Z" fill="#3f9a4a" />
    </>
  );
}

function Wedges() {
  const spots = [[70, 62, 20], [112, 56, -15], [132, 88, 60], [84, 98, -50], [104, 80, 110]];
  return (
    <>
      <Plate fill="#f6efe0" rim="#e5d8bc" />
      {spots.map(([x, y, a], i) => (
        <g key={i} transform={`translate(${x} ${y}) rotate(${a})`}>
          <path d="M-20 9Q0-20 20 9Z" fill="#c98f2e" />
          <path d="M-16 6Q0-14 16 6Z" fill="#f3c968" />
          <path d="M-9 0Q0-8 8-2" stroke="#fbe5a5" strokeWidth="2.2" fill="none" strokeLinecap="round" />
        </g>
      ))}
      {scatter(25, 22, 40).map((b, i) => <circle key={i} cx={b.x} cy={b.y} r="1" fill="#fff" opacity="0.9" />)}
      <path d="M142 54c4 8 12 8 16 14M146 50c2 10 10 12 16 12" stroke="#4f8f45" strokeWidth="2.2" fill="none" strokeLinecap="round" />
    </>
  );
}

function Generic() {
  return (
    <>
      <Plate />
      <circle cx="100" cy="76" r="26" fill="#e3efe7" />
      <path d="M86 84c4-18 16-28 30-30-2 16-12 28-30 30Z" fill="#5aa04a" />
      <path d="M86 84c10-8 18-14 26-24" stroke="#fff" strokeWidth="2" opacity="0.7" fill="none" />
    </>
  );
}

const RENDERERS = {
  omelet: (d) => <Omelet mushroom={d.mushroom} />,
  egg: () => <Egg />,
  pasta: (d) => <Pasta creamy={d.creamy} sauce={d.creamy ? '#fbfaf2' : '#d94a34'} />,
  patties: (d) => <Patties cutlet={d.cutlet} />,
  soup: (d) => <Soup liquid={d.liquid} grain={d.grain} herb={d.herb} beans={d.beans} />,
  chicken: (d) => <Chicken pepper={d.pepper} />,
  rice: (d) => <Rice polo={d.polo} saffron={d.saffron} />,
  pudding: () => <Pudding />,
  salad: () => <Salad />,
  yogurt: () => <Yogurt />,
  wedges: () => <Wedges />,
  generic: () => <Generic />,
};

export default function DishArt({ recipe, className }) {
  const uid = useId().replace(/:/g, '');
  const dish = dishFor(recipe);
  const [c1, c2] = dish.bg;
  return (
    <svg className={className} viewBox="0 0 200 150" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={`g${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={c1} />
          <stop offset="1" stopColor={c2} />
        </linearGradient>
        <pattern id={`p${uid}`} width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(35)">
          <circle cx="3" cy="3" r="1.3" fill="#fff" opacity="0.35" />
        </pattern>
      </defs>
      <rect width="200" height="150" fill={`url(#g${uid})`} />
      <rect width="200" height="150" fill={`url(#p${uid})`} />
      <circle cx="100" cy="76" r="72" fill="#fff" opacity="0.18" />
      {(RENDERERS[dish.kind] ?? RENDERERS.generic)(dish)}
    </svg>
  );
}
