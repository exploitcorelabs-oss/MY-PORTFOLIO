import { ChevronDown, Mail } from 'lucide-react';
import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { BrandIcon } from '../components/BrandIcon';
import { Button } from '../components/ui/Button';
import { formatDate, formatDateTime } from '../lib/format';
import { INQUIRY_STATUSES, labelOf, type Inquiry, type InquiryStatus } from '../lib/types';
import { whatsappUrl } from '../lib/whatsapp';
import { deleteInquiry, listInquiries, setInquiryStatus } from './api';
import { useAction, useQuery } from './hooks';
import { ConfirmDelete, LoadError, Loading, Title } from './ui';

export function InquiriesPage() {
  const [params, setParams] = useSearchParams();
  const open = params.get('open');
  const [status, setStatus] = useState<InquiryStatus | ''>('');
  const [page, setPage] = useState(0);
  const { data, error, reload } = useQuery(() => listInquiries(status, page), `${status}-${page}`);
  const { run, busy } = useAction();

  return (
    <>
      <Title
        action={
          <label className="flex items-center gap-3 text-sm text-mute">
            Show
            <select
              value={status}
              onChange={(event) => {
                setStatus(event.target.value as InquiryStatus | '');
                setPage(0);
              }}
              className="field w-auto py-2 text-sm"
            >
              <option value="">All inquiries</option>
              {INQUIRY_STATUSES.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </select>
          </label>
        }
      >
        Inquiries
      </Title>
      {error ? (
        <LoadError message={error} onRetry={reload} />
      ) : !data ? (
        <Loading />
      ) : data.rows.length === 0 ? (
        <p className="border-y border-line py-10 text-mute">
          {status ? `No inquiries are marked “${labelOf(INQUIRY_STATUSES, status)}”.` : 'No inquiries yet. They appear here when someone submits the booking form.'}
        </p>
      ) : (
        <>
          <ul className="border-t border-line">
            {data.rows.map((inquiry) => (
              <Row
                key={inquiry.id}
                inquiry={inquiry}
                open={open === inquiry.id}
                busy={busy}
                onToggle={() => setParams(open === inquiry.id ? {} : { open: inquiry.id }, { replace: true })}
                onStatus={async (next) => {
                  if (await run(() => setInquiryStatus(inquiry.id, next), `Marked as ${labelOf(INQUIRY_STATUSES, next).toLowerCase()}.`)) reload();
                }}
                onDelete={async () => {
                  if (await run(() => deleteInquiry(inquiry.id), 'Inquiry deleted.')) reload();
                }}
              />
            ))}
          </ul>
          {data.rows.length < data.total && (
            <Button variant="outline" size="sm" className="mt-6" onClick={() => setPage((n) => n + 1)}>
              Show more ({data.total - data.rows.length} left)
            </Button>
          )}
        </>
      )}
    </>
  );
}

function Row({
  inquiry,
  open,
  busy,
  onToggle,
  onStatus,
  onDelete,
}: {
  inquiry: Inquiry;
  open: boolean;
  busy: boolean;
  onToggle: () => void;
  onStatus: (status: InquiryStatus) => void;
  onDelete: () => void;
}) {
  const panel = `inquiry-${inquiry.id}`;
  const details: [string, string | null][] = [
    ['Company', inquiry.company],
    ['Budget', inquiry.budget],
    ['Preferred date', inquiry.preferred_date && formatDate(inquiry.preferred_date)],
    ['Authorization', inquiry.authorization_confirmed ? 'Client confirmed ownership or permission' : null],
    ['Project description', inquiry.project_description],
    ['Additional requirements', inquiry.additional_requirements],
  ];
  return (
    <li className="border-b border-line">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panel}
        onClick={onToggle}
        className="grid w-full grid-cols-[1fr_auto] items-center gap-x-6 gap-y-1 py-4 text-left hover:bg-fg/[0.03] sm:grid-cols-[1fr_1.2fr_13rem_auto] sm:px-3"
      >
        <span className="font-medium">{inquiry.full_name}</span>
        <span className="text-mute max-sm:col-start-1">{inquiry.service_name}</span>
        <span className="text-sm text-mute max-sm:col-start-1">
          <span className={inquiry.status === 'new' ? 'text-accent' : 'text-fg'}>{labelOf(INQUIRY_STATUSES, inquiry.status)}</span>
          <span className="block">{formatDateTime(inquiry.created_at)}</span>
        </span>
        <ChevronDown className={`size-4 text-mute transition-transform max-sm:col-start-2 max-sm:row-start-1 ${open ? 'rotate-180' : ''}`} aria-hidden />
      </button>
      {open && (
        <div id={panel} className="space-y-6 pt-2 pb-8 sm:px-3">
          <div className="flex flex-wrap gap-3">
            <Button size="sm" href={whatsappUrl(inquiry.whatsapp_number)}>
              <BrandIcon name="whatsapp" className="size-4" />+{inquiry.whatsapp_number}
            </Button>
            <Button size="sm" variant="outline" icon={Mail} href={`mailto:${encodeURIComponent(inquiry.email).replace('%40', '@')}`}>
              {inquiry.email}
            </Button>
          </div>
          <dl className="space-y-4">
            {details
              .filter(([, value]) => value)
              .map(([label, value]) => (
                <div key={label} className="sm:grid sm:grid-cols-[12rem_1fr] sm:gap-6">
                  <dt className="text-mute">{label}</dt>
                  <dd className="max-w-2xl break-words whitespace-pre-line">{value}</dd>
                </div>
              ))}
          </dl>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <label className="flex items-center gap-3 text-sm">
              Status
              <select value={inquiry.status} disabled={busy} onChange={(event) => onStatus(event.target.value as InquiryStatus)} className="field w-auto py-2 text-sm">
                {INQUIRY_STATUSES.map((s) => (
                  <option key={s.value} value={s.value}>
                    {s.label}
                  </option>
                ))}
              </select>
            </label>
            <ConfirmDelete what="inquiry" busy={busy} onConfirm={onDelete} />
          </div>
        </div>
      )}
    </li>
  );
}
