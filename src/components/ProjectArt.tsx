/**
 * The cover for a project without a picture: contour lines derived from its
 * slug, so a new project never shows an empty frame.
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

export function ProjectArt({ slug, className }: { slug: string; className?: string }) {
  return (
    <svg viewBox="0 0 1200 800" preserveAspectRatio="xMidYMid slice" aria-hidden className={className}>
      <rect width={1200} height={800} fill="#111820" />
      <Contours slug={slug} />
    </svg>
  );
}
