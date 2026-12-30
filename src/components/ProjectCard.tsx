import { ArrowUpRight } from 'lucide-react';
import type { PointerEvent } from 'react';
import { Link } from 'react-router-dom';
import { CATEGORIES, labelOf, PROJECT_STATUSES, type Project } from '../lib/types';
import { ProjectArt } from './ProjectArt';
import { Picture } from './ui/Picture';
import { RevealImage } from './ui/Reveal';

export function ProjectCover({
  project,
  sizes,
  eager,
  className = '',
}: {
  project: Project;
  sizes?: string;
  eager?: boolean;
  className?: string;
}) {
  const fill = `absolute inset-0 size-full object-cover ${className}`;
  return project.thumbnail_url ? (
    <Picture src={project.thumbnail_url} alt={project.thumbnail_alt} sizes={sizes} eager={eager} className={fill} />
  ) : (
    <ProjectArt slug={project.slug} className={fill} />
  );
}

export function ProjectMeta({ project }: { project: Project }) {
  const status = labelOf(PROJECT_STATUSES, project.status);
  return (
    <p className="tech flex flex-wrap items-center gap-x-3 gap-y-1 text-mute">
      <span>{labelOf(CATEGORIES, project.category)}</span>
      {status && (
        <>
          <span aria-hidden className="h-3 w-px bg-line-strong" />
          <span className={project.status === 'in_progress' ? 'text-accent' : ''}>{status}</span>
        </>
      )}
    </p>
  );
}

/** Feeds the pointer position to `.edge-light` and the slight cover parallax. */
export function trackPointer(event: PointerEvent<HTMLElement>) {
  if (event.pointerType !== 'mouse') return;
  const node = event.currentTarget;
  const box = node.getBoundingClientRect();
  const x = event.clientX - box.left;
  const y = event.clientY - box.top;
  node.style.setProperty('--px', `${x}px`);
  node.style.setProperty('--py', `${y}px`);
  node.style.setProperty('--shift-x', `${(x / box.width - 0.5) * -14}px`);
  node.style.setProperty('--shift-y', `${(y / box.height - 0.5) * -14}px`);
}

type Shape = 'lead' | 'tall' | 'wide' | 'standard';
const RATIO: Record<Shape, string> = {
  lead: 'aspect-[4/3] sm:aspect-[16/10] lg:aspect-[21/10]',
  tall: 'aspect-[4/3] lg:aspect-[5/6]',
  wide: 'aspect-[4/3] sm:aspect-[16/10]',
  standard: 'aspect-[4/3]',
};

export function ProjectCard({
  project,
  shape = 'standard',
  sizes = '(min-width: 1024px) 50vw, 100vw',
  heading: Heading = 'h3',
}: {
  project: Project;
  shape?: Shape;
  sizes?: string;
  heading?: 'h2' | 'h3';
}) {
  const lead = shape === 'lead';
  return (
    <Link to={`/projects/${project.slug}`} className="group block rounded-md">
      <RevealImage>
        <div
          onPointerMove={trackPointer}
          className={`edge-light relative overflow-hidden rounded-md bg-card transition-shadow duration-500 group-hover:shadow-lift ${RATIO[shape]}`}
        >
          <div className="absolute -inset-2 transition-transform duration-700 ease-out-expo group-hover:scale-[1.035] motion-safe:group-hover:translate-x-[var(--shift-x,0)] motion-safe:group-hover:translate-y-[var(--shift-y,0)]">
            <ProjectCover project={project} sizes={lead ? '100vw' : sizes} />
          </div>
          <span
            aria-hidden
            className="absolute right-3 bottom-3 z-[3] flex h-10 items-center gap-2 rounded-md bg-ink px-3 text-sm sm:right-4 sm:bottom-4 sm:h-11 sm:px-4 font-medium transition-colors duration-300 group-hover:bg-accent group-hover:text-ink"
          >
            <span className="max-sm:hidden">View project</span>
            <ArrowUpRight className="size-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </span>
        </div>
      </RevealImage>
      <div className={`mt-6 ${lead ? 'grid gap-x-12 gap-y-3 lg:grid-cols-[1.3fr_1fr]' : 'space-y-3'}`}>
        <div className="space-y-3">
          <ProjectMeta project={project} />
          <Heading className={lead ? 'text-title' : 'text-heading'}>{project.title}</Heading>
        </div>
        <div className={lead ? 'lg:pt-9' : ''}>
          <p className={`max-w-xl text-mute ${lead ? 'text-lead' : ''}`}>{project.short_description}</p>
          {project.technologies.length > 0 && (
            <p className="tech mt-4 text-fg/80">{project.technologies.slice(0, 5).join(' / ')}</p>
          )}
        </div>
      </div>
    </Link>
  );
}

export function ProjectCardSkeleton({ shape = 'standard' }: { shape?: Shape }) {
  return (
    <div aria-hidden>
      <div className={`skeleton ${RATIO[shape]}`} />
      <div className="skeleton mt-6 h-4 w-36" />
      <div className="skeleton mt-4 h-9 max-w-sm" />
    </div>
  );
}

/** Editorial rhythm for a list: one lead, then pairs whose wide side alternates. */
export function projectLayout(index: number, total: number): { shape: Shape; span: string } {
  if (index === 0) return { shape: 'lead', span: 'lg:col-span-12' };
  const rest = index - 1;
  // A single project left on the last row takes the full width.
  if (rest % 2 === 0 && index === total - 1) return { shape: 'lead', span: 'lg:col-span-12' };
  const wideFirst = Math.floor(rest / 2) % 2 === 0;
  const wide = (rest % 2 === 0) === wideFirst;
  return wide
    ? { shape: 'wide', span: 'lg:col-span-7' }
    : { shape: 'standard', span: `lg:col-span-5 ${wideFirst ? 'lg:mt-32' : ''}` };
}
