import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm } from 'react-hook-form';
import { z } from 'zod';
import { Field } from '../components/ui/Field';
import { env } from '../lib/env';
import { SOCIALS, type Profile } from '../lib/types';
import { isValidPhone, normalizePhone } from '../lib/whatsapp';
import { loadSite, saveProfile } from './api';
import { useAction, useQuery, useUnsavedWarning } from './hooks';
import { removeImages } from './images';
import { Group, ImageField, LoadError, Loading, SaveBar, Title } from './ui';

const link = z.string().trim().refine((v) => !v || /^https:\/\/\S+$/i.test(v), 'Enter a full address that starts with https://');
const schema = z.object({
  full_name: z.string().trim().min(1, 'Enter your name.').max(120, 'Use 120 characters or fewer.'),
  headline: z.string().trim(),
  biography: z.string().trim(),
  profile_image: z.string().nullable(),
  location: z.string().trim(),
  availability_status: z.string().trim(),
  email: z.union([z.literal(''), z.email('Enter a valid email address.')]),
  whatsapp_number: z.string().trim().refine((v) => !v || isValidPhone(v), 'Include the country code, for example +255 and your number.'),
  social_links: z.object({ github: link, linkedin: link, x: link, instagram: link }),
});
type Values = z.infer<typeof schema>;

export function ProfilePage() {
  const { data, error, reload } = useQuery(loadSite);
  return (
    <>
      <Title>Profile</Title>
      {error ? <LoadError message={error} onRetry={reload} /> : !data ? <Loading /> : <Editor profile={data.profile} />}
    </>
  );
}

function Editor({ profile }: { profile: Profile }) {
  const { run, busy } = useAction();
  const { register, control, handleSubmit, reset, formState } = useForm<Values>({
    resolver: zodResolver(schema),
    mode: 'onTouched',
    defaultValues: {
      full_name: profile.full_name,
      headline: profile.headline,
      biography: profile.biography,
      profile_image: profile.profile_image,
      location: profile.location,
      availability_status: profile.availability_status,
      email: profile.email ?? '',
      whatsapp_number: profile.whatsapp_number ? `+${profile.whatsapp_number}` : '',
      social_links: { github: '', linkedin: '', x: '', instagram: '', ...profile.social_links },
    },
  });
  const { errors, isDirty, defaultValues } = formState;
  useUnsavedWarning(isDirty);

  const submit = handleSubmit(async (values) => {
    const previousImage = defaultValues?.profile_image ?? null;
    const ok = await run(
      () =>
        saveProfile({
          ...values,
          email: values.email || null,
          whatsapp_number: values.whatsapp_number ? normalizePhone(values.whatsapp_number) : null,
          social_links: Object.fromEntries(Object.entries(values.social_links).filter(([, url]) => url)),
        }),
      'Profile saved.',
    );
    if (!ok) return;
    if (previousImage !== values.profile_image) void removeImages([previousImage]);
    reset(values);
  });

  return (
    <form onSubmit={submit} noValidate>
      <Group title="About you">
        <Field label="Full name" error={errors.full_name?.message}>
          {(props) => <input {...props} {...register('full_name')} className="field" />}
        </Field>
        <Field label="Professional title" hint="Shown on the About page and in search results.">
          {(props) => <input {...props} {...register('headline')} className="field" />}
        </Field>
        <Field label="Biography" hint="Leave a blank line between paragraphs.">
          {(props) => <textarea {...props} {...register('biography')} rows={7} className="field resize-y" />}
        </Field>
        <Field label="Location">{(props) => <input {...props} {...register('location')} className="field" />}</Field>
        <Field label="Availability" hint="Shown next to the green dot. Leave empty to hide it.">
          {(props) => <input {...props} {...register('availability_status')} className="field" />}
        </Field>
      </Group>
      <Group title="Portrait" hint="Appears on the homepage and the About page. A 4:5 portrait works best.">
        <Controller
          control={control}
          name="profile_image"
          render={({ field }) => <ImageField url={field.value} folder="profile" onChange={field.onChange} ratio="aspect-[4/5] w-44" />}
        />
      </Group>
      <Group title="Contact" hint="These are public: visitors can see them on the site.">
        <Field
          label="WhatsApp number"
          error={errors.whatsapp_number?.message}
          hint={env.whatsapp ? `Leave empty to use +${env.whatsapp} from the site configuration.` : 'Inquiries open a chat with this number.'}
        >
          {(props) => <input {...props} {...register('whatsapp_number')} type="tel" placeholder="+255" className="field" />}
        </Field>
        <Field label="Contact email" optional error={errors.email?.message}>
          {(props) => <input {...props} {...register('email')} type="email" className="field" />}
        </Field>
      </Group>
      <Group title="Social links" hint="Empty ones are hidden.">
        {SOCIALS.map(({ key, label }) => (
          <Field key={key} label={label} optional error={errors.social_links?.[key]?.message}>
            {(props) => <input {...props} {...register(`social_links.${key}`)} type="url" placeholder="https://" className="field" />}
          </Field>
        ))}
      </Group>
      <SaveBar busy={busy} dirty={isDirty} />
    </form>
  );
}
