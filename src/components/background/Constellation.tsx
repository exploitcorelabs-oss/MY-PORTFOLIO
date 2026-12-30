import { useEffect, useRef } from 'react';

interface Node {
  x: number;
  y: number;
  z: number;
}
interface Drifter {
  x: number;
  y: number;
  vx: number;
  vy: number;
}
interface Pulse {
  edge: number;
  t: number;
  speed: number;
}

const GREEN = '34, 197, 94';
const CYAN = '34, 211, 238';
const WHITE = '245, 247, 250';

/** Evenly spread points on a unit sphere (Fibonacci lattice). */
function sphere(count: number): Node[] {
  const golden = Math.PI * (3 - Math.sqrt(5));
  return Array.from({ length: count }, (_, i) => {
    const y = 1 - (2 * (i + 0.5)) / count;
    const r = Math.sqrt(1 - y * y);
    return { x: Math.cos(i * golden) * r, y, z: Math.sin(i * golden) * r };
  });
}

/** Joins each node to its nearest neighbours. Runs once; the shape is rigid. */
function connect(nodes: Node[], links: number): [number, number][] {
  const seen = new Set<string>();
  const edges: [number, number][] = [];
  nodes.forEach((a, i) => {
    nodes
      .map((b, j) => ({ j, d: (a.x - b.x) ** 2 + (a.y - b.y) ** 2 + (a.z - b.z) ** 2 }))
      .sort((p, q) => p.d - q.d)
      .slice(1, links + 1)
      .forEach(({ j }) => {
        const key = i < j ? `${i}-${j}` : `${j}-${i}`;
        if (!seen.has(key)) {
          seen.add(key);
          edges.push([i, j]);
        }
      });
  });
  return edges;
}

/**
 * Hero backdrop: a slowly turning network with signals travelling along it, and
 * loose particles drifting around. The pointer tilts the network and pushes
 * nearby particles away. Drawing stops whenever the hero is out of view.
 */
