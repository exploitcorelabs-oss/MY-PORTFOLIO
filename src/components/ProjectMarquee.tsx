import { Pause, Play } from 'lucide-react';
import { m, useAnimationFrame, useMotionValue, useReducedMotion } from 'framer-motion';
import { useEffect, useRef, useState, type FocusEvent, type MouseEvent, type PointerEvent } from 'react';
import type { Project } from '../lib/types';
import { ProjectCard } from './ProjectCard';

const SPEED = 42; // pixels per second
/** Enough panels per loop to cover a very wide screen. */
const MIN_PANELS = 9;

/**
 * Two rows of project panels that glide in opposite directions. A row stops
 * while it is hovered, focused or dragged, and can be swiped on touch screens.
 */
export function ProjectMarquee({ projects }: { projects: Project[] }) {
  const reduced = useReducedMotion();
  const [choice, setChoice] = useState<boolean | null>(null);
  const playing = choice ?? !reduced;
  const rows = [projects.filter((_, i) => i % 2 === 0), projects.filter((_, i) => i % 2 === 1)];
  return (
    <div>
      <div className="marquee space-y-4 sm:space-y-5">
        {rows.map((row, i) => (
          <Row key={i} projects={row} direction={i === 0 ? -1 : 1} playing={playing} />
        ))}
      </div>
      <div className="shell mt-6">
        <button
          type="button"
          onClick={() => setChoice(!playing)}
          className="-ml-2 flex min-h-11 items-center gap-2.5 px-2 text-sm text-mute transition-colors hover:text-fg"
        >
          {playing ? <Pause className="size-4" aria-hidden /> : <Play className="size-4" aria-hidden />}
          {playing ? 'Pause movement' : 'Start movement'}
        </button>
      </div>
    </div>
  );
}

function Row({ projects, direction, playing }: { projects: Project[]; direction: 1 | -1; playing: boolean }) {
  const x = useMotionValue(0);
  // The row clips its overflow, so lazy images would only load at its edge. Load them all once it is close.
  const [near, setNear] = useState(false);
  const row = useRef<HTMLDivElement>(null);
  const loop = useRef<HTMLUListElement>(null);
  const motion = useRef({ width: 0, speed: 0, held: false, visible: false, glide: 0 });
  const drag = useRef({ id: -1, startX: 0, lastX: 0, lastTime: 0, moved: false });

  useEffect(() => {
    if (!row.current || !loop.current) return;
    const size = new ResizeObserver(([entry]) => (motion.current.width = entry?.borderBoxSize[0]?.inlineSize ?? 0));
    const sight = new IntersectionObserver(([entry]) => (motion.current.visible = Boolean(entry?.isIntersecting)));
    size.observe(loop.current);
    sight.observe(row.current);
    const approach = new IntersectionObserver(([entry]) => entry?.isIntersecting && setNear(true), { rootMargin: '900px' });
    approach.observe(row.current);
    return () => {
      size.disconnect();
      sight.disconnect();
      approach.disconnect();
    };
  }, []);

  /** Moves the row, wrapping by one loop so there is always a copy on both sides. */
  const shift = (distance: number) => {
    const { width } = motion.current;
    if (width) x.set(((((x.get() + distance) % width) + width) % width) - width);
  };

  useAnimationFrame((_, delta) => {
    const now = motion.current;
    if (!now.visible || drag.current.moved) return;
    const step = Math.min(delta, 50);
    // Ease in and out of a stop rather than freezing.
    const target = playing && !now.held ? SPEED * direction : 0;
    now.speed += (target - now.speed) * (1 - Math.exp(-step / 110));
    now.glide *= Math.exp(-step / 260);
    const velocity = now.speed + (Math.abs(now.glide) > 4 ? now.glide : 0);
    if (Math.abs(velocity) > 0.5) shift((velocity * step) / 1000);
  });

  const onPointerDown = (event: PointerEvent) => {
    if (event.button !== 0) return;
    motion.current.glide = 0;
    motion.current.held = true;
    drag.current = { id: event.pointerId, startX: event.clientX, lastX: event.clientX, lastTime: event.timeStamp, moved: false };
  };
  const onPointerMove = (event: PointerEvent) => {
    const now = drag.current;
    if (now.id !== event.pointerId) return;
    if (!now.moved && Math.abs(event.clientX - now.startX) < 7) return;
    if (!now.moved) row.current?.setPointerCapture(event.pointerId);
    now.moved = true;
    const distance = event.clientX - now.lastX;
    motion.current.glide = (distance / Math.max(event.timeStamp - now.lastTime, 8)) * 1000;
    now.lastX = event.clientX;
    now.lastTime = event.timeStamp;
    shift(distance);
  };
  const onPointerEnd = (event: PointerEvent) => {
    if (drag.current.id !== event.pointerId) return;
    // A pause before letting go means no throw.
    if (event.timeStamp - drag.current.lastTime > 80) motion.current.glide = 0;
    motion.current.held = event.pointerType === 'mouse' && Boolean(row.current?.matches(':hover'));
    drag.current.id = -1;
    // The click that ends a drag still has to be swallowed, so `moved` clears after it.
    window.setTimeout(() => (drag.current.moved = false));
  };
  const onClickCapture = (event: MouseEvent) => {
    if (!drag.current.moved) return;
    event.preventDefault();
    event.stopPropagation();
  };
  const onFocus = (event: FocusEvent<HTMLElement>) => {
    if (!event.target.matches(':focus-visible')) return;
    motion.current.held = true;
    motion.current.speed = 0;
    motion.current.glide = 0;
    const box = event.target.getBoundingClientRect();
    const margin = Math.min(64, (window.innerWidth - box.width) / 2);
    if (box.left >= margin && box.right <= window.innerWidth - margin) return;
    // Set directly: wrapping would bring the other copy of the panel into view instead.
    x.set(Math.min(0, x.get() + margin - box.left));
  };

  const repeats = Math.ceil(MIN_PANELS / projects.length);
  return (
    <div
      ref={row}
      // Clipped, not hidden: a hidden box could still be scrolled by focus and lose the loop.
      className="cursor-grab touch-pan-y overflow-x-clip select-none active:cursor-grabbing"
      onPointerEnter={(event) => event.pointerType === 'mouse' && (motion.current.held = true)}
      onPointerLeave={(event) => event.pointerType === 'mouse' && drag.current.id === -1 && (motion.current.held = false)}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerEnd}
      onPointerCancel={onPointerEnd}
      onClickCapture={onClickCapture}
      onDragStart={(event) => event.preventDefault()}
      onFocus={onFocus}
      onBlur={() => (motion.current.held = Boolean(row.current?.matches(':hover')))}
    >
      <m.div style={{ x }} className="flex w-max will-change-transform">
        {[0, 1].map((copy) => (
          <ul key={copy} ref={copy === 0 ? loop : undefined} aria-hidden={copy === 1 || undefined} className="flex">
            {Array.from({ length: repeats }, (_, round) =>
              projects.map((project) => {
                // Only the first appearance is offered to keyboards and screen readers.
                const repeat = copy === 1 || round > 0;
                return (
                  <li
                    key={`${round}-${project.id}`}
                    aria-hidden={repeat || undefined}
                    className="w-[clamp(17.5rem,34vw,31rem)] shrink-0 pr-4 sm:pr-5"
                  >
                    <ProjectCard project={project} panel preload={near} tabIndex={repeat ? -1 : undefined} />
                  </li>
                );
              }),
            )}
          </ul>
        ))}
      </m.div>
    </div>
  );
}
