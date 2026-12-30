import { m } from 'framer-motion';
import type { ReactNode } from 'react';

const EASE = [0.16, 1, 0.3, 1] as const;

export function PageHeader({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <header className="shell pt-36 pb-14 sm:pt-48 sm:pb-20">
      <m.h1
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.95, ease: EASE }}
        className="max-w-5xl text-[clamp(2.5rem,6vw,5.25rem)] leading-[1] tracking-[-0.045em]"
      >
        {title}
      </m.h1>
      {children && (
        <m.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.12, ease: EASE }}
          className="mt-7 max-w-xl text-lead text-mute"
        >
          {children}
        </m.div>
      )}
    </header>
  );
}
