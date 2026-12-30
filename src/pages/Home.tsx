import { ArrowUpRight } from 'lucide-react';
import { m } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Constellation } from '../components/background/Constellation';
import { ClosingCta } from '../components/ClosingCta';
import { Expertise } from '../components/Expertise';
import { SectionRail } from '../components/layout/SectionRail';
import { ProjectCard, ProjectCardSkeleton, projectLayout } from '../components/ProjectCard';
import { Seo } from '../components/Seo';
import { useSocials } from '../components/SocialLinks';
import { Button } from '../components/ui/Button';
import { Picture } from '../components/ui/Picture';
import { Prose } from '../components/ui/Prose';
import { Reveal } from '../components/ui/Reveal';
import { EmptyState, ErrorState } from '../components/ui/States';
import { useSite } from '../context/site';
import { fetchProjects, fetchServices } from '../lib/data';
import { siteOrigin } from '../lib/env';
import { formatPrice } from '../lib/format';
import { useResource } from '../lib/resource';

const SECTIONS = [
  { id: 'intro', label: 'Intro' },
  { id: 'work', label: 'Selected work' },
  { id: 'expertise', label: 'Expertise' },
  { id: 'about', label: 'About' },
  { id: 'services', label: 'Services' },
  { id: 'talk', label: 'Start a conversation' },
];
const EASE = [0.16, 1, 0.3, 1] as const;

export default function Home() {
  const { profile } = useSite();
  const socials = useSocials();
  return (
    <>
      <Seo
        jsonLd={{
          '@context': 'https://schema.org',
          '@type': 'Person',
          name: profile.full_name,
          jobTitle: profile.headline,
          url: siteOrigin(),
          ...(profile.profile_image && { image: profile.profile_image }),
          ...(profile.location && { address: { '@type': 'PostalAddress', addressCountry: profile.location } }),
          ...(socials.length > 0 && { sameAs: socials.map((s) => s.url) }),
        }}
      />
      <SectionRail sections={SECTIONS} />
      <Hero />
      <SelectedWork />
      <section id="expertise" className="border-t border-line bg-panel/60">
        <div className="shell section-y">
          <Reveal className="mb-14 grid gap-6 lg:grid-cols-2 lg:items-end">
            <h2 className="text-title">Build it well. Then try to break it.</h2>
            <p className="max-w-lg text-lead text-mute lg:justify-self-end">
              Software, security and infrastructure inform each other. I work across all three, so each one gets better.
            </p>
          </Reveal>
          <Expertise />
        </div>
      </section>
      <AboutPreview />
      <ServicesPreview />
      <ClosingCta id="talk" />
    </>
  );
}

function Hero() {
  const { settings, profile } = useSite();
  const { hero } = settings;
  const rise = (order: number) => ({
    initial: { opacity: 0, y: 26 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.95, delay: 0.08 + order * 0.08, ease: EASE },
  });
  return (
    <section id="intro" className="relative isolate flex min-h-svh flex-col overflow-hidden">
      <Constellation className="absolute inset-0 -z-10 size-full" />
      <div className="shell flex flex-1 flex-col justify-end pt-32 pb-12 lg:justify-center lg:pt-28 lg:pb-20">
        <m.p {...rise(0)} className="tech mb-7 uppercase">
          {hero.eyebrow}
        </m.p>
        <h1 className="text-hero">
          {hero.heading.map((line, i) => (
            // The clip gives each line an edge to rise from; the padding keeps descenders visible.
            <span key={i} className="-mb-[0.14em] block overflow-hidden pb-[0.14em]">
              <m.span
                className="block"
                initial={{ y: '105%' }}
                animate={{ y: 0 }}
                transition={{ duration: 1.1, delay: 0.1 + i * 0.09, ease: EASE }}
              >
                {line}
              </m.span>
            </span>
          ))}
        </h1>
        <m.p {...rise(4)} className="mt-8 max-w-xl text-lead text-[#b6bdc8]">
          {hero.description}
        </m.p>
        <m.div {...rise(5)} className="mt-10 flex flex-col gap-3 sm:flex-row sm:gap-4">
          <Button to="/projects" arrow magnetic>
            Explore My Work
          </Button>
          <Button to="/book" variant="outline" magnetic className="bg-ink/60">
            Let's Work Together
          </Button>
        </m.div>
      </div>
      <m.div {...rise(7)} className="shell flex items-center justify-between gap-6 pb-8">
        <p className="flex items-center gap-3 text-sm text-mute">
          {profile.availability_status && (
            <>
              <span className="live-dot" aria-hidden />
              {profile.availability_status}
            </>
          )}
        </p>
        <a href="#work" className="group hidden items-center gap-4 text-sm text-mute transition-colors hover:text-fg sm:flex">
          Scroll
          <span aria-hidden className="scroll-cue relative block h-10 w-px overflow-hidden bg-line-strong" />
        </a>
      </m.div>
    </section>
  );
}

