import { Check, CircleDashed, Copy, LoaderCircle, Mail, TriangleAlert } from 'lucide-react';
import type { ReactNode, RefObject } from 'react';
import { useSite } from '../context/site';
import { useToast } from '../context/toast';
import type { SaveOutcome } from '../lib/data';
import { BrandIcon } from './BrandIcon';
import { Button } from './ui/Button';

export interface Submission {
  message: string;
  /** Null when no WhatsApp number is configured. */
  url: string | null;
  opened: boolean;
  saved: SaveOutcome | 'saving';
}

const SAVE_TEXT: Record<Exclude<Submission['saved'], 'not_configured'>, string> = {
  saving: 'Saving your inquiry.',
  saved: 'Your inquiry is saved, and I can see it in my inbox.',
  rate_limited: 'Not saved: too many inquiries were sent from here in the last hour.',
  invalid: 'Not saved: some details were not accepted. Go back and check them.',
  rejected: 'Not saved: the form looked automated.',
  failed: 'Not saved: the connection to my inbox failed.',
};

/**
 * Reports three separate facts and never merges them: the inquiry was saved,
 * WhatsApp was opened, and the message was sent (which only the visitor knows).
 */
export function BookingResult({
  submission,
  headingRef,
  onEdit,
  onOpened,
}: {
  submission: Submission;
  headingRef: RefObject<HTMLHeadingElement | null>;
  onEdit: () => void;
  onOpened: () => void;
}) {
  const { profile } = useSite();
  const toast = useToast();
  const { message, url, opened, saved } = submission;
  const received = saved === 'saved';
  const reachable = Boolean(url) || received;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(message);
      toast('Inquiry copied.');
    } catch {
      toast('Your browser blocked copying. Select the text below and copy it instead.', 'error');
    }
  };

  const title = url
    ? opened
      ? 'WhatsApp is opening. Press Send there.'
      : 'One more step: open WhatsApp.'
    : received
      ? 'Your inquiry is saved.'
      : saved === 'saving'
        ? 'Saving your inquiry.'
        : 'Your inquiry has not reached me yet.';

  return (
    <div className="grid gap-14 lg:grid-cols-[1.2fr_1fr] lg:gap-20">
      <div>
        <h1 ref={headingRef} tabIndex={-1} className="text-title">
          {title}
        </h1>
        <p className="mt-6 max-w-lg text-lead text-mute">
          {url
            ? 'Your inquiry is already written in the chat. WhatsApp does not send it until you press Send.'
            : received
              ? 'I will reply using the contact details you gave.'
              : saved === 'saving'
                ? 'This takes a moment.'
                : 'Copy it below and send it to me through any contact option on this site.'}
        </p>

        <ul aria-live="polite" className="mt-10 border-t border-line">
          {saved !== 'not_configured' && (
            <Line state={saved === 'saving' ? 'busy' : received ? 'done' : 'problem'} title="Inquiry record">
              {SAVE_TEXT[saved]}
            </Line>
          )}
          {url && (
            <Line state={opened ? 'done' : 'problem'} title="WhatsApp">
              {opened ? 'Opened in a new tab.' : 'Your browser did not open it. Use the button below.'}
            </Line>
          )}
          {url && (
            <Line state="open" title="Message sent">
              This page cannot check. It is sent once you press Send in WhatsApp.
            </Line>
          )}
        </ul>

        <div className="mt-9 flex flex-wrap gap-3">
          {url && (
            <Button href={url} onClick={onOpened} variant={opened ? 'outline' : 'primary'}>
              <BrandIcon name="whatsapp" className="size-4" />
              {opened ? 'Open WhatsApp again' : 'Open WhatsApp'}
            </Button>
          )}
          {profile.email && (
            <Button
              href={`mailto:${profile.email}?subject=${encodeURIComponent('New service inquiry')}&body=${encodeURIComponent(message.replaceAll('*', ''))}`}
              variant="outline"
              icon={Mail}
            >
              Email it instead
            </Button>
          )}
          <Button variant={reachable ? 'outline' : 'primary'} icon={Copy} onClick={copy}>
            Copy the inquiry
          </Button>
        </div>
        {!received && saved !== 'saving' && (
          <Button variant="quiet" onClick={onEdit} className="mt-4 -ml-4 px-4">
            Go back and edit
          </Button>
        )}
      </div>
      <div>
        <h2 className="mb-4 font-sans text-sm font-normal text-mute">Your inquiry</h2>
        <pre className="max-h-[32rem] overflow-y-auto rounded-md border border-line bg-panel p-5 font-sans text-[0.95rem] leading-relaxed break-words whitespace-pre-wrap">
          {message.replaceAll('*', '')}
        </pre>
      </div>
    </div>
  );
}

function Line({ state, title, children }: { state: 'done' | 'problem' | 'busy' | 'open'; title: string; children: ReactNode }) {
  const icon = {
    done: <Check className="size-5 text-accent" aria-hidden />,
    problem: <TriangleAlert className="size-5 text-danger" aria-hidden />,
    busy: <LoaderCircle className="size-5 animate-spin text-mute" aria-hidden />,
    open: <CircleDashed className="size-5 text-mute" aria-hidden />,
  }[state];
  return (
    <li className="flex gap-4 border-b border-line py-4">
      <span className="pt-0.5">{icon}</span>
      <div>
        <p className="font-medium">{title}</p>
        <p className="text-mute">{children}</p>
      </div>
    </li>
  );
}
