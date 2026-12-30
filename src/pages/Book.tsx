import { zodResolver } from '@hookform/resolvers/zod';
import { AnimatePresence, m } from 'framer-motion';
import { ArrowLeft, Check, Pencil } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useForm, type UseFormReturn } from 'react-hook-form';
import { useSearchParams } from 'react-router-dom';
import { BookingResult, type Submission } from '../components/BookingResult';
import { Seo } from '../components/Seo';
import { Button } from '../components/ui/Button';
import { Field } from '../components/ui/Field';
import { EmptyState, ErrorState } from '../components/ui/States';
import { useSite } from '../context/site';
import { bookingSchema, emptyBooking, LIMITS, STEPS, type BookingValues } from '../lib/booking';
import { fetchServices, saveInquiry } from '../lib/data';
import { formatDate, formatPrice, todayISO } from '../lib/format';
import { useResource } from '../lib/resource';
import type { Service } from '../lib/types';
import { buildInquiryMessage, whatsappUrl } from '../lib/whatsapp';

export default function Book() {
  const { data: services, error, reload } = useResource('services', fetchServices);
  return (
    <>
      <Seo title="Start a project" description="Choose a service, describe your project and send the inquiry on WhatsApp." />
      <div className="shell min-h-svh pt-32 pb-24 sm:pt-40">
        {error ? (
          <ErrorState title="The booking form did not load." onRetry={reload} />
        ) : !services ? (
          <div role="status">
            <span className="sr-only">Loading</span>
            <div className="skeleton h-14 max-w-md" />
            <div className="skeleton mt-12 h-96" />
          </div>
        ) : services.length === 0 ? (
          <EmptyState title="Bookings are closed for now." action={<Button to="/contact">Contact me</Button>}>
            You can still get in touch about a project.
          </EmptyState>
        ) : (
          <BookingForm services={services} />
        )}
      </div>
    </>
  );
}

function BookingForm({ services }: { services: Service[] }) {
  const { whatsapp } = useSite();
  const [params] = useSearchParams();
  const preset = services.find((service) => service.slug === params.get('service'));
  const [step, setStep] = useState(preset ? 1 : 0);
  const [submission, setSubmission] = useState<Submission | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const moved = useRef(false);

  const form = useForm<BookingValues>({
    resolver: zodResolver(bookingSchema),
    mode: 'onTouched',
    defaultValues: {
      ...emptyBooking,
      service: preset?.slug ?? '',
      needsAuthorization: preset?.requires_authorization ?? false,
    },
  });
  const chosen = services.find((service) => service.slug === form.watch('service'));

  // After each step, take the reader and the keyboard to the new heading.
  useEffect(() => {
    if (!moved.current) return;
    heading.current?.focus({ preventScroll: true });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [step, submission === null]);

  const go = (next: number) => {
    moved.current = true;
    setStep(next);
  };
  const advance = async () => {
    const fields = STEPS[step]!.fields as readonly (keyof BookingValues)[];
    if (await form.trigger(fields, { shouldFocus: true })) go(step + 1);
  };

  const submit = form.handleSubmit(
    async (values) => {
      const message = buildInquiryMessage(values, chosen?.name ?? values.service);
      const url = whatsapp ? whatsappUrl(whatsapp, message) : null;
      // Open the tab during the click itself; browsers block it after a wait.
      let opened = false;
      if (url) {
        const tab = window.open('', '_blank');
        if (tab) {
          tab.opener = null;
          tab.location.href = url;
          opened = true;
        }
      }
      moved.current = true;
      const result: Submission = { message, url, opened, saved: 'saving' };
      setSubmission(result);
      setSubmission({ ...result, saved: await saveInquiry(values) });
    },
    (errors) => {
      const first = STEPS.findIndex((s) => s.fields.some((field) => field in errors));
      if (first >= 0) go(first);
    },
  );

  if (submission) {
    return (
      <BookingResult
        submission={submission}
        headingRef={heading}
        onEdit={() => setSubmission(null)}
        onOpened={() => setSubmission((s) => s && { ...s, opened: true })}
      />
    );
  }

  const titles = ['What do you need?', 'Who should I reply to?', 'Tell me about the project', 'Check the details'];
  return (
    <div className="grid gap-12 lg:grid-cols-[17rem_1fr] lg:gap-24">
      <aside className="lg:sticky lg:top-32 lg:self-start">
        <p className="hidden font-display text-2xl tracking-tight lg:block">Start a project</p>
        <ol className="flex gap-2 lg:mt-8 lg:flex-col lg:gap-0" aria-label="Progress">
          {STEPS.map((item, i) => {
            const done = i < step;
            return (
              <li key={item.title} aria-current={i === step ? 'step' : undefined} className="flex-1 lg:border-l lg:border-line">
                <button
                  type="button"
                  disabled={!done}
                  onClick={() => go(i)}
                  className={`relative flex w-full items-center gap-3 pt-3 text-left text-sm transition-colors lg:py-3 lg:pl-5 lg:text-base ${
                    i === step ? 'text-fg' : done ? 'text-mute hover:text-fg' : 'text-mute/70'
                  }`}
                >
                  <span
                    aria-hidden
                    className={`absolute top-0 left-0 h-0.5 w-full transition-colors duration-500 lg:-left-px lg:h-full lg:w-0.5 ${i <= step ? 'bg-accent' : 'bg-line lg:bg-transparent'}`}
                  />
                  <span className="max-sm:sr-only">{item.title}</span>
                  {done && <Check className="size-4 text-accent max-sm:hidden" aria-label="Done" />}
                </button>
              </li>
            );
          })}
        </ol>
      </aside>

      <form
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          if (step < STEPS.length - 1) void advance();
          else void submit();
        }}
        className="max-w-3xl min-w-0"
      >
        {/* Hidden from people and assistive technology; only bots fill it in. */}
        <div aria-hidden className="absolute -left-[9999px]">
          <label>
            Website
            <input type="text" tabIndex={-1} autoComplete="off" {...form.register('website')} />
          </label>
        </div>
        <AnimatePresence mode="wait" initial={false}>
          <m.div
            key={step}
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -16 }}
            transition={{ duration: 0.25 }}
          >
            <p className="mb-3 text-sm text-mute">
              Step {step + 1} of {STEPS.length}
            </p>
            <h1 ref={heading} tabIndex={-1} className="mb-10 text-title">
              {titles[step]}
            </h1>
            {step === 0 && <ServiceStep form={form} services={services} />}
            {step === 1 && <DetailsStep form={form} />}
            {step === 2 && <ProjectStep form={form} />}
            {step === 3 && <ReviewStep form={form} service={chosen} onEdit={go} hasWhatsapp={Boolean(whatsapp)} />}
          </m.div>
        </AnimatePresence>
        <div className="mt-12 flex items-center justify-between gap-4 border-t border-line pt-7">
          {step > 0 ? (
            <Button variant="quiet" icon={ArrowLeft} onClick={() => go(step - 1)} className="-ml-4 px-4">
              Back
            </Button>
          ) : (
            <span />
          )}
          <Button type="submit" arrow busy={form.formState.isSubmitting}>
            {step < STEPS.length - 1 ? 'Continue' : whatsapp ? 'Submit and open WhatsApp' : 'Submit inquiry'}
          </Button>
        </div>
      </form>
    </div>
  );
}