function SelectedWork() {
  const { data, error, reload } = useResource('projects', fetchProjects);
  const featured = data?.filter((p) => p.featured).slice(0, 5);
  return (
    <section id="work" className="shell section-y">
      <Reveal className="mb-12 flex flex-wrap items-end justify-between gap-6 lg:mb-16">
        <h2 className="text-title">Selected work</h2>
        <Link to="/projects" className="group flex items-center gap-2 py-2">
          <span className="link-line">All projects</span>
          <ArrowUpRight className="size-4 text-accent" aria-hidden />
        </Link>
      </Reveal>
      {error ? (
        <ErrorState title="The projects did not load." onRetry={reload} />
      ) : featured?.length === 0 ? (
        <EmptyState title="New work is on its way.">Featured projects will appear here once they are published.</EmptyState>
      ) : (
        <div className="grid gap-x-10 gap-y-16 lg:grid-cols-12 lg:gap-y-28">
          {featured
            ? featured.map((project, i) => {
                const { shape, span } = projectLayout(i, featured.length);
                return (
                  <div key={project.id} className={span}>
                    <ProjectCard project={project} shape={shape} />
                  </div>
                );
              })
            : [0, 1, 2].map((i) => {
                const { shape, span } = projectLayout(i, 3);
                return (
                  <div key={i} className={span}>
                    <ProjectCardSkeleton shape={shape} />
                  </div>
                );
              })}
        </div>
      )}
    </section>
  );
}

function AboutPreview() {
  const { profile, settings } = useSite();
  return (
    <section id="about" className="shell section-y">
      <div className={`grid gap-12 ${profile.profile_image ? 'lg:grid-cols-[1fr_1.6fr] lg:gap-20' : ''}`}>
        {profile.profile_image && (
          <Reveal className="relative aspect-[4/5] overflow-hidden rounded-md bg-card">
            <Picture
              src={profile.profile_image}
              alt={`Portrait of ${profile.full_name}`}
              sizes="(min-width: 1024px) 35vw, 100vw"
              className="absolute inset-0 size-full object-cover"
            />
          </Reveal>
        )}
        <Reveal className="self-center">
          <p className="max-w-5xl font-display text-[clamp(1.75rem,3.9vw,3.5rem)] leading-[1.12] tracking-[-0.03em]">
            {settings.about.statement}
          </p>
          <div className="mt-12 grid gap-8 md:grid-cols-[1.5fr_1fr] md:items-end">
            <Prose text={profile.biography} className="max-w-xl text-lead text-mute" />
            <Link to="/about" className="group flex items-center gap-2 py-2 md:justify-self-end">
              <span className="link-line">More about me</span>
              <ArrowUpRight className="size-4 text-accent" aria-hidden />
            </Link>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

function ServicesPreview() {
  const { data, error, reload } = useResource('services', fetchServices);
  if (data?.length === 0) return <span id="services" />;
  return (
    <section id="services" className="border-t border-line bg-panel/60">
      <div className="shell section-y grid gap-12 lg:grid-cols-[1fr_1.7fr] lg:gap-20">
        <Reveal className="lg:sticky lg:top-32 lg:self-start">
          <h2 className="text-title">Ways we can work together</h2>
          <p className="mt-6 max-w-sm text-lead text-mute">Pick a service to start an inquiry. It takes a couple of minutes.</p>
          <Button to="/services" variant="outline" arrow className="mt-8">
            Compare services
          </Button>
        </Reveal>
        {error ? (
          <ErrorState title="The services did not load." onRetry={reload} />
        ) : (
          <ul className="border-t border-line">
            {data
              ? data.slice(0, 7).map((service) => (
                  <li key={service.id} className="border-b border-line">
                    <Link
                      to={`/book?service=${service.slug}`}
                      aria-label={`Book ${service.name}`}
                      className="group relative flex items-center justify-between gap-6 py-6 transition-[padding] duration-500 ease-out-expo hover:pl-5"
                    >
                      <span
                        aria-hidden
                        className="absolute inset-y-0 left-0 w-0.5 origin-top scale-y-0 bg-accent transition-transform duration-500 ease-out-expo group-hover:scale-y-100"
                      />
                      <span className="font-display text-[1.35rem] leading-tight tracking-tight sm:text-2xl">{service.name}</span>
                      <span className="flex shrink-0 items-center gap-5">
                        {service.starting_price !== null && (
                          <span className="tech hidden text-mute sm:block">
                            from {formatPrice(service.starting_price, service.currency)}
                          </span>
                        )}
                        <ArrowUpRight
                          className="size-5 text-mute transition duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-accent"
                          aria-hidden
                        />
                      </span>
                    </Link>
                  </li>
                ))
              : Array.from({ length: 6 }, (_, i) => <li key={i} className="skeleton my-4 h-12" />)}
          </ul>
        )}
      </div>
    </section>
  );
}
