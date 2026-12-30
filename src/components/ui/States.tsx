import { RotateCw } from 'lucide-react';
import type { ReactNode } from 'react';
import { Button } from './Button';

export function ErrorState({ title, onRetry }: { title: string; onRetry: () => void }) {
  return (
    <div role="alert" className="border-y border-line py-14">
      <h2 className="text-heading">{title}</h2>
      <p className="mt-3 max-w-md text-mute">Check your connection, then try again.</p>
      <Button variant="outline" size="sm" icon={RotateCw} onClick={onRetry} className="mt-6">
        Try again
      </Button>
    </div>
  );
}

export function EmptyState({ title, children, action }: { title: string; children?: ReactNode; action?: ReactNode }) {
  return (
    <div className="border-y border-line py-14">
      <h2 className="text-heading">{title}</h2>
      {children && <p className="mt-3 max-w-md text-mute">{children}</p>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}

export function PageLoader() {
  return (
    <div role="status" className="shell pt-40 pb-32">
      <span className="sr-only">Loading</span>
      <div className="skeleton h-5 w-40" />
      <div className="skeleton mt-6 h-16 max-w-2xl" />
      <div className="skeleton mt-4 h-16 max-w-lg" />
      <div className="skeleton mt-14 aspect-[21/9] w-full" />
    </div>
  );
}
