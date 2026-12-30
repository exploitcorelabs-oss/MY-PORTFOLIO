import { Button } from './ui/Button';
import { Reveal } from './ui/Reveal';

export function ClosingCta({
  id,
  title = 'Have an idea worth building?',
  text = "Let's turn your ideas into something meaningful.",
  action = 'Start a Conversation',
  to = '/book',
}: {
  id?: string;
  title?: string;
  text?: string;
  action?: string;
  to?: string;
}) {
  return (
    <section id={id} className="relative isolate overflow-hidden border-t border-line">
      {/* Rings spreading out from the button, like a signal being sent. */}
      <svg
        viewBox="0 0 1200 600"
        preserveAspectRatio="xMaxYMid slice"
        aria-hidden
        className="absolute inset-0 -z-10 size-full opacity-60 max-sm:translate-x-1/4 max-sm:-translate-y-1/3 sm:opacity-100"
      >
        {Array.from({ length: 13 }, (_, i) => (
          <circle
            key={i}
            cx={985}
            cy={330}
            r={34 + i * 46}
            fill="none"
            stroke={i % 4 === 0 ? 'var(--color-accent)' : 'var(--color-fg)'}
            strokeOpacity={i % 4 === 0 ? 0.5 - i * 0.03 : 0.12 - i * 0.006}
            strokeDasharray={i % 4 === 0 ? `${40 + i * 18} ${18 + i * 6}` : undefined}
            className={i % 4 === 0 ? 'art-spin' : undefined}
          />
        ))}
        <circle cx={985} cy={330} r={7} fill="var(--color-accent)" />
      </svg>
      <div className="shell section-y">
        <Reveal>
          <h2 className="max-w-3xl text-hero">{title}</h2>
          <p className="mt-7 max-w-md text-lead text-mute">{text}</p>
          <div className="mt-10">
            <Button to={to} arrow magnetic>
              {action}
            </Button>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
