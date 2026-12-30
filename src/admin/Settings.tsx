import { Plus } from 'lucide-react';
import { useFieldArray, useForm } from 'react-hook-form';
import { Link } from 'react-router-dom';
import { Button } from '../components/ui/Button';
import { Field } from '../components/ui/Field';
import type { SettingKey, Settings } from '../lib/types';
import { loadSite, saveSetting } from './api';
import { useAction, useQuery, useUnsavedWarning } from './hooks';
import { RemoveRow } from './ProjectEditor';
import { Group, LoadError, Loading, MoveButtons, SaveBar, Title } from './ui';

interface Values {
  hero: { eyebrow: string; heading: string; description: string };
  about: {
    statement: string;
    journey: { period: string; title: string; body: string }[];
    philosophy: { title: string; body: string }[];
    skills: { title: string; items: string }[];
  };
  seo: Settings['seo'];
  footer: Settings['footer'];
}

const toForm = (s: Settings): Values => ({
  ...s,
  hero: { ...s.hero, heading: s.hero.heading.join('\n') },
  about: { ...s.about, skills: s.about.skills.map((group) => ({ ...group, items: group.items.join(', ') })) },
});
const split = (value: string, by: string) => value.split(by).map((item) => item.trim()).filter(Boolean);
const toSettings = (v: Values): Settings => ({
  ...v,
  hero: { ...v.hero, heading: split(v.hero.heading, '\n') },
  about: { ...v.about, skills: v.about.skills.map((group) => ({ ...group, items: split(group.items, ',') })) },
});

export function SettingsPage() {
  const { data, error, reload } = useQuery(loadSite);
  return (
    <>
      <Title>Site settings</Title>
      {error ? <LoadError message={error} onRetry={reload} /> : !data ? <Loading /> : <Editor settings={data.settings} />}
    </>
  );
}

