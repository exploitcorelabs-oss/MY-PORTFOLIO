import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowLeft, Plus } from 'lucide-react';
import { Controller, useForm } from 'react-hook-form';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { z } from 'zod';
import { Button } from '../components/ui/Button';
import { Field } from '../components/ui/Field';
import { formatPrice, slugify } from '../lib/format';
import type { Service } from '../lib/types';
import { deleteService, listServices, saveOrder, saveService } from './api';
import { useAction, useQuery, useUnsavedWarning } from './hooks';
import { ConfirmDelete, Group, LoadError, Loading, MoveButtons, reorder, SaveBar, Title, Toggle } from './ui';

export function ServicesPage() {
  const { data, error, reload, setData } = useQuery(listServices);
  const { run, busy } = useAction();
  const move = async (from: number, to: number) => {
    const next = reorder(data!, from, to);
    setData(next);
    if (await run(() => saveOrder('services', next))) setData(next.map((s, i) => ({ ...s, display_order: i + 1 })));
    else reload();
  };
  const setActive = async (service: Service, active: boolean) => {
    if (await run(() => saveService(service.id, { active }), active ? 'Service enabled.' : 'Service hidden from the site.')) {
      setData((list) => list?.map((s) => (s.id === service.id ? { ...s, active } : s)));
    }
  };
  return (
    <>
      <Title
        action={
          <Button to="/admin/services/new" size="sm" icon={Plus}>
            New service
          </Button>
        }
      >
        Services
      </Title>
      {error ? (
        <LoadError message={error} onRetry={reload} />
      ) : !data ? (
        <Loading />
      ) : data.length === 0 ? (
        <p className="border-y border-line py-10 text-mute">No services yet. Create the first one.</p>
      ) : (
        <ul className="border-t border-line">
          {data.map((service, i) => (
            <li key={service.id} className="flex flex-wrap items-center gap-x-5 gap-y-2 border-b border-line py-3.5">
              <div className="min-w-0 flex-1 basis-56">
                <Link to={`/admin/services/${service.id}`} className="link-line font-medium">
                  {service.name}
                </Link>
                <p className="mt-0.5 text-sm text-mute">
                  {service.starting_price === null ? 'No price shown' : `From ${formatPrice(service.starting_price, service.currency)}`}
                </p>
              </div>
              <span className="flex w-32 items-center gap-3 text-sm">
                <Toggle hideLabel label={`Offer ${service.name}`} checked={service.active} disabled={busy} onChange={(active) => setActive(service, active)} />
                <span className={service.active ? '' : 'text-mute'}>{service.active ? 'Active' : 'Hidden'}</span>
              </span>
              <MoveButtons index={i} total={data.length} name={service.name} disabled={busy} onMove={(to) => move(i, to)} />
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

const schema = z.object({
  name: z.string().trim().min(1, 'Enter a name.').max(160, 'Use 160 characters or fewer.'),
  slug: z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'Use lowercase letters, numbers and single hyphens.'),
  description: z.string().trim().min(1, 'Enter a description.'),
  deliverables: z.string(),
  client_type: z.string().trim(),
  starting_price: z.string().trim().refine((v) => !v || (/^\d{1,12}(\.\d{1,2})?$/.test(v) && Number(v) > 0), 'Enter an amount above 0, digits only.'),
  currency: z.string().trim().toUpperCase().regex(/^[A-Z]{3}$/, 'Use a three-letter code, such as USD or TZS.'),
  requires_authorization: z.boolean(),
  active: z.boolean(),
});
type Values = z.infer<typeof schema>;

const toForm = (s: Service | null): Values => ({
  name: s?.name ?? '',
  slug: s?.slug ?? '',
  description: s?.description ?? '',
  deliverables: s?.deliverables.join('\n') ?? '',
  client_type: s?.client_type ?? '',
  starting_price: s?.starting_price?.toString() ?? '',
  currency: s?.currency ?? 'USD',
  requires_authorization: s?.requires_authorization ?? false,
  active: s?.active ?? true,
});

export function ServiceEditor() {
  const { id } = useParams();
  const { data, error, reload } = useQuery(listServices, id);
  const service = data?.find((s) => s.id === id) ?? null;
  return (
    <>
      <Link to="/admin/services" className="mb-4 inline-flex items-center gap-2 py-1 text-sm text-mute hover:text-fg">
        <ArrowLeft className="size-4" aria-hidden />
        Services
      </Link>
      {error ? (
        <LoadError message={error} onRetry={reload} />
      ) : !data ? (
        <Loading />
      ) : id !== 'new' && !service ? (
        <p className="border-y border-line py-10 text-mute">This service no longer exists.</p>
      ) : (
        <Editor key={id} service={service} nextOrder={Math.max(0, ...data.map((s) => s.display_order)) + 1} />
      )}
    </>
  );
}

function Editor({ service, nextOrder }: { service: Service | null; nextOrder: number }) {
  const navigate = useNavigate();
  const { run, busy } = useAction();
  const form = useForm<Values>({ resolver: zodResolver(schema), defaultValues: toForm(service), mode: 'onTouched' });
  const { register, control, formState, setValue } = form;
  const { errors, isDirty, dirtyFields } = formState;
  useUnsavedWarning(isDirty);

  const submit = form.handleSubmit(async (values) => {
    const row: Partial<Service> = {
      ...values,
      deliverables: values.deliverables.split('\n').map((line) => line.trim()).filter(Boolean),
      starting_price: values.starting_price ? Number(values.starting_price) : null,
      ...(!service && { display_order: nextOrder }),
    };
    if (await run(() => saveService(service?.id ?? null, row), service ? 'Service saved.' : 'Service created.')) navigate('/admin/services');
  });

  return (
    <form onSubmit={submit} noValidate>
      <Title>{service ? service.name : 'New service'}</Title>
      <Group title="Service">
        <Field label="Name" error={errors.name?.message}>
          {(props) => (
            <input
              {...props}
              {...register('name', {
                onChange: (event) => {
                  if (!service && !dirtyFields.slug) setValue('slug', slugify(event.target.value));
                },
              })}
              className="field"
            />
          )}
        </Field>
        <Field label="Slug" hint="Used in booking links." error={errors.slug?.message}>
          {(props) => <input {...props} {...register('slug')} className="field font-mono" />}
        </Field>
        <Field label="Description" error={errors.description?.message}>
          {(props) => <textarea {...props} {...register('description')} rows={3} className="field resize-y" />}
        </Field>
        <Field label="Deliverables" hint="One per line." optional>
          {(props) => <textarea {...props} {...register('deliverables')} rows={4} className="field resize-y" />}
        </Field>
        <Field label="Suitable client type" optional>
          {(props) => <input {...props} {...register('client_type')} className="field" />}
        </Field>
      </Group>
      <Group title="Price" hint="Leave the amount empty to show no price.">
        <div className="grid grid-cols-[1fr_7rem] gap-4">
          <Field label="Starting price" optional error={errors.starting_price?.message}>
            {(props) => <input {...props} {...register('starting_price')} inputMode="decimal" className="field" />}
          </Field>
          <Field label="Currency" error={errors.currency?.message}>
            {(props) => <input {...props} {...register('currency')} maxLength={3} className="field uppercase" />}
          </Field>
        </div>
      </Group>
      <Group title="Options">
        <div className="flex flex-col gap-5">
          <Controller control={control} name="active" render={({ field }) => <Toggle label="Offered on the site" checked={field.value} onChange={field.onChange} />} />
          <Controller
            control={control}
            name="requires_authorization"
            render={({ field }) => <Toggle label="Client must confirm they may authorize testing" checked={field.value} onChange={field.onChange} />}
          />
        </div>
      </Group>
      <SaveBar busy={busy} dirty={isDirty} label={service ? 'Save changes' : 'Create service'}>
        {service && (
          <ConfirmDelete
            what="service"
            busy={busy}
            onConfirm={async () => {
              if (await run(() => deleteService(service.id), 'Service deleted.')) navigate('/admin/services');
            }}
          />
        )}
      </SaveBar>
    </form>
  );
}
