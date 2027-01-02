import type { ReactNode } from 'react';
import { CONCEPT_ART } from './ConceptArt';

/**
 * Drawn covers for projects without an uploaded image. Each starter project has
 * its own drawing; any other project gets contour lines derived from its slug,
 * so a new project never shows an empty frame.
 */

const G = '#22c55e';
const C = '#22d3ee';
const W = '#f5f7fa';
const TAU = Math.PI * 2;
const n = (value: number) => Number(value.toFixed(1));

function seeded(text: string) {
  let h = 2166136261;
  for (const char of text) h = Math.imul(h ^ char.charCodeAt(0), 16777619);
  return () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    return ((h ^= h >>> 16) >>> 0) / 4294967296;
  };
}

/** A medical cross cut from fine horizontal lines, with a pulse running through. */
function Hospital() {
  const pulse = 'M-20 452H330l36-44 40 44h70l34-190 62 330 44-232 30 92h74l38-52 38 52h500';
  return (
    <>
      <clipPath id="art-cross">
        <path d="M500 90h200q14 0 14 14v182h182q14 0 14 14v200q0 14-14 14H714v182q0 14-14 14H500q-14 0-14-14V514H304q-14 0-14-14V300q0-14 14-14h182V104q0-14 14-14z" />
      </clipPath>
      <g clipPath="url(#art-cross)">
        {Array.from({ length: 52 }, (_, i) => {
          const y = 92 + i * 12;
          return <path key={i} d={`M280 ${y}H920`} stroke={W} strokeWidth={n(1 + 6 * (i / 52) ** 1.4)} opacity={0.82} />;
        })}
      </g>
      <path d={pulse} stroke="#0d1117" strokeWidth={26} fill="none" strokeLinejoin="round" />
      <path d={pulse} stroke={G} strokeWidth={5} fill="none" strokeLinejoin="round" opacity={0.45} />
      <path d={pulse} pathLength={1} className="art-trace" stroke={G} strokeWidth={6} fill="none" strokeLinejoin="round" />
    </>
  );
}

/** A stadium seen from above: tiers of seats around a single flag. */
function Arena() {
  return (
    <g transform="translate(600 430)">
      {Array.from({ length: 11 }, (_, i) => {
        const rx = 130 + i * 52;
        const lit = i % 4 === 1;
        return (
          <ellipse
            key={i}
            rx={rx}
            ry={n(rx * 0.46)}
            cy={-i * 5}
            fill="none"
            stroke={lit ? G : W}
            strokeWidth={lit ? 13 : 9}
            strokeDasharray={lit ? `${50 + i * 9} ${26 + i * 4}` : `${7 + (i % 3) * 9} 7`}
            opacity={lit ? 0.9 : n(0.62 - i * 0.045)}
          />
        );
      })}
      <ellipse rx={78} ry={36} fill={G} opacity={0.14} className="art-breathe" />
      <path d="M0 0V-176" stroke={W} strokeWidth={7} strokeLinecap="round" />
      <path d="M4-174 104-140 4-104z" fill={G} />
      <ellipse rx={16} ry={7} fill={W} />
    </g>
  );
}

/** Stacked slabs inside a closed boundary: models that stay on local hardware. */
function LocalAi() {
  const slab = (y: number) => ({
    top: `M600 ${y - 128} 860 ${y} 600 ${y + 128} 340 ${y}z`,
    left: `M340 ${y} 600 ${y + 128}v44L340 ${y + 44}z`,
    right: `M860 ${y} 600 ${y + 128}v44l260-128z`,
  });
  return (
    <>
      <path d="M600 60 1010 262V566L600 768 190 566V262z" fill="none" stroke={W} strokeWidth={3} strokeDasharray="4 14" opacity={0.6} />
      {[548, 446, 344].map((y, i) => {
        const s = slab(y);
        const top = i === 2;
        return (
          <g key={y}>
            <path d={s.left} fill="#1a2430" />
            <path d={s.right} fill="#121a23" />
            <path d={s.top} fill={top ? G : '#26323f'} />
            <path d={s.top} fill="none" stroke={W} strokeWidth={2} opacity={0.35} />
            <path d={`M372 ${y + 40}l70 34`} stroke={G} strokeWidth={6} strokeLinecap="round" className="art-breathe" style={{ animationDelay: `${i * 0.9}s` }} />
          </g>
        );
      })}
      <g fill="none" stroke="#08150d" strokeWidth={5} strokeLinejoin="round">
        <path d="M600 278 734 344 600 410 466 344z" />
        <path d="M533 311 456 273M667 311l77-38M533 377l-77 38M667 377l77 38" />
      </g>
      <path d="M600 312 665 344 600 376 535 344z" fill="#08150d" />
      <path d="M600 128V256" stroke={G} strokeWidth={4} className="art-flow" />
      <circle cx={600} cy={118} r={9} fill={G} />
    </>
  );
}

