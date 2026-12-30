import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowLeft, Plus, Trash2 } from 'lucide-react';
import { Controller, useFieldArray, useForm } from 'react-hook-form';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { z } from 'zod';
import { ProjectArt } from '../components/ProjectArt';
import { Button } from '../components/ui/Button';
import { Field } from '../components/ui/Field';
import { Picture } from '../components/ui/Picture';
import { slugify, todayISO } from '../lib/format';
import { CATEGORIES, PROJECT_STATUSES, type Category, type Project, type ProjectStatus } from '../lib/types';
import { deleteProject, getProject, listProjects, saveProject } from './api';
import { useAction, useQuery, useUnsavedWarning } from './hooks';
import { removeImages } from './images';
import { ConfirmDelete, Group, ImageField, LoadError, Loading, MoveButtons, SaveBar, Title, Toggle, UploadButton } from './ui';

const link = z.string().trim().refine((v) => !v || /^https:\/\/\S+$/i.test(v), 'Enter a full address that starts with https://');

const schema = z.object({
  title: z.string().trim().min(1, 'Enter a title.').max(160, 'Use 160 characters or fewer.'),
  slug: z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'Use lowercase letters, numbers and single hyphens.'),
  short_description: z.string().trim().min(1, 'Enter a short description.').max(300, 'Use 300 characters or fewer.'),
  full_description: z.string().trim(),
  problem: z.string().trim(),
  solution: z.string().trim(),
  implementation: z.string().trim(),
  challenges: z.string().trim(),
  category: z.string(),
  status: z.string(),
  technologies: z.string(),
  thumbnail_url: z.string().nullable(),
  thumbnail_alt: z.string().trim(),
  gallery: z.array(z.object({ url: z.string(), alt: z.string().trim(), caption: z.string().trim() })),
  updates: z.array(z.object({ date: z.string(), title: z.string().trim().min(1, 'Enter a title.'), body: z.string().trim() })),
  github_url: link,
  live_url: link,
  documentation_url: link,
  featured: z.boolean(),
  published: z.boolean(),
  published_at: z.string(),
});
type Values = z.infer<typeof schema>;

const toForm = (p: Project | null): Values => ({
  title: p?.title ?? '',
  slug: p?.slug ?? '',
  short_description: p?.short_description ?? '',
  full_description: p?.full_description ?? '',
  problem: p?.problem ?? '',
  solution: p?.solution ?? '',
  implementation: p?.implementation ?? '',
  challenges: p?.challenges ?? '',
  category: p?.category ?? CATEGORIES[0].value,
  status: p?.status ?? '',
  technologies: p?.technologies.join(', ') ?? '',
  thumbnail_url: p?.thumbnail_url ?? null,
  thumbnail_alt: p?.thumbnail_alt ?? '',
  gallery: p?.gallery ?? [],
  updates: p?.updates ?? [],
  github_url: p?.github_url ?? '',
  live_url: p?.live_url ?? '',
  documentation_url: p?.documentation_url ?? '',
  featured: p?.featured ?? false,
  published: p?.published ?? false,
  published_at: p?.published_at ?? '',
});

const toRow = (v: Values): Partial<Project> => ({
  ...v,
  category: v.category as Category,
  status: (v.status || null) as ProjectStatus | null,
  technologies: [...new Set(v.technologies.split(',').map((item) => item.trim()).filter(Boolean))],
  github_url: v.github_url || null,
  live_url: v.live_url || null,
  documentation_url: v.documentation_url || null,
  published_at: v.published_at || null,
});

const imagesOf = (p: { thumbnail_url?: string | null; gallery?: { url: string }[] }) =>
  [p.thumbnail_url, ...(p.gallery ?? []).map((image) => image.url)].filter((url): url is string => Boolean(url));

export function ProjectEditor() {
  const { id } = useParams();
  const creating = id === 'new';
  const { data, error, reload } = useQuery(async () => ({ project: creating ? null : await getProject(id!) }), id);
  return (
    <>
      <Link to="/admin/projects" className="mb-4 inline-flex items-center gap-2 py-1 text-sm text-mute hover:text-fg">
        <ArrowLeft className="size-4" aria-hidden />
        Projects
      </Link>
      {error ? (
        <LoadError message={error} onRetry={reload} />
      ) : !data ? (
        <Loading />
      ) : !creating && !data.project ? (
        <p className="border-y border-line py-10 text-mute">This project no longer exists.</p>
      ) : (
        <Editor key={id} project={data.project} />
      )}
    </>
  );
}

