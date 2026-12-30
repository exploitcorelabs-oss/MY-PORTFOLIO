import { ArrowDown, ArrowUp, ImagePlus, LoaderCircle, Trash2 } from 'lucide-react';
import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { Button } from '../components/ui/Button';
import { Picture } from '../components/ui/Picture';
import { useToast } from '../context/toast';
import { uploadImage } from './images';

export function Title({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return (
    <div className="mb-9 flex min-h-12 flex-wrap items-center justify-between gap-4">
      <h1 className="text-heading">{children}</h1>
      {action}
    </div>
  );
}

export function Loading({ rows = 5 }: { rows?: number }) {
  return (
    <div role="status" className="space-y-3">
      <span className="sr-only">Loading</span>
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="skeleton h-14" />
      ))}
    </div>
  );
}

export function LoadError({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div role="alert" className="border-y border-line py-10">
      <p className="text-danger">{message}</p>
      <Button size="sm" variant="outline" onClick={onRetry} className="mt-4">
        Try again
      </Button>
    </div>
  );
}

export function Group({ title, hint, children }: { title: string; hint?: ReactNode; children: ReactNode }) {
  return (
    <section className="grid gap-6 border-t border-line py-9 md:grid-cols-[13rem_1fr] md:gap-10">
      <div>
        <h2 className="font-sans text-base font-semibold">{title}</h2>
        {hint && <p className="mt-1.5 text-sm text-mute">{hint}</p>}
      </div>
      <div className="min-w-0 space-y-6">{children}</div>
    </section>
  );
}

export function Toggle({
  checked,
  onChange,
  label,
  hideLabel,
  disabled,
}: {
  checked: boolean;
  onChange: (value: boolean) => void;
  label: string;
  hideLabel?: boolean;
  disabled?: boolean;
}) {
  const id = useId();
  return (
    <span className="inline-flex items-center gap-3">
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={hideLabel ? label : undefined}
        aria-labelledby={hideLabel ? undefined : `${id}-label`}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className={`relative h-6 w-11 shrink-0 rounded-full transition-colors before:absolute before:-inset-2.5 disabled:opacity-50 ${checked ? 'bg-accent' : 'bg-fg/20'}`}
      >
        <span
          aria-hidden
          className={`absolute top-1 left-1 size-4 rounded-full transition-transform ${checked ? 'translate-x-5 bg-ink' : 'bg-fg'}`}
        />
      </button>
      {!hideLabel && (
        <label id={`${id}-label`} htmlFor={id}>
          {label}
        </label>
      )}
    </span>
  );
}

/** Asks for a second press before doing something that cannot be undone. */
export function ConfirmDelete({ what, onConfirm, busy }: { what: string; onConfirm: () => void; busy?: boolean }) {
  const [asking, setAsking] = useState(false);
  const cancel = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (asking) cancel.current?.querySelector('button')?.focus();
  }, [asking]);
  if (!asking)
    return (
      <Button variant="danger" size="sm" icon={Trash2} onClick={() => setAsking(true)}>
        Delete {what}
      </Button>
    );
  return (
    <div ref={cancel} role="group" aria-label={`Delete this ${what} permanently?`} className="flex flex-wrap items-center gap-2">
      <span className="mr-1 text-sm">Delete this {what} permanently?</span>
      <Button variant="quiet" size="sm" onClick={() => setAsking(false)}>
        Keep it
      </Button>
      <Button variant="danger" size="sm" busy={busy} onClick={onConfirm}>
        Delete
      </Button>
    </div>
  );
}

export function MoveButtons({ index, total, name, onMove, disabled }: { index: number; total: number; name: string; onMove: (to: number) => void; disabled?: boolean }) {
  const style = 'flex size-9 items-center justify-center rounded-md text-mute hover:bg-fg/[0.06] hover:text-fg disabled:pointer-events-none disabled:opacity-25';
  return (
    <span className="flex">
      <button type="button" className={style} disabled={disabled || index === 0} aria-label={`Move ${name} up`} onClick={() => onMove(index - 1)}>
        <ArrowUp className="size-4" aria-hidden />
      </button>
      <button type="button" className={style} disabled={disabled || index === total - 1} aria-label={`Move ${name} down`} onClick={() => onMove(index + 1)}>
        <ArrowDown className="size-4" aria-hidden />
      </button>
    </span>
  );
}

export function reorder<T>(list: T[], from: number, to: number): T[] {
  const next = [...list];
  next.splice(to, 0, ...next.splice(from, 1));
  return next;
}

export function SaveBar({ busy, dirty, label = 'Save changes', children }: { busy: boolean; dirty: boolean; label?: string; children?: ReactNode }) {
  return (
    <div className="sticky bottom-0 z-20 -mx-5 flex flex-wrap items-center justify-between gap-4 border-t border-line bg-ink px-5 py-4 sm:-mx-8 sm:px-8">
      <div>{children}</div>
      <div className="flex items-center gap-4">
        <span className="text-sm text-mute" role="status">
          {dirty ? 'Unsaved changes' : ''}
        </span>
        <Button type="submit" size="sm" busy={busy} disabled={!dirty}>
          {label}
        </Button>
      </div>
    </div>
  );
}

/** Picks files, uploads them, and reports each new address. */
export function UploadButton({
  folder,
  multiple,
  label,
  onUploaded,
}: {
  folder: 'projects' | 'profile';
  multiple?: boolean;
  label: string;
  onUploaded: (urls: string[]) => void;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const toast = useToast();
  const upload = async (files: File[]) => {
    setBusy(true);
    const urls: string[] = [];
    for (const file of files) {
      try {
        urls.push(await uploadImage(file, folder));
      } catch (error) {
        toast(`${file.name}: ${error instanceof Error ? error.message : 'upload failed.'}`, 'error');
      }
    }
    if (urls.length) onUploaded(urls);
    setBusy(false);
  };
  return (
    <>
      <input
        ref={input}
        type="file"
        accept="image/png,image/jpeg,image/webp,image/avif"
        multiple={multiple}
        aria-label={label}
        tabIndex={-1}
        className="sr-only"
        onChange={(event) => {
          const files = [...(event.target.files ?? [])];
          event.target.value = '';
          if (files.length) void upload(files);
        }}
      />
      <Button size="sm" variant="outline" icon={busy ? LoaderCircle : ImagePlus} busy={busy} onClick={() => input.current?.click()}>
        {busy ? 'Uploading' : label}
      </Button>
    </>
  );
}

export function ImageField({
  url,
  folder,
  onChange,
  ratio = 'aspect-video w-72',
  children,
}: {
  url: string | null;
  folder: 'projects' | 'profile';
  onChange: (url: string | null) => void;
  ratio?: string;
  children?: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-start gap-6">
      {url ? (
        <div className={`relative max-w-full overflow-hidden rounded-md bg-card ${ratio}`}>
          <Picture key={url} src={url} alt="" sizes="288px" className="absolute inset-0 size-full object-cover" />
        </div>
      ) : (
        children
      )}
      <div className="flex flex-col items-start gap-2">
        <UploadButton folder={folder} label={url ? 'Replace image' : 'Upload image'} onUploaded={([next]) => next && onChange(next)} />
        {url && (
          <Button size="sm" variant="quiet" onClick={() => onChange(null)}>
            Remove image
          </Button>
        )}
      </div>
    </div>
  );
}
