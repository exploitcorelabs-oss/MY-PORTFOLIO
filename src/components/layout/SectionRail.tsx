import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';

/** Homepage section markers for wide screens. Shows where you are and jumps between sections. */
export function SectionRail({ sections }: { sections: { id: string; label: string }[] }) {
  const [active, setActive] = useState(sections[0]?.id);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((entry) => entry.isIntersecting && setActive(entry.target.id)),
      { rootMargin: '-45% 0px -50% 0px' },
    );
    sections.forEach(({ id }) => {
      const node = document.getElementById(id);
      if (node) observer.observe(node);
    });
    return () => observer.disconnect();
  }, [sections]);

  return createPortal(
    <nav aria-label="Sections on this page" className="fixed top-1/2 right-3 z-40 hidden -translate-y-1/2 min-[90rem]:block">
      <ul>
        {sections.map(({ id, label }) => (
          <li key={id}>
            <a
              href={`#${id}`}
              onClick={(event) => {
                event.preventDefault();
                document.getElementById(id)?.scrollIntoView();
              }}
              aria-current={active === id || undefined}
              className="group flex h-8 items-center justify-end gap-3 px-2"
            >
              <span className="text-xs text-fg opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
                {label}
              </span>
              <span
                aria-hidden
                className={`h-0.5 transition-all duration-300 ${active === id ? 'w-7 bg-accent' : 'w-4 bg-fg/25 group-hover:bg-fg/60'}`}
              />
            </a>
          </li>
        ))}
      </ul>
    </nav>,
    document.body,
  );
}
