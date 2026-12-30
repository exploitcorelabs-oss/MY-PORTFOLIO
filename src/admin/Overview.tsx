import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { formatDateTime } from '../lib/format';
import { INQUIRY_STATUSES, labelOf } from '../lib/types';
import { loadOverview } from './api';
import { useQuery } from './hooks';
import { LoadError, Loading, Title } from './ui';

export function Overview() {
  const { data, error, reload } = useQuery(loadOverview);
  return (
    <>
      <Title>Overview</Title>
      {error ? (
        <LoadError message={error} onRetry={reload} />
      ) : !data ? (
        <Loading rows={6} />
      ) : (
        <>
          <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-md border border-line bg-line sm:grid-cols-4">
            {[
              ['Total projects', data.total],
              ['Published', data.published],
              ['Drafts', data.drafts],
              ['Active (in progress)', data.active],
            ].map(([label, value]) => (
              <div key={label} className="flex flex-col-reverse justify-end bg-ink p-5">
                <dt className="text-sm text-mute">{label}</dt>
                <dd className="font-display text-4xl tracking-tight">{value}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-12 mb-4 flex flex-wrap items-baseline justify-between gap-3">
            <h2 className="text-xl tracking-tight">Recent inquiries</h2>
            <Link to="/admin/inquiries" className="group flex items-center gap-2 text-sm text-mute hover:text-fg">
              {data.inquiries} in total, {data.unread} new
              <ArrowRight className="size-4" aria-hidden />
            </Link>
          </div>
          {data.recent.length === 0 ? (
            <p className="border-y border-line py-10 text-mute">No inquiries yet. They appear here when someone submits the booking form.</p>
          ) : (
            <ul className="border-t border-line">
              {data.recent.map((inquiry) => (
                <li key={inquiry.id} className="border-b border-line">
                  <Link to={`/admin/inquiries?open=${inquiry.id}`} className="grid gap-x-6 gap-y-1 py-4 hover:bg-fg/[0.03] sm:grid-cols-[1fr_1.2fr_auto] sm:px-3">
                    <span className="font-medium">{inquiry.full_name}</span>
                    <span className="text-mute">{inquiry.service_name}</span>
                    <span className="flex gap-4 text-sm text-mute">
                      <span className={inquiry.status === 'new' ? 'text-accent' : ''}>{labelOf(INQUIRY_STATUSES, inquiry.status)}</span>
                      {formatDateTime(inquiry.created_at)}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </>
  );
}
