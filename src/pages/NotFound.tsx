import { useLocation } from 'react-router-dom';
import { Seo } from '../components/Seo';
import { Button } from '../components/ui/Button';

export default function NotFound({ what = 'page' }: { what?: 'page' | 'project' }) {
  const { pathname } = useLocation();
  return (
    <section className="shell relative flex min-h-svh flex-col justify-center pt-28 pb-20">
      <Seo title={what === 'project' ? 'Project not found' : 'Page not found'} noindex />
      <svg viewBox="0 0 900 340" aria-hidden className="mb-10 w-full max-w-4xl">
        <defs>
          <clipPath id="digits">
            <text x={0} y={300} fontSize={390} fontWeight={700} fontFamily="var(--font-display)" letterSpacing={-14}>
              404
            </text>
          </clipPath>
        </defs>
        <g clipPath="url(#digits)" stroke="var(--color-fg)">
          {Array.from({ length: 34 }, (_, i) => (
            <path key={i} d={`M0 ${8 + i * 10}H900`} strokeWidth={1 + i * 0.17} opacity={0.75} />
          ))}
        </g>
        <path d="M0 168H330l26-40 30 90 34-128 30 78H900" fill="none" stroke="var(--color-ink)" strokeWidth={16} />
        <path
          d="M0 168H330l26-40 30 90 34-128 30 78H900"
          pathLength={1}
          className="art-trace"
          fill="none"
          stroke="var(--color-accent)"
          strokeWidth={4}
        />
      </svg>
      <h1 className="text-title">{what === 'project' ? 'That project is not here.' : 'Nothing answers at this address.'}</h1>
      <p className="mt-5 max-w-lg text-lead text-mute">
        <code className="tech break-all text-fg">{pathname}</code> does not exist, or it has moved.
      </p>
      <div className="mt-9 flex flex-wrap gap-3">
        <Button to={what === 'project' ? '/projects' : '/'} arrow>
          {what === 'project' ? 'See all projects' : 'Go to the homepage'}
        </Button>
        <Button to="/contact" variant="outline">
          Contact me
        </Button>
      </div>
    </section>
  );
}
