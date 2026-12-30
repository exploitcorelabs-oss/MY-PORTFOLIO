import { AnimatePresence, m } from 'framer-motion';
import { Menu, X } from 'lucide-react';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { useSite } from '../../context/site';
import { SocialLinks } from '../SocialLinks';
import { Button } from '../ui/Button';
import { NAV_LINKS } from './nav-links';

export function Nav() {
  const { profile } = useSite();
  const { pathname } = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [marker, setMarker] = useState<{ x: number; width: number } | null>(null);
  const list = useRef<HTMLUListElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => setOpen(false), [pathname]);

  // One underline that slides to the current page.
  useLayoutEffect(() => {
    const measure = () => {
      const active = list.current?.querySelector<HTMLElement>('a[aria-current="page"]');
      setMarker(active ? { x: active.offsetLeft, width: active.offsetWidth } : null);
    };
    measure();
    document.fonts?.ready.then(measure);
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [pathname]);

  // While the mobile menu is open: lock scrolling, keep focus inside, close on Escape.
  useEffect(() => {
    if (!open) return;
    const focusable = () => [toggle.current!, ...menu.current!.querySelectorAll<HTMLElement>('a, button')];
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
        toggle.current?.focus();
      }
      if (event.key === 'Tab') {
        const items = focusable();
        const index = items.indexOf(document.activeElement as HTMLElement);
        const next = (index + (event.shiftKey ? -1 : 1) + items.length) % items.length;
        event.preventDefault();
        items[next]?.focus();
      }
    };
    const wide = window.matchMedia('(min-width: 1024px)');
    const onWide = () => wide.matches && setOpen(false);
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    wide.addEventListener('change', onWide);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
      wide.removeEventListener('change', onWide);
    };
  }, [open]);

  return (
    <header className="fixed inset-x-0 top-0 z-50">
      <div
        aria-hidden
        className={`absolute inset-0 border-b transition-[background-color,border-color,backdrop-filter] duration-300 ${
          open
            ? 'border-line bg-ink'
            : scrolled
              ? 'border-line bg-ink/75 backdrop-blur-md'
              : 'border-transparent bg-transparent'
        }`}
      />
      <nav aria-label="Main" className="shell relative flex h-18 items-center justify-between gap-6">
        <Link to="/" className="font-display text-[0.95rem] font-semibold tracking-[0.02em] uppercase">
          {profile.full_name}
        </Link>

        <ul ref={list} className="relative hidden items-center gap-9 lg:flex">
          {NAV_LINKS.map((link) => (
            <li key={link.to}>
              <NavLink
                to={link.to}
                end={link.to === '/'}
                className={({ isActive }) =>
                  `block py-6 text-[0.925rem] transition-colors ${isActive ? 'text-fg' : 'text-mute hover:text-fg'}`
                }
              >
                {link.label}
              </NavLink>
            </li>
          ))}
          {marker && (
            <li
              aria-hidden
              className="absolute bottom-0 left-0 h-0.5 bg-accent transition-[transform,width] duration-500 ease-out-expo"
              style={{ width: marker.width, transform: `translateX(${marker.x}px)` }}
            />
          )}
        </ul>

        <div className="hidden lg:block">
          <Button to="/book" size="sm" variant="outline">
            Let's Talk
          </Button>
        </div>

        <button
          ref={toggle}
          type="button"
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? 'Close menu' : 'Open menu'}
          onClick={() => setOpen((value) => !value)}
          className="-mr-3 flex size-12 items-center justify-center lg:hidden"
        >
          {open ? <X className="size-6" aria-hidden /> : <Menu className="size-6" aria-hidden />}
        </button>
      </nav>

      <AnimatePresence>
        {open && (
          <m.div
            ref={menu}
            id="mobile-menu"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-x-0 top-18 bottom-0 overflow-y-auto bg-ink lg:hidden"
          >
            <div className="shell flex min-h-full flex-col justify-between gap-10 pt-6 pb-10">
              <ul>
                {NAV_LINKS.map((link, i) => (
                  <m.li
                    key={link.to}
                    initial={{ opacity: 0, y: 18 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.04 + i * 0.045, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                    className="border-b border-line"
                  >
                    <NavLink
                      to={link.to}
                      end={link.to === '/'}
                      onClick={() => setOpen(false)}
                      className={({ isActive }) =>
                        `flex items-center justify-between py-4 font-display text-[2rem] leading-tight tracking-tight ${isActive ? 'text-fg' : 'text-mute'}`
                      }
                    >
                      {({ isActive }) => (
                        <>
                          {link.label}
                          {isActive && <span className="size-2 rounded-full bg-accent" aria-hidden />}
                        </>
                      )}
                    </NavLink>
                  </m.li>
                ))}
              </ul>
              <div className="space-y-7">
                <Button to="/book" arrow onClick={() => setOpen(false)} className="w-full">
                  Let's Talk
                </Button>
                <SocialLinks />
              </div>
            </div>
          </m.div>
        )}
      </AnimatePresence>
    </header>
  );
}
