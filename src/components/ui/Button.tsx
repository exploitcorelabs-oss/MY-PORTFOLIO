import { ArrowRight, LoaderCircle, type LucideIcon } from 'lucide-react';
import { useRef, type MouseEventHandler, type PointerEvent, type ReactNode } from 'react';
import { Link } from 'react-router-dom';

type Variant = 'primary' | 'outline' | 'quiet' | 'danger';

interface ButtonProps {
  children: ReactNode;
  variant?: Variant;
  size?: 'md' | 'sm';
  /** Internal route. */
  to?: string;
  /** External address, or mailto. */
  href?: string;
  type?: 'button' | 'submit';
  icon?: LucideIcon;
  arrow?: boolean;
  /** Leans slightly towards the pointer. Keep for main calls to action. */
  magnetic?: boolean;
  busy?: boolean;
  disabled?: boolean;
  onClick?: MouseEventHandler;
  className?: string;
}

const VARIANTS: Record<Variant, string> = {
  primary: 'bg-accent text-ink hover:bg-[#3ad673] font-semibold',
  outline: 'border border-line-strong text-fg hover:border-fg/50 hover:bg-fg/[0.04] font-medium',
  quiet: 'text-mute hover:text-fg hover:bg-fg/[0.06] font-medium',
  danger: 'border border-danger/40 text-danger hover:bg-danger/10 font-medium',
};

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  to,
  href,
  type = 'button',
  icon: Icon,
  arrow,
  magnetic,
  busy,
  disabled,
  onClick,
  className = '',
}: ButtonProps) {
  const wrapper = useRef<HTMLSpanElement>(null);
  const classes = [
    'group/btn inline-flex items-center justify-center gap-2.5 rounded-md transition-[background-color,border-color,color,opacity] duration-200',
    size === 'md' ? 'min-h-12 px-6 text-[0.95rem]' : 'min-h-10 px-4 text-sm',
    VARIANTS[variant],
    disabled || busy ? 'pointer-events-none opacity-60' : '',
    className,
  ].join(' ');

  const content = (
    <>
      {busy ? (
        <LoaderCircle className="size-4 animate-spin" aria-hidden />
      ) : (
        Icon && <Icon className="size-4" aria-hidden />
      )}
      {children}
      {arrow && (
        <ArrowRight className="size-4 transition-transform duration-300 group-hover/btn:translate-x-1" aria-hidden />
      )}
    </>
  );

  const element = to ? (
    <Link to={to} onClick={onClick} className={classes}>
      {content}
    </Link>
  ) : href ? (
    <a
      href={href}
      onClick={onClick}
      className={classes}
      {...(href.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
    >
      {content}
    </a>
  ) : (
    <button
      type={type}
      onClick={onClick}
      // Keeps focus in the field until the click lands. Otherwise blur validation can
      // add or remove an error line, move the button, and lose the click.
      onMouseDown={type === 'submit' ? (event) => event.preventDefault() : undefined}
      disabled={disabled || busy}
      aria-busy={busy || undefined}
      className={classes}
    >
      {content}
    </button>
  );
  if (!magnetic) return element;

  const lean = (event: PointerEvent) => {
    const node = wrapper.current;
    if (!node || event.pointerType !== 'mouse' || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const box = node.getBoundingClientRect();
    const x = (event.clientX - box.left - box.width / 2) * 0.18;
    const y = (event.clientY - box.top - box.height / 2) * 0.28;
    node.style.transform = `translate(${x}px, ${y}px)`;
  };
  return (
    <span
      ref={wrapper}
      onPointerMove={lean}
      onPointerLeave={() => wrapper.current && (wrapper.current.style.transform = '')}
      className="inline-flex transition-transform duration-300 ease-out-expo max-sm:w-full max-sm:[&>*]:w-full"
    >
      {element}
    </span>
  );
}
