import { ArrowLeft, BookOpen, ExternalLink } from 'lucide-react';
import type { ReactNode } from 'react';
import { Link, useParams } from 'react-router-dom';
import { BrandIcon } from '../components/BrandIcon';
import { ClosingCta } from '../components/ClosingCta';
import { Gallery } from '../components/Gallery';
import { PageHeader } from '../components/PageHeader';
import { ProjectCard, ProjectPhoto, trackPointer } from '../components/ProjectCard';
import { Seo } from '../components/Seo';
import { Button } from '../components/ui/Button';
import { Prose } from '../components/ui/Prose';
import { Reveal, RevealImage } from '../components/ui/Reveal';
import { ErrorState, PageLoader } from '../components/ui/States';
import { useSite } from '../context/site';
import { fetchProjects } from '../lib/data';
import { siteOrigin } from '../lib/env';
import { formatDate, safeUrl } from '../lib/format';
import { useResource } from '../lib/resource';
import { CATEGORIES, labelOf, PROJECT_STATUSES, type Project } from '../lib/types';
import NotFound from './NotFound';

export default function ProjectDetail() {
  const { slug } = useParams();
  const { data, error, reload } = useResource('projects', fetchProjects);
  if (error) {
    return (
      <div className="shell pt-40 pb-32">
        <ErrorState title="This project did not load." onRetry={reload} />
      </div>
    );
  }
  if (!data) return <PageLoader />;
  const project = data.find((p) => p.slug === slug);
  return project ? <Detail project={project} all={data} /> : <NotFound what="project" />;
}

/** Same category first, then the rest in their usual order. */
function related(project: Project, all: Project[]) {
  const others = all.filter((p) => p.id !== project.id);
  return [
    ...others.filter((p) => p.category === project.category),
    ...others.filter((p) => p.category !== project.category),
  ].slice(0, 2);
}

function Detail({ project, all }: { project: Project; all: Project[] }) {
  const { profile } = useSite();
  const links = [
    { url: safeUrl(project.live_url), label: 'Visit live site', icon: <ExternalLink className="size-4" aria-hidden /> },
    { url: safeUrl(project.github_url), label: 'View on GitHub', icon: <BrandIcon name="github" className="size-4" /> },
    { url: safeUrl(project.documentation_url), label: 'Read documentation', icon: <BookOpen className="size-4" aria-hidden /> },
  ].filter((link) => link.url);
  const others = related(project, all);
  const status = labelOf(PROJECT_STATUSES, project.status);

  return (
    <article>
      <Seo
        title={project.title}
        description={project.short_description}
        image={project.thumbnail_url}
        type="article"
        jsonLd={{
          '@context': 'https://schema.org',
          '@type': 'CreativeWork',
          name: project.title,
          description: project.short_description,
          url: `${siteOrigin()}/projects/${project.slug}`,
          creator: { '@type': 'Person', name: profile.full_name },
          ...(project.technologies.length > 0 && { keywords: project.technologies.join(', ') }),
        }}
      />
      <div className="shell relative">
        <Link to="/projects" className="group absolute top-24 flex items-center gap-2 py-2 text-mute hover:text-fg sm:top-32">
          <ArrowLeft className="size-4 transition-transform group-hover:-translate-x-1" aria-hidden />
          All projects
        </Link>
      </div>
      <PageHeader title={project.title}>{project.short_description}</PageHeader>

      <div className="shell">
        <RevealImage>
          <div
            onPointerMove={trackPointer}
            className="edge-light aspect-[4/3] overflow-hidden rounded-md bg-card sm:aspect-[21/10]"
          >
            <ProjectPhoto project={project} sizes="100vw" eager />
          </div>
        </RevealImage>
      </div>

      <div className="shell grid gap-14 pt-16 pb-[clamp(5rem,10vw,8.5rem)] lg:grid-cols-[1fr_2.3fr] lg:gap-20 lg:pt-24">
        <aside className="lg:sticky lg:top-32 lg:self-start">
          <dl className="grid grid-cols-2 gap-6 lg:grid-cols-1">
            <Fact label="Category">
              <Link to={`/projects?category=${project.category}`} className="link-line">
                {labelOf(CATEGORIES, project.category)}
              </Link>
            </Fact>
            {status && <Fact label="Status">{status}</Fact>}
            {project.published_at && <Fact label="Published here">{formatDate(project.published_at)}</Fact>}
            {project.technologies.length > 0 && (
              <Fact label="Technology" wide>
                <ul className="tech space-y-1.5">
                  {project.technologies.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </Fact>
            )}
          </dl>
          {links.length > 0 && (
            <div className="mt-9 flex flex-col gap-3 sm:flex-row lg:flex-col">
              {links.map((link, i) => (
                <Button key={link.label} href={link.url!} variant={i === 0 ? 'primary' : 'outline'} size="sm">
                  {link.icon}
                  {link.label}
                </Button>
              ))}
            </div>
          )}
        </aside>

        <div className="space-y-16 lg:space-y-20">
          <Section title="Overview" text={project.full_description} lead />
          <Section title="The problem" text={project.problem} />
          <Section title="The solution" text={project.solution} />
          <Section title="Technical implementation" text={project.implementation} />
          {project.gallery.length > 0 && (
            <section>
              <h2 className="mb-8 text-heading">Screenshots</h2>
              <Gallery images={project.gallery} title={project.title} />
            </section>
          )}
          <Section title="Challenges and lessons" text={project.challenges} />
          {project.updates.length > 0 && (
            <section>
              <h2 className="mb-8 text-heading">Development updates</h2>
              <ol className="border-t border-line">
                {project.updates.map((update, i) => (
                  <li key={i} className="grid gap-2 border-b border-line py-6 sm:grid-cols-[10rem_1fr] sm:gap-6">
                    <p className="tech pt-1 text-mute">{update.date && formatDate(update.date)}</p>
                    <div>
                      <h3 className="text-lg tracking-tight">{update.title}</h3>
                      {update.body && <Prose text={update.body} className="mt-2 text-mute" />}
                    </div>
                  </li>
                ))}
              </ol>
            </section>
          )}
        </div>
      </div>

      {others.length > 0 && (
        <section className="border-t border-line bg-panel/60">
          <div className="shell section-y">
            <h2 className="mb-12 text-title">Related projects</h2>
            <div className="grid gap-5 md:grid-cols-2">
              {others.map((other) => (
                <ProjectCard key={other.id} project={other} />
              ))}
            </div>
          </div>
        </section>
      )}
      <ClosingCta title="Working on something similar?" text="Tell me what you are trying to do and where you are stuck." />
    </article>
  );
}

function Fact({ label, wide, children }: { label: string; wide?: boolean; children: ReactNode }) {
  return (
    <div className={wide ? 'col-span-full' : ''}>
      <dt className="mb-1.5 text-sm text-mute">{label}</dt>
      <dd>{children}</dd>
    </div>
  );
}

function Section({ title, text, lead }: { title: string; text: string; lead?: boolean }) {
  if (!text.trim()) return null;
  return (
    <Reveal>
      <section>
        <h2 className="mb-5 text-heading">{title}</h2>
        <Prose
          text={text}
          className={lead ? 'max-w-3xl text-[clamp(1.15rem,1.7vw,1.5rem)] leading-relaxed text-[#cdd3db]' : 'max-w-2xl text-lead text-mute'}
        />
      </section>
    </Reveal>
  );
}
