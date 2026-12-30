import { Plus, Star } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ProjectCover } from '../components/ProjectCard';
import { Button } from '../components/ui/Button';
import { CATEGORIES, labelOf, PROJECT_STATUSES, type Project } from '../lib/types';
import { listProjects, saveOrder, saveProject } from './api';
import { useAction, useQuery } from './hooks';
import { LoadError, Loading, MoveButtons, reorder, Title, Toggle } from './ui';

export function ProjectsPage() {
  const { data, error, reload, setData } = useQuery(listProjects);
  const { run, busy } = useAction();

  const patch = async (project: Project, values: Partial<Project>, message: string) => {
    if (await run(() => saveProject(project.id, values), message)) {
      setData((list) => list?.map((p) => (p.id === project.id ? { ...p, ...values } : p)));
    }
  };
  const move = async (from: number, to: number) => {
    const next = reorder(data!, from, to);
    setData(next);
    if (await run(() => saveOrder('projects', next))) setData(next.map((p, i) => ({ ...p, display_order: i + 1 })));
    else reload();
  };

  return (
    <>
      <Title
        action={
          <Button to="/admin/projects/new" size="sm" icon={Plus}>
            New project
          </Button>
        }
      >
        Projects
      </Title>
      {error ? (
        <LoadError message={error} onRetry={reload} />
      ) : !data ? (
        <Loading />
      ) : data.length === 0 ? (
        <p className="border-y border-line py-10 text-mute">No projects yet. Create the first one.</p>
      ) : (
        <ul className="border-t border-line">
          {data.map((project, i) => (
            <li key={project.id} className="flex flex-wrap items-center gap-x-5 gap-y-3 border-b border-line py-4">
              <div className="relative h-14 w-20 shrink-0 overflow-hidden rounded-md bg-card max-sm:hidden">
                <ProjectCover project={project} sizes="80px" />
              </div>
              <div className="min-w-0 flex-1 basis-52">
                <Link to={`/admin/projects/${project.id}`} className="link-line font-medium">
                  {project.title}
                </Link>
                <p className="mt-0.5 text-sm text-mute">
                  {[labelOf(CATEGORIES, project.category), labelOf(PROJECT_STATUSES, project.status)].filter(Boolean).join(', ')}
                </p>
              </div>
              <button
                type="button"
                aria-pressed={project.featured}
                aria-label={`Feature ${project.title} on the homepage`}
                title={project.featured ? 'Featured on the homepage' : 'Not featured'}
                disabled={busy}
                onClick={() => patch(project, { featured: !project.featured }, project.featured ? 'Removed from featured.' : 'Featured on the homepage.')}
                className="flex size-9 items-center justify-center rounded-md hover:bg-fg/[0.06]"
              >
                <Star className={`size-4 ${project.featured ? 'fill-accent text-accent' : 'text-mute'}`} aria-hidden />
              </button>
              <span className="flex w-32 items-center gap-3 text-sm">
                <Toggle
                  hideLabel
                  label={`Publish ${project.title}`}
                  checked={project.published}
                  disabled={busy}
                  onChange={(published) => patch(project, { published }, published ? 'Published.' : 'Moved to drafts.')}
                />
                <span className={project.published ? '' : 'text-mute'}>{project.published ? 'Published' : 'Draft'}</span>
              </span>
              <MoveButtons index={i} total={data.length} name={project.title} disabled={busy} onMove={(to) => move(i, to)} />
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
