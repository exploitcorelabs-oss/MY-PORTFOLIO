import { ArrowUpRight } from 'lucide-react';
import { m } from 'framer-motion';
import { useState, type PointerEvent } from 'react';
import { Link } from 'react-router-dom';
import { CONCEPT_PHOTOS } from '../content/concept-photos';
import { useMedia } from '../lib/media';
import { CATEGORIES, labelOf, PROJECT_STATUSES, type Project } from '../lib/types';
import { ProjectArt } from './ProjectArt';
import { Picture } from './ui/Picture';

export function ProjectCover({
  project,
  sizes,
  eager,
  preload,
  className = '',
}: {
  project: Project;
  sizes?: string;
  eager?: boolean;
  preload?: boolean;
  className?: string;
}) {
  const fill = `absolute inset-0 size-full object-cover ${className}`;
  const sample = CONCEPT_PHOTOS[project.slug];
  if (project.thumbnail_url) {
    return (
      <Picture src={project.thumbnail_url} alt={project.thumbnail_alt} sizes={sizes} eager={eager} preload={preload} className={`${fill} object-top`} />
    );
  }
  if (sample) return <Picture src={sample.url} alt={sample.alt} sizes={sizes} eager={eager} preload={preload} className={fill} />;
  return <ProjectArt slug={project.slug} className={fill} />;
}

/**
 * The hover effect every project photo shares, whatever image is uploaded: it
 * zooms and follows the pointer, which lights it while the rest dims to grey.
 * Goes inside an `.edge-light` box that calls `trackPointer`.
 */
export function ProjectPhoto(props: { project: Project; sizes?: string; eager?: boolean; preload?: boolean }) {
  return (
    <>
      <div className="photo-zoom">
        <ProjectCover {...props} />
      </div>
      <div aria-hidden className="photo-spotlight" />
    </>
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

/** A cover with its title. The short bio opens on hover and focus, or on touch screens once it is mid-screen (not in the moving rows). */
export function ProjectCard({
  project,
  heading: Heading = 'h3',
  panel = false,
  preload,
  tabIndex,
}: {
  project: Project;
  heading?: 'h2' | 'h3';
  /** The smaller size used in the moving rows. */
  panel?: boolean;
  preload?: boolean;
  tabIndex?: number;
}) {
  const canHover = useMedia('(hover: hover)');
  const [centred, setCentred] = useState(false);
  const open = !canHover && centred && !panel;
  return (
    <m.div
      onViewportEnter={() => setCentred(true)}
      onViewportLeave={() => setCentred(false)}
      viewport={{ margin: '-42% 0px -42% 0px' }}
    >
      <Link
        to={`/projects/${project.slug}`}
        tabIndex={tabIndex}
        draggable={false}
        onPointerMove={trackPointer}
        className={`edge-light group relative block overflow-hidden rounded-md bg-card ${
          panel ? 'aspect-square sm:aspect-[4/3]' : 'aspect-[4/5] sm:aspect-[4/3]'
        }`}
      >
        <ProjectPhoto project={project} preload={preload} sizes={panel ? '(min-width: 768px) 34vw, 70vw' : '(min-width: 768px) 50vw, 100vw'} />
        <div className="absolute inset-x-0 bottom-0 bg-ink/90 px-5 pt-1 pb-5 before:absolute before:inset-x-0 before:bottom-full before:h-24 before:bg-linear-to-t before:from-ink/90 before:to-transparent sm:px-7 sm:pb-7">
          <ProjectMeta project={project} />
          <Heading className={`mt-2 ${panel ? 'text-2xl leading-tight tracking-tight' : 'text-heading'}`}>{project.title}</Heading>
          <div
            className={`grid transition-[grid-template-rows,opacity] duration-500 ease-out-expo group-hover:grid-rows-[1fr] group-hover:opacity-100 group-focus-visible:grid-rows-[1fr] group-focus-visible:opacity-100 ${
              open ? 'grid-rows-[1fr]' : 'grid-rows-[0fr] opacity-0'
            }`}
          >
            <div className="overflow-hidden">
              <p className="pt-3">{project.short_description}</p>
              <span aria-hidden className="mt-3 flex items-center gap-2 text-sm font-medium">
                See the full project <ArrowUpRight className="size-4 text-accent" />
              </span>
            </div>
          </div>
        </div>
      </Link>
    </m.div>
  );
}
