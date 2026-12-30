import { useSearchParams } from 'react-router-dom';
import { ClosingCta } from '../components/ClosingCta';
import { PageHeader } from '../components/PageHeader';
import { ProjectCard, ProjectCardSkeleton, projectLayout } from '../components/ProjectCard';
import { Seo } from '../components/Seo';
import { Button } from '../components/ui/Button';
import { EmptyState, ErrorState } from '../components/ui/States';
import { fetchProjects } from '../lib/data';
import { useResource } from '../lib/resource';
import { CATEGORIES, labelOf } from '../lib/types';

export default function Projects() {
  const { data, error, reload } = useResource('projects', fetchProjects);
  const [params, setParams] = useSearchParams();
  const requested = params.get('category') ?? '';
  const category = CATEGORIES.some((c) => c.value === requested) ? requested : '';
  const shown = data?.filter((project) => !category || project.category === category);
  const count = (value: string) => data?.filter((p) => !value || p.category === value).length;

  return (
    <>
      <Seo
        title="Projects"
        description="Software, web platforms, cybersecurity and local AI projects by Dickson Emmanuel."
      />
      <PageHeader title="Projects">Platforms, tools and research I have been working on.</PageHeader>

      <section className="shell pb-[clamp(5rem,11vw,9.5rem)]">
        {error ? (
          <ErrorState title="The projects did not load." onRetry={reload} />
        ) : (
          <>
            <div
              role="group"
              aria-label="Filter by category"
              className="mb-12 flex gap-x-7 border-b border-line max-lg:-mx-[clamp(1.25rem,4.5vw,4rem)] max-lg:overflow-x-auto max-lg:px-[clamp(1.25rem,4.5vw,4rem)] lg:mb-16"
            >
              {[{ value: '', label: 'All Projects' }, ...CATEGORIES].map((option) => (
                <button
                  key={option.value}
                  type="button"
                  aria-pressed={category === option.value}
                  onClick={() => setParams(option.value ? { category: option.value } : {}, { replace: true, preventScrollReset: true })}
                  className="flex min-h-12 shrink-0 items-center gap-2 border-b-2 border-transparent text-mute transition-colors hover:text-fg aria-pressed:border-accent aria-pressed:text-fg"
                >
                  {option.label}
                  {data && <span className="tech text-mute">{count(option.value)}</span>}
                </button>
              ))}
            </div>
            <p role="status" className="sr-only">
              {shown ? `${shown.length} projects shown` : 'Loading projects'}
            </p>
            {shown?.length === 0 ? (
              <EmptyState
                title={category ? `Nothing published under ${labelOf(CATEGORIES, category)} yet.` : 'No projects are published yet.'}
                action={
                  category && (
                    <Button variant="outline" size="sm" onClick={() => setParams({}, { replace: true })}>
                      Show all projects
                    </Button>
                  )
                }
              />
            ) : (
              <div className="grid gap-x-10 gap-y-16 lg:grid-cols-12 lg:gap-y-28">
                {shown
                  ? shown.map((project, i) => {
                      const { shape, span } = projectLayout(i, shown.length);
                      return (
                        <div key={`${category}-${project.id}`} className={span}>
                          <ProjectCard project={project} shape={shape} heading="h2" />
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
          </>
        )}
      </section>
      <ClosingCta />
    </>
  );
}
