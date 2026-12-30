import { ArrowUpRight } from 'lucide-react';
import { m } from 'framer-motion';
import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { Link } from 'react-router-dom';
import { useMedia } from '../lib/media';
import type { Project } from '../lib/types';
import { ProjectCard, ProjectMeta, ProjectPhoto, trackPointer } from './ProjectCard';
import { Reveal } from './ui/Reveal';

const EASE = [0.16, 1, 0.3, 1] as const;
const CAN_HOVER = '(min-width: 1024px) and (hover: hover)';

type Props = { projects: Project[]; heading?: 'h2' | 'h3' };

/**
 * With a mouse: a list of names where the hovered one opens its short bio,
 * beside a stage that shows its cover. On touch screens: covers that open their bio on scroll.
 */
export function ProjectShowcase(props: Props) {
  const canHover = useMedia(CAN_HOVER);
  if (canHover) return <Index {...props} />;
  return (
    <div className="grid gap-5 md:grid-cols-2">
      {props.projects.map((project) => (
        <ProjectCard key={project.id} project={project} heading={props.heading} />
      ))}
    </div>
  );
}

function Index({ projects, heading: Heading = 'h3' }: Props) {
  // The previous cover stays underneath while the next one wipes over it.
  const [view, setView] = useState({ active: 0, previous: -1, turn: 0 });
  const show = (index: number) =>
    setView((now) => (now.active === index ? now : { active: index, previous: now.active, turn: now.turn + 1 }));

  // Heading right, towards the photo, can cross other rows. Those only open if the pointer settles there.
  const settle = useRef(0);
  const cancel = () => window.clearTimeout(settle.current);
  useEffect(() => cancel, []);
  const point = (event: PointerEvent, index: number) => {
    cancel();
    if (event.movementX > Math.abs(event.movementY) * 0.4) settle.current = window.setTimeout(() => show(index), 180);
    else show(index);
  };

  const current = projects[view.active] ?? projects[0];
  if (!current) return null;
  const upward = view.active > view.previous;
  const layers = [
    { project: projects[view.previous], turn: view.turn - 1 },
    { project: current, turn: view.turn },
  ];

  return (
    <div className="grid grid-cols-[1fr_1.1fr] items-start gap-x-14 xl:gap-x-20">
      <ul className="border-t border-line" onPointerLeave={cancel}>
        {projects.map((project, i) => {
          const active = project === current;
          return (
            <li key={project.id} className="border-b border-line">
              <Link
                to={`/projects/${project.slug}`}
                onPointerMove={(event) => point(event, i)}
                onFocus={() => show(i)}
                className="relative block py-6"
              >
                <span
                  aria-hidden
                  className={`absolute inset-y-0 left-0 w-0.5 bg-accent transition-transform duration-500 ease-out-expo ${active ? 'scale-y-100' : 'scale-y-0'}`}
                />
                <div className={`space-y-2.5 transition-transform duration-500 ease-out-expo ${active ? 'translate-x-6' : ''}`}>
                  <Heading className={`pr-6 text-heading transition-colors duration-300 ${active ? 'text-fg' : 'text-mute'}`}>
                    {project.title}
                  </Heading>
                  {/* The bio takes the place of the category. Sharing a cell keeps the row from moving under the pointer. */}
                  <div className="grid pr-6 *:col-start-1 *:row-start-1 *:transition *:duration-500 *:ease-out-expo">
                    <div className={active ? 'invisible -translate-y-2 opacity-0' : ''}>
                      <ProjectMeta project={project} />
                    </div>
                    <p className={`max-w-md ${active ? '' : 'invisible translate-y-3 opacity-0'}`}>{project.short_description}</p>
                  </div>
                </div>
              </Link>
            </li>
          );
        })}
      </ul>

      {/* Repeats the active row for the eye, so keyboards and screen readers skip it. */}
      <Reveal className="sticky top-28">
        <Link to={`/projects/${current.slug}`} tabIndex={-1} aria-hidden className="group block">
          <div
            onPointerMove={trackPointer}
            className="edge-light relative aspect-[4/3] max-h-[calc(100svh-14rem)] w-full overflow-hidden rounded-md bg-card"
          >
            {layers.map(
              ({ project, turn }) =>
                project && (
                  <m.div
                    key={turn}
                    className="absolute inset-0"
                    initial={turn === 0 ? false : { clipPath: upward ? 'inset(100% 0% 0% 0%)' : 'inset(0% 0% 100% 0%)' }}
                    animate={{ clipPath: 'inset(0% 0% 0% 0%)' }}
                    transition={{ duration: 0.75, ease: EASE }}
                  >
                    <m.div
                      className="absolute inset-0"
                      initial={turn === 0 ? false : { scale: 1.12 }}
                      animate={{ scale: 1 }}
                      transition={{ duration: 1.1, ease: EASE }}
                    >
                      <ProjectPhoto project={project} sizes="50vw" />
                    </m.div>
                  </m.div>
                ),
            )}
          </div>
          <div className="mt-5 flex items-start justify-between gap-8">
            <div className="space-y-1.5">
              <ProjectMeta project={current} />
              <p className="tech">{current.technologies.slice(0, 4).join(' / ')}</p>
            </div>
            <span className="inline-flex shrink-0 items-center gap-2 font-medium">
              <span className="link-line">See the full project</span>
              <ArrowUpRight className="size-4 text-accent transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </span>
          </div>
        </Link>
      </Reveal>
    </div>
  );
}

export function ProjectShowcaseSkeleton() {
  return (
    <div aria-hidden className="grid items-start gap-x-14 gap-y-5 lg:grid-cols-[1fr_1.1fr] xl:gap-x-20">
      <div className="space-y-5 max-lg:hidden">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="skeleton h-24" />
        ))}
      </div>
      <div className="skeleton aspect-[4/5] sm:aspect-[4/3]" />
    </div>
  );
}
