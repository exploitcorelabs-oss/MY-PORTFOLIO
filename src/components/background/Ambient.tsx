import { useEffect, useRef } from 'react';

/** Fixed page backdrop: technical grid, slow ambient light and a pointer glow. */
export function Ambient() {
  const glow = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = glow.current;
    const allowed = window.matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
    if (!element || !allowed.matches) return;

    const target = { x: window.innerWidth / 2, y: window.innerHeight / 3 };
    const position = { ...target };
    let frame = 0;

    const tick = () => {
      position.x += (target.x - position.x) * 0.09;
      position.y += (target.y - position.y) * 0.09;
      element.style.transform = `translate3d(${position.x}px, ${position.y}px, 0)`;
      const settled = Math.abs(target.x - position.x) + Math.abs(target.y - position.y) < 0.5;
      frame = settled ? 0 : requestAnimationFrame(tick);
    };
    const onMove = (event: PointerEvent) => {
      target.x = event.clientX;
      target.y = event.clientY;
      element.style.opacity = '1';
      if (!frame) frame = requestAnimationFrame(tick);
    };
    const onLeave = () => (element.style.opacity = '0');

    window.addEventListener('pointermove', onMove, { passive: true });
    document.documentElement.addEventListener('pointerleave', onLeave);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('pointermove', onMove);
      document.documentElement.removeEventListener('pointerleave', onLeave);
    };
  }, []);

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-ink">
      <div className="ambient ambient-green" />
      <div className="ambient ambient-cyan" />
      <div className="grid-texture absolute inset-0" />
      <div ref={glow} className="cursor-glow" />
    </div>
  );
}
