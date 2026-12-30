import { m } from 'framer-motion';
import type { ReactNode } from 'react';

const EASE = [0.16, 1, 0.3, 1] as const;

/** Fades and lifts content once, as it scrolls into view. `order` staggers siblings. */
export function Reveal({ children, order = 0, className }: { children: ReactNode; order?: number; className?: string }) {
  return (
    <m.div
      className={className}
      initial={{ opacity: 0, y: 22 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -8% 0px' }}
      transition={{ duration: 0.8, delay: Math.min(order, 6) * 0.07, ease: EASE }}
    >
      {children}
    </m.div>
  );
}

/** Uncovers an image from the bottom edge. */
export function RevealImage({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <m.div
      className={className}
      initial={{ clipPath: 'inset(14% 0% 0% 0%)', opacity: 0 }}
      whileInView={{ clipPath: 'inset(0% 0% 0% 0%)', opacity: 1 }}
      viewport={{ once: true, margin: '0px 0px -6% 0px' }}
      transition={{ duration: 1.1, ease: EASE }}
    >
      {children}
    </m.div>
  );
}