export function Constellation({ className }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const small = window.innerWidth < 768;
    const lowPower = small || (navigator.hardwareConcurrency ?? 8) <= 4;

    const nodes = sphere(lowPower ? 110 : 190);
    const edges = connect(nodes, 3);
    const projected = nodes.map(() => ({ x: 0, y: 0, depth: 0 }));
    const drifters: Drifter[] = [];
    const pulses: Pulse[] = Array.from({ length: lowPower ? 5 : 11 }, () => ({
      edge: Math.floor(Math.random() * edges.length),
      t: Math.random(),
      speed: 0.006 + Math.random() * 0.008,
    }));

    let width = 0;
    let height = 0;
    let angle = 0.6;
    let frame = 0;
    let last = 0;
    let visible = true;
    const tilt = { x: 0, y: 0, tx: 0, ty: 0 };
    const pointer = { x: -9999, y: -9999 };
    const interval = lowPower ? 1000 / 30 : 0;

    const resize = () => {
      const box = canvas.getBoundingClientRect();
      const ratio = Math.min(window.devicePixelRatio || 1, lowPower ? 1.25 : 1.75);
      width = box.width;
      height = box.height;
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      const wanted = Math.min(lowPower ? 22 : 60, Math.round((width * height) / 22000));
      drifters.length = Math.min(drifters.length, wanted);
      while (drifters.length < wanted) {
        drifters.push({
          x: Math.random() * width,
          y: Math.random() * height,
          vx: (Math.random() - 0.5) * 0.24,
          vy: (Math.random() - 0.5) * 0.24,
        });
      }
    };

    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      const wide = width >= 1024;
      const radius = wide ? Math.min(width * 0.27, height * 0.43) : Math.min(width * 0.62, height * 0.36);
      const cx = wide ? width * 0.76 : width * 0.84;
      const cy = wide ? height * 0.49 : height * 0.25;
      const strength = wide ? 1 : 0.62;

      // Loose particles and the short lines between close ones.
      for (let i = 0; i < drifters.length; i++) {
        const a = drifters[i]!;
        ctx.fillStyle = `rgba(${WHITE}, 0.22)`;
        ctx.fillRect(a.x - 0.75, a.y - 0.75, 1.5, 1.5);
        for (let j = i + 1; j < drifters.length; j++) {
          const b = drifters[j]!;
          const d = Math.hypot(a.x - b.x, a.y - b.y);
          if (d < 120) {
            ctx.strokeStyle = `rgba(${WHITE}, ${(1 - d / 120) * 0.09})`;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
      }

      // The turning network.
      const sinY = Math.sin(angle + tilt.x);
      const cosY = Math.cos(angle + tilt.x);
      const sinX = Math.sin(0.35 + tilt.y);
      const cosX = Math.cos(0.35 + tilt.y);
      nodes.forEach((node, i) => {
        const x = node.x * cosY + node.z * sinY;
        const z = node.z * cosY - node.x * sinY;
        const y = node.y * cosX - z * sinX;
        const depth = z * cosX + node.y * sinX;
        const scale = 1 + depth * 0.18;
        const point = projected[i]!;
        point.x = cx + x * radius * scale;
        point.y = cy + y * radius * scale;
        point.depth = (depth + 1) / 2;
      });

      ctx.lineWidth = 1;
      for (const [a, b] of edges) {
        const p = projected[a]!;
        const q = projected[b]!;
        const depth = (p.depth + q.depth) / 2;
        ctx.strokeStyle = `rgba(${depth > 0.62 ? GREEN : WHITE}, ${(0.04 + depth * depth * 0.42) * strength})`;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(q.x, q.y);
        ctx.stroke();
      }
      for (const p of projected) {
        ctx.fillStyle = `rgba(${WHITE}, ${(0.08 + p.depth * p.depth * 0.75) * strength})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 0.6 + p.depth * 1.5, 0, Math.PI * 2);
        ctx.fill();
      }

      // Signals moving from node to node.
      pulses.forEach((pulse, i) => {
        const [a, b] = edges[pulse.edge]!;
        const p = projected[a]!;
        const q = projected[b]!;
        const depth = p.depth + (q.depth - p.depth) * pulse.t;
        const x = p.x + (q.x - p.x) * pulse.t;
        const y = p.y + (q.y - p.y) * pulse.t;
        const colour = i % 5 === 0 ? CYAN : GREEN;
        ctx.fillStyle = `rgba(${colour}, ${0.14 * depth * strength})`;
        ctx.beginPath();
        ctx.arc(x, y, 7 * depth, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = `rgba(${colour}, ${(0.25 + 0.75 * depth) * strength})`;
        ctx.beginPath();
        ctx.arc(x, y, 1 + 1.6 * depth, 0, Math.PI * 2);
        ctx.fill();
      });
    };

    const step = (delta: number) => {
      angle += 0.0016 * delta;
      tilt.x += (tilt.tx - tilt.x) * 0.05 * delta;
      tilt.y += (tilt.ty - tilt.y) * 0.05 * delta;
      for (const p of drifters) {
        const dx = p.x - pointer.x;
        const dy = p.y - pointer.y;
        const d = Math.hypot(dx, dy);
        if (d < 130 && d > 0) {
          const push = ((130 - d) / 130) * 1.1 * delta;
          p.x += (dx / d) * push;
          p.y += (dy / d) * push;
        }
        p.x = (p.x + p.vx * delta + width) % width;
        p.y = (p.y + p.vy * delta + height) % height;
      }
      for (const pulse of pulses) {
        pulse.t += pulse.speed * delta;
        if (pulse.t >= 1) {
          // Carry on along another edge that leaves the node just reached.
          const end = edges[pulse.edge]![1];
          const next = edges.findIndex((edge, i) => i !== pulse.edge && edge[0] === end);
          pulse.edge = next >= 0 && Math.random() > 0.25 ? next : Math.floor(Math.random() * edges.length);
          pulse.t = 0;
        }
      }
    };

    const loop = (now: number) => {
      frame = requestAnimationFrame(loop);
      if (now - last < interval) return;
      const delta = Math.min((now - last) / 16.7, 3);
      last = now;
      step(delta);
      draw();
    };
    const sync = () => {
      const run = visible && !document.hidden && !still;
      if (run && !frame) {
        last = performance.now();
        frame = requestAnimationFrame(loop);
      } else if (!run && frame) {
        cancelAnimationFrame(frame);
        frame = 0;
      }
    };
    const onPointer = (event: PointerEvent) => {
      const box = canvas.getBoundingClientRect();
      pointer.x = event.clientX - box.left;
      pointer.y = event.clientY - box.top;
      tilt.tx = (event.clientX / window.innerWidth - 0.5) * 0.5;
      tilt.ty = (event.clientY / window.innerHeight - 0.5) * 0.35;
    };

    resize();
    draw();
    const sizes = new ResizeObserver(() => {
      resize();
      draw();
    });
    sizes.observe(canvas);
    const views = new IntersectionObserver(([entry]) => {
      visible = Boolean(entry?.isIntersecting);
      sync();
    });
    views.observe(canvas);
    document.addEventListener('visibilitychange', sync);
    if (finePointer && !still) window.addEventListener('pointermove', onPointer, { passive: true });

    return () => {
      cancelAnimationFrame(frame);
      sizes.disconnect();
      views.disconnect();
      document.removeEventListener('visibilitychange', sync);
      window.removeEventListener('pointermove', onPointer);
    };
  }, []);

  return <canvas ref={ref} aria-hidden className={className} />;
}