type Form = UseFormReturn<BookingValues>;

function ServiceStep({ form, services }: { form: Form; services: Service[] }) {
  const error = form.formState.errors.service?.message;
  // All the radios share one registration, so the handler looks the service up by value.
  const field = form.register('service', {
    onChange: (event) => {
      const picked = services.find((service) => service.slug === event.target.value);
      form.setValue('needsAuthorization', picked?.requires_authorization ?? false);
      form.setValue('authorized', false);
    },
  });
  return (
    <fieldset aria-describedby={error ? 'service-error' : undefined}>
      <legend className="sr-only">Service required</legend>
      {error && (
        <p id="service-error" role="alert" className="mb-5 text-danger">
          {error}
        </p>
      )}
      <div className="border-t border-line">
        {services.map((service) => (
          <label
            key={service.id}
            className="group flex cursor-pointer items-start gap-5 border-b border-line py-5 transition-colors has-checked:bg-accent/[0.06] has-focus-visible:outline-2 has-focus-visible:outline-accent hover:bg-fg/[0.03] sm:px-5"
          >
            <input
              type="radio"
              value={service.slug}
              className="sr-only"
              {...field}
            />
            <span
              aria-hidden
              className="mt-1.5 size-4 shrink-0 rounded-full border border-fg/40 transition-all group-has-checked:border-[5px] group-has-checked:border-accent"
            />
            <span className="min-w-0 flex-1">
              <span className="block font-display text-xl leading-snug tracking-tight">{service.name}</span>
              <span className="mt-1 block text-[0.95rem] text-mute">{service.description}</span>
            </span>
            {service.starting_price !== null && (
              <span className="tech shrink-0 pt-1.5 text-mute">from {formatPrice(service.starting_price, service.currency)}</span>
            )}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

function DetailsStep({ form }: { form: Form }) {
  const { errors } = form.formState;
  return (
    <div className="grid gap-7 sm:grid-cols-2">
      <Field label="Full name" error={errors.fullName?.message} className="sm:col-span-2">
        {(props) => <input {...props} {...form.register('fullName')} autoComplete="name" required className="field" />}
      </Field>
      <Field label="WhatsApp number" hint="Include your country code." error={errors.whatsapp?.message}>
        {(props) => (
          <input {...props} {...form.register('whatsapp')} type="tel" inputMode="tel" autoComplete="tel" placeholder="+255" required className="field" />
        )}
      </Field>
      <Field label="Email address" error={errors.email?.message}>
        {(props) => (
          <input {...props} {...form.register('email')} type="email" inputMode="email" autoComplete="email" required className="field" />
        )}
      </Field>
      <Field label="Company or organization" optional error={errors.company?.message} className="sm:col-span-2">
        {(props) => <input {...props} {...form.register('company')} autoComplete="organization" className="field" />}
      </Field>
    </div>
  );
}

function ProjectStep({ form }: { form: Form }) {
  const { errors } = form.formState;
  const length = form.watch('description').length;
  return (
    <div className="grid gap-7 sm:grid-cols-2">
      <Field
        label="Project description"
        error={errors.description?.message}
        hint={`What are you trying to do, and what exists today? ${length} of ${LIMITS.description} characters.`}
        className="sm:col-span-2"
      >
        {(props) => <textarea {...props} {...form.register('description')} rows={7} required className="field resize-y" />}
      </Field>
      <Field label="Budget range" optional hint="A rough range with its currency is enough." error={errors.budget?.message}>
        {(props) => <input {...props} {...form.register('budget')} className="field" />}
      </Field>
      <Field label="Preferred consultation date" optional error={errors.preferredDate?.message}>
        {(props) => <input {...props} {...form.register('preferredDate')} type="date" min={todayISO()} className="field" />}
      </Field>
      <Field label="Additional requirements" optional error={errors.additional?.message} className="sm:col-span-2">
        {(props) => <textarea {...props} {...form.register('additional')} rows={3} className="field resize-y" />}
      </Field>
      {form.watch('needsAuthorization') && (
        <div className="border-l-2 border-aqua pl-5 sm:col-span-2">
          <p className="font-medium">Authorization is required</p>
          <p className="mt-1 text-mute">Security work only happens on systems you own or have explicit permission to test.</p>
          <label className="mt-4 flex cursor-pointer items-start gap-3">
            <input
              type="checkbox"
              {...form.register('authorized', { onChange: () => errors.authorized && void form.trigger('authorized') })}
              aria-invalid={errors.authorized ? true : undefined}
              aria-describedby={errors.authorized ? 'authorized-error' : undefined}
              className="mt-1 size-5 shrink-0 accent-accent"
            />
            I own the systems involved, or I have explicit permission to have them tested.
          </label>
          {errors.authorized && (
            <p id="authorized-error" role="alert" className="mt-2 text-sm text-danger">
              {errors.authorized.message}
            </p>
          )}
        </div>
      )}
    </div>
  );
}

function ReviewStep({
  form,
  service,
  onEdit,
  hasWhatsapp,
}: {
  form: Form;
  service?: Service;
  onEdit: (step: number) => void;
  hasWhatsapp: boolean;
}) {
  const values = form.getValues();
  const groups: { step: number; rows: [string, string][] }[] = [
    { step: 0, rows: [['Service', service?.name ?? '']] },
    {
      step: 1,
      rows: [
        ['Name', values.fullName],
        ['WhatsApp', values.whatsapp],
        ['Email', values.email],
        ['Company', values.company],
      ],
    },
    {
      step: 2,
      rows: [
        ['Description', values.description],
        ['Budget', values.budget],
        ['Preferred date', values.preferredDate && formatDate(values.preferredDate)],
        ['Additional requirements', values.additional],
        ['Authorization', values.authorized ? 'Confirmed' : ''],
      ],
    },
  ];
  return (
    <>
      <div className="border-t border-line">
        {groups.map((group) => (
          <div key={group.step} className="flex items-start gap-4 border-b border-line py-6">
            <dl className="min-w-0 flex-1 space-y-4">
              {group.rows
                .filter(([, value]) => value)
                .map(([label, value]) => (
                  <div key={label} className="sm:grid sm:grid-cols-[11rem_1fr] sm:gap-6">
                    <dt className="text-mute">{label}</dt>
                    <dd className="break-words whitespace-pre-line">{value}</dd>
                  </div>
                ))}
            </dl>
            <button
              type="button"
              onClick={() => onEdit(group.step)}
              aria-label={`Edit ${STEPS[group.step]!.title.toLowerCase()}`}
              className="flex size-11 shrink-0 items-center justify-center rounded-md text-mute transition-colors hover:bg-fg/[0.06] hover:text-fg"
            >
              <Pencil className="size-4" aria-hidden />
            </button>
          </div>
        ))}
      </div>
      {hasWhatsapp && (
        <p className="mt-6 text-mute">
          WhatsApp will open with this inquiry already written. Nothing reaches me there until you press Send.
        </p>
      )}
    </>
  );
}