function Editor({ settings }: { settings: Settings }) {
  const { run, busy } = useAction();
  const { register, control, handleSubmit, reset, watch, formState } = useForm<Values>({ defaultValues: toForm(settings), mode: 'onTouched' });
  const { errors, isDirty, dirtyFields } = formState;
  const journey = useFieldArray({ control, name: 'about.journey' });
  const philosophy = useFieldArray({ control, name: 'about.philosophy' });
  const skills = useFieldArray({ control, name: 'about.skills' });
  useUnsavedWarning(isDirty);
  const required = { required: 'This cannot be empty.' };

  const submit = handleSubmit(async (values) => {
    const next = toSettings(values);
    const changed = (Object.keys(next) as SettingKey[]).filter((key) => dirtyFields[key]);
    if (await run(() => Promise.all(changed.map((key) => saveSetting(key, next[key]))), 'Settings saved.')) reset(values);
  });

  return (
    <form onSubmit={submit} noValidate>
      <p className="mb-9 text-mute">
        Contact details and social links are in{' '}
        <Link to="/admin/profile" className="text-fg underline underline-offset-4">
          Profile
        </Link>
        .
      </p>
      <Group title="Search and sharing">
        <Field label="Website title" error={errors.seo?.title?.message} hint="Ends every page title in browser tabs and search results.">
          {(props) => <input {...props} {...register('seo.title', required)} className="field" />}
        </Field>
        <Field label="Meta description" error={errors.seo?.description?.message} hint={`${watch('seo.description').length} characters. Search engines show about 155.`}>
          {(props) => <textarea {...props} {...register('seo.description', required)} rows={3} className="field resize-y" />}
        </Field>
      </Group>
      <Group title="Homepage intro">
        <Field label="Small introduction">{(props) => <input {...props} {...register('hero.eyebrow')} className="field" />}</Field>
        <Field label="Main heading" hint="Each line appears on its own row." error={errors.hero?.heading?.message}>
          {(props) => <textarea {...props} {...register('hero.heading', required)} rows={3} className="field resize-y" />}
        </Field>
        <Field label="Description">{(props) => <textarea {...props} {...register('hero.description')} rows={3} className="field resize-y" />}</Field>
      </Group>
      <Group title="About page">
        <Field label="Opening statement" error={errors.about?.statement?.message} hint="Also shown on the homepage.">
          {(props) => <textarea {...props} {...register('about.statement', required)} rows={2} className="field resize-y" />}
        </Field>
      </Group>
      <Group title="Journey" hint="The timeline on the About page. The period is optional.">
        {journey.fields.map((entry, i) => (
          <div key={entry.id} className="space-y-3 border-b border-line pb-6">
            <div className="flex flex-wrap gap-3">
              <input {...register(`about.journey.${i}.period`)} aria-label={`Period of entry ${i + 1}`} placeholder="Period" className="field w-36 py-2" />
              <input {...register(`about.journey.${i}.title`)} aria-label={`Title of entry ${i + 1}`} placeholder="Title" className="field min-w-0 flex-1 basis-44 py-2" />
              <MoveButtons index={i} total={journey.fields.length} name={`entry ${i + 1}`} onMove={(to) => journey.move(i, to)} />
              <RemoveRow label={`Remove entry ${i + 1}`} onClick={() => journey.remove(i)} />
            </div>
            <textarea {...register(`about.journey.${i}.body`)} aria-label={`Text of entry ${i + 1}`} rows={2} className="field resize-y" />
          </div>
        ))}
        <Button size="sm" variant="outline" icon={Plus} onClick={() => journey.append({ period: '', title: '', body: '' })}>
          Add entry
        </Button>
      </Group>
      <Group title="Skills" hint="Separate skills with commas.">
        {skills.fields.map((group, i) => (
          <div key={group.id} className="space-y-3 border-b border-line pb-6">
            <div className="flex gap-3">
              <input {...register(`about.skills.${i}.title`)} aria-label={`Name of skill group ${i + 1}`} className="field min-w-0 flex-1 py-2" />
              <MoveButtons index={i} total={skills.fields.length} name={`skill group ${i + 1}`} onMove={(to) => skills.move(i, to)} />
              <RemoveRow label={`Remove skill group ${i + 1}`} onClick={() => skills.remove(i)} />
            </div>
            <textarea {...register(`about.skills.${i}.items`)} aria-label={`Skills in group ${i + 1}`} rows={2} className="field resize-y" />
          </div>
        ))}
        <Button size="sm" variant="outline" icon={Plus} onClick={() => skills.append({ title: '', items: '' })}>
          Add skill group
        </Button>
      </Group>
      <Group title="Philosophy">
        {philosophy.fields.map((idea, i) => (
          <div key={idea.id} className="space-y-3 border-b border-line pb-6">
            <div className="flex gap-3">
              <input {...register(`about.philosophy.${i}.title`)} aria-label={`Title of idea ${i + 1}`} className="field min-w-0 flex-1 py-2" />
              <MoveButtons index={i} total={philosophy.fields.length} name={`idea ${i + 1}`} onMove={(to) => philosophy.move(i, to)} />
              <RemoveRow label={`Remove idea ${i + 1}`} onClick={() => philosophy.remove(i)} />
            </div>
            <textarea {...register(`about.philosophy.${i}.body`)} aria-label={`Text of idea ${i + 1}`} rows={2} className="field resize-y" />
          </div>
        ))}
        <Button size="sm" variant="outline" icon={Plus} onClick={() => philosophy.append({ title: '', body: '' })}>
          Add idea
        </Button>
      </Group>
      <Group title="Footer">
        <Field label="Tagline">{(props) => <input {...props} {...register('footer.tagline')} className="field" />}</Field>
        <Field label="Note" optional hint="Shown beside the copyright line.">
          {(props) => <input {...props} {...register('footer.note')} className="field" />}
        </Field>
      </Group>
      <SaveBar busy={busy} dirty={isDirty} />
    </form>
  );
}