function Editor({ project }: { project: Project | null }) {
  const navigate = useNavigate();
  const { run, busy } = useAction();
  const form = useForm<Values>({ resolver: zodResolver(schema), defaultValues: toForm(project), mode: 'onTouched' });
  const { register, control, watch, setValue, formState } = form;
  const { errors, isDirty, dirtyFields } = formState;
  const gallery = useFieldArray({ control, name: 'gallery' });
  const updates = useFieldArray({ control, name: 'updates' });
  useUnsavedWarning(isDirty);

  const submit = form.handleSubmit(async (values) => {
    let saved: Project | undefined;
    const ok = await run(
      async () => {
        const row = toRow(values);
        // New projects go to the end of the list.
        if (!project) row.display_order = Math.max(0, ...(await listProjects()).map((p) => p.display_order)) + 1;
        saved = await saveProject(project?.id ?? null, row);
      },
      project ? 'Project saved.' : 'Project created.',
    );
    if (!ok || !saved) return;
    const kept = new Set(imagesOf(saved));
    void removeImages(imagesOf(project ?? {}).filter((url) => !kept.has(url)));
    form.reset(toForm(saved));
    if (!project) navigate(`/admin/projects/${saved.id}`, { replace: true });
  });

  const text = (name: 'full_description' | 'problem' | 'solution' | 'implementation' | 'challenges', label: string, rows = 5) => (
    <Field label={label} optional={name !== 'full_description'} error={errors[name]?.message}>
      {(props) => <textarea {...props} {...register(name)} rows={rows} className="field resize-y" />}
    </Field>
  );
  const address = (name: 'github_url' | 'live_url' | 'documentation_url', label: string) => (
    <Field label={label} optional error={errors[name]?.message}>
      {(props) => <input {...props} {...register(name)} type="url" placeholder="https://" className="field" />}
    </Field>
  );

  return (
    <form onSubmit={submit} noValidate>
      <Title
        action={
          project?.published && (
            <Button href={`/projects/${project.slug}`} size="sm" variant="outline">
              View page
            </Button>
          )
        }
      >
        {project ? project.title : 'New project'}
      </Title>

      <Group title="Basics">
        <Field label="Title" error={errors.title?.message}>
          {(props) => (
            <input
              {...props}
              {...register('title', {
                // Suggest an address until the project exists or one is typed.
                onChange: (event) => {
                  if (!project && !dirtyFields.slug) setValue('slug', slugify(event.target.value));
                },
              })}
              className="field"
            />
          )}
        </Field>
        <Field label="Web address (slug)" error={errors.slug?.message} hint={project ? 'Changing this breaks links people already have.' : `/projects/${watch('slug') || 'your-project'}`}>
          {(props) => <input {...props} {...register('slug')} className="field font-mono" />}
        </Field>
        <Field label="Short description" hint="Shown on cards and in search results." error={errors.short_description?.message}>
          {(props) => <textarea {...props} {...register('short_description')} rows={2} className="field resize-y" />}
        </Field>
        <div className="grid gap-6 sm:grid-cols-2">
          <Field label="Category">
            {(props) => (
              <select {...props} {...register('category')} className="field">
                {CATEGORIES.map((c) => (
                  <option key={c.value} value={c.value}>
                    {c.label}
                  </option>
                ))}
              </select>
            )}
          </Field>
          <Field label="Status">
            {(props) => (
              <select {...props} {...register('status')} className="field">
                <option value="">Not stated</option>
                {PROJECT_STATUSES.map((s) => (
                  <option key={s.value} value={s.value}>
                    {s.label}
                  </option>
                ))}
              </select>
            )}
          </Field>
        </div>
        <Field label="Technologies" optional hint="Separate with commas.">
          {(props) => <input {...props} {...register('technologies')} className="field" />}
        </Field>
      </Group>

      <Group title="Main image" hint="Without an image, the site draws a cover for the project.">
        <Controller
          control={control}
          name="thumbnail_url"
          render={({ field }) => (
            <ImageField url={field.value} folder="projects" onChange={field.onChange}>
              <div className="relative aspect-video w-72 max-w-full overflow-hidden rounded-md">
                <ProjectArt slug={watch('slug') || 'new'} className="absolute inset-0 size-full" />
              </div>
            </ImageField>
          )}
        />
        {watch('thumbnail_url') && (
          <Field label="Image description" optional hint="Describe the image for people who cannot see it.">
            {(props) => <input {...props} {...register('thumbnail_alt')} className="field" />}
          </Field>
        )}
      </Group>

      <Group title="Case study" hint="Leave a blank line between paragraphs. Start lines with “- ” for a list. Empty sections are hidden.">
        {text('full_description', 'Overview', 6)}
        {text('problem', 'The problem')}
        {text('solution', 'The solution')}
        {text('implementation', 'Technical implementation')}
        {text('challenges', 'Challenges and lessons')}
      </Group>

      <Group title="Screenshots">
        {gallery.fields.length > 0 && (
          <ul className="space-y-5">
            {gallery.fields.map((image, i) => (
              <li key={image.id} className="flex flex-wrap gap-4 border-b border-line pb-5">
                <div className="relative aspect-video w-40 overflow-hidden rounded-md bg-card">
                  <Picture src={image.url} alt="" sizes="160px" className="absolute inset-0 size-full object-cover" />
                </div>
                <div className="min-w-0 flex-1 basis-56 space-y-3">
                  <input {...register(`gallery.${i}.alt`)} aria-label={`Description of screenshot ${i + 1}`} placeholder="Description for screen readers" className="field py-2" />
                  <input {...register(`gallery.${i}.caption`)} aria-label={`Caption of screenshot ${i + 1}`} placeholder="Caption (optional)" className="field py-2" />
                </div>
                <div className="flex items-start">
                  <MoveButtons index={i} total={gallery.fields.length} name={`screenshot ${i + 1}`} onMove={(to) => gallery.move(i, to)} />
                  <RemoveRow label={`Remove screenshot ${i + 1}`} onClick={() => gallery.remove(i)} />
                </div>
              </li>
            ))}
          </ul>
        )}
        <UploadButton folder="projects" multiple label="Add screenshots" onUploaded={(urls) => gallery.append(urls.map((url) => ({ url, alt: '', caption: '' })))} />
      </Group>

      <Group title="Links">
        {address('live_url', 'Live site')}
        {address('github_url', 'GitHub repository')}
        {address('documentation_url', 'Documentation')}
      </Group>

      <Group title="Development updates" hint="A short public log of progress.">
        {updates.fields.map((update, i) => (
          <div key={update.id} className="space-y-3 border-b border-line pb-6">
            <div className="flex flex-wrap gap-3">
              <input {...register(`updates.${i}.date`)} type="date" aria-label={`Date of update ${i + 1}`} className="field w-44 py-2" />
              <input
                {...register(`updates.${i}.title`)}
                aria-label={`Title of update ${i + 1}`}
                aria-invalid={errors.updates?.[i]?.title ? true : undefined}
                placeholder="Title"
                className="field min-w-0 flex-1 basis-44 py-2"
              />
              <RemoveRow label={`Remove update ${i + 1}`} onClick={() => updates.remove(i)} />
            </div>
            {errors.updates?.[i]?.title && <p className="text-sm text-danger">{errors.updates[i].title.message}</p>}
            <textarea {...register(`updates.${i}.body`)} rows={3} aria-label={`Text of update ${i + 1}`} placeholder="What changed" className="field resize-y" />
          </div>
        ))}
        <Button size="sm" variant="outline" icon={Plus} onClick={() => updates.prepend({ date: todayISO(), title: '', body: '' })}>
          Add update
        </Button>
      </Group>

      <Group title="Visibility">
        <div className="flex flex-col gap-5">
          <Controller control={control} name="published" render={({ field }) => <Toggle label="Published on the site" checked={field.value} onChange={field.onChange} />} />
          <Controller control={control} name="featured" render={({ field }) => <Toggle label="Featured on the homepage" checked={field.value} onChange={field.onChange} />} />
        </div>
        <Field label="Publication date" optional hint="Filled in automatically the first time you publish." className="max-w-56">
          {(props) => <input {...props} {...register('published_at')} type="date" className="field" />}
        </Field>
      </Group>

      <SaveBar busy={busy} dirty={isDirty} label={project ? 'Save changes' : 'Create project'}>
        {project && (
          <ConfirmDelete
            what="project"
            busy={busy}
            onConfirm={async () => {
              if (await run(() => deleteProject(project), 'Project deleted.')) navigate('/admin/projects');
            }}
          />
        )}
      </SaveBar>
    </form>
  );
}

export function RemoveRow({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button type="button" aria-label={label} onClick={onClick} className="flex size-9 shrink-0 items-center justify-center rounded-md text-mute hover:bg-danger/10 hover:text-danger">
      <Trash2 className="size-4" aria-hidden />
    </button>
  );
}