/** "Sahani" means plate: a cropped plate with a delivery route across it. */
function Sahani() {
  const route = 'M150 640C330 640 330 420 520 420S700 250 860 250s150-90 210-150';
  return (
    <>
      <g transform="translate(700 400)">
        <circle r={430} fill="#f5f7fa" opacity={0.94} />
        <circle r={430} fill="none" stroke="#9ca3af" strokeWidth={3} opacity={0.5} />
        <circle r={306} fill="#e3e8ee" />
        <circle r={300} fill="#f5f7fa" />
        {[384, 366, 348].map((r) => (
          <circle key={r} r={r} fill="none" stroke="#0d1117" strokeWidth={2} opacity={0.16} />
        ))}
        <g className="art-spin">
          {Array.from({ length: 40 }, (_, i) => (
            <path key={i} d="M0-404q8 14 0 28q-8-14 0-28" fill={G} transform={`rotate(${i * 9})`} />
          ))}
        </g>
      </g>
      <path d={route} fill="none" stroke="#0d1117" strokeWidth={26} strokeLinecap="round" />
      <path d={route} fill="none" stroke={G} strokeWidth={8} strokeLinecap="round" className="art-flow" />
      {[
        [150, 640],
        [520, 420],
        [860, 250],
        [1070, 100],
      ].map(([x, y], i) => (
        <g key={x}>
          <circle cx={x} cy={y} r={27} fill="#0d1117" />
          <circle cx={x} cy={y} r={14} fill={i === 3 ? G : W} />
        </g>
      ))}
    </>
  );
}

/** Many small agents turning towards the same target. */
function Swarm() {
  const target = { x: 830, y: 330 };
  const darts: ReactNode[] = [];
  for (let row = 0; row < 15; row++) {
    for (let col = 0; col < 23; col++) {
      const x = 30 + col * 53 + (row % 2) * 26;
      const y = 22 + row * 55;
      const dx = target.x - x;
      const dy = target.y - y;
      const d = Math.hypot(dx, dy);
      if (d < 92) continue;
      const swirl = Math.max(0, 1 - d / 900) * 62;
      const angle = (Math.atan2(dy, dx) * 180) / Math.PI + swirl;
      const near = Math.max(0, 1 - d / 760);
      darts.push(
        <path
          key={`${row}-${col}`}
          d="M15 0-10 9-4 0-10-9z"
          transform={`translate(${n(x)} ${n(y)}) rotate(${n(angle)}) scale(${n(0.6 + near * 1.1)})`}
          fill={d < 270 ? G : W}
          opacity={n(0.14 + near * 0.86)}
        />,
      );
    }
  }
  return (
    <>
      {darts}
      <g transform={`translate(${target.x} ${target.y})`} fill="none" stroke={G} strokeWidth={5}>
        <circle r={52} className="art-breathe" />
        <circle r={13} fill={G} stroke="none" />
        <path d="M0-74v26M0 48v26M-74 0h26M48 0h26" />
      </g>
    </>
  );
}

/** A lattice of members, with the links between them lit. */
function Alliance() {
  const size = 92;
  const hex = Array.from({ length: 6 }, (_, i) => {
    const a = (i / 6) * TAU + Math.PI / 6;
    return `${n(Math.cos(a) * size * 0.9)},${n(Math.sin(a) * size * 0.9)}`;
  }).join(' ');
  const at = (q: number, r: number) => [600 + size * Math.sqrt(3) * (q + r / 2), 400 + size * 1.5 * r] as const;
  const members = new Set(['0,0', '1,-1', '-1,0', '0,1', '2,-1', '-2,1', '-1,-1', '1,1']);
  const links = [
    [0, 0, 1, -1],
    [0, 0, -1, 0],
    [0, 0, 0, 1],
    [1, -1, 2, -1],
    [-1, 0, -2, 1],
    [-1, 0, -1, -1],
    [0, 1, 1, 1],
    [2, -1, 1, 1],
  ] as const;
  const cells: ReactNode[] = [];
  for (let r = -3; r <= 3; r++) {
    for (let q = -6; q <= 6; q++) {
      const [x, y] = at(q, r);
      if (x < -90 || x > 1290) continue;
      const member = members.has(`${q},${r}`);
      cells.push(
        <polygon
          key={`${q},${r}`}
          points={hex}
          transform={`translate(${n(x)} ${n(y)})`}
          fill={q === 0 && r === 0 ? G : member ? '#223040' : 'none'}
          stroke={W}
          strokeWidth={2}
          strokeOpacity={member ? 0.45 : 0.13}
        />,
      );
    }
  }
  return (
    <>
      {cells}
      {links.map(([a, b, c, d]) => {
        const [x1, y1] = at(a, b);
        const [x2, y2] = at(c, d);
        return <path key={`${a}${b}${c}${d}`} d={`M${n(x1)} ${n(y1)} ${n(x2)} ${n(y2)}`} stroke={G} strokeWidth={5} className="art-flow" />;
      })}
      {[...members].map((key) => {
        const [q, r] = key.split(',').map(Number) as [number, number];
        const [x, y] = at(q, r);
        return <circle key={key} cx={n(x)} cy={n(y)} r={key === '0,0' ? 22 : 14} fill={key === '0,0' ? '#08150d' : W} />;
      })}
    </>
  );
}

/** Contour lines whose shape comes from the slug. */
function Contours({ slug }: { slug: string }) {
  const random = seeded(slug);
  const waves = Array.from({ length: 4 }, (_, i) => ({ k: i + 2, a: 0.16 / (i + 1) + random() * 0.09, p: random() * TAU }));
  const cx = 380 + random() * 460;
  const cy = 260 + random() * 280;
  const accent = 3 + Math.floor(random() * 8);
  return (
    <>
      {Array.from({ length: 22 }, (_, i) => {
        const base = 34 + i * 42;
        const points = Array.from({ length: 73 }, (_, j) => {
          const t = (j / 72) * TAU;
          const wobble = waves.reduce((sum, w) => sum + w.a * Math.sin(w.k * t + w.p + i * 0.09), 1);
          return `${n(cx + Math.cos(t) * base * wobble * 1.2)} ${n(cy + Math.sin(t) * base * wobble)}`;
        });
        const lit = i === accent;
        return (
          <path
            key={i}
            d={`M${points.join('L')}z`}
            fill="none"
            stroke={lit ? G : i === accent + 5 ? C : W}
            strokeWidth={lit ? 6 : 2.5}
            opacity={lit ? 1 : n(0.62 - i * 0.022)}
          />
        );
      })}
    </>
  );
}

const ART: Record<string, () => ReactNode> = {
  'charles-kulwa-memorial-hospital': Hospital,
  'college-cyber-arena': Arena,
  'ec-ai': LocalAi,
  sahani: Sahani,
  'pentest-swarm': Swarm,
  'atc-cyber-alliance': Alliance,
  ...CONCEPT_ART,
};

export function ProjectArt({ slug, className }: { slug: string; className?: string }) {
  const Drawing = ART[slug];
  return (
    <svg viewBox="0 0 1200 800" preserveAspectRatio="xMidYMid slice" aria-hidden className={className}>
      <rect width={1200} height={800} fill="#111820" />
      {Drawing ? <Drawing /> : <Contours slug={slug} />}
    </svg>
  );
}
