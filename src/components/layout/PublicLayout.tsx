import { m } from 'framer-motion';
import { Suspense, useEffect, useRef } from 'react';
import { Outlet, useLocation, useNavigationType } from 'react-router-dom';
import { Ambient } from '../background/Ambient';
import { ErrorBoundary } from '../ErrorBoundary';
import { PageLoader } from '../ui/States';
import { Footer } from './Footer';
import { Nav } from './Nav';

export function PublicLayout() {
  const { pathname, hash } = useLocation();
  const navigation = useNavigationType();
  const main = useRef<HTMLElement>(null);
  const firstPage = useRef(true);

  useEffect(() => {
    if (hash) {
      // Lazy pages and loaded data can add the target late, so look for a moment.
      let tries = 0;
      const timer = window.setInterval(() => {
        const target = document.getElementById(decodeURIComponent(hash.slice(1)));
        if (target || ++tries > 30) window.clearInterval(timer);
        target?.scrollIntoView();
      }, 100);
      return () => window.clearInterval(timer);
    }
    if (navigation !== 'POP') window.scrollTo({ top: 0, behavior: 'instant' });
    // Move focus with the page so keyboard and screen-reader users start at the top.
    if (!firstPage.current) main.current?.focus({ preventScroll: true });
    firstPage.current = false;
  }, [pathname, hash, navigation]);

  return (
    <>
      <a
        href="#main"
        className="fixed top-3 left-3 z-[90] -translate-y-20 rounded-md bg-accent px-4 py-2 font-semibold text-ink focus:translate-y-0"
      >
        Skip to content
      </a>
      <Ambient />
      <div key={`sweep-${pathname}`} className="page-sweep" aria-hidden />
      <Nav />
      <main id="main" ref={main} tabIndex={-1} className="min-h-svh">
        <ErrorBoundary key={pathname}>
          <Suspense fallback={<PageLoader />}>
            <m.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            >
              <Outlet />
            </m.div>
          </Suspense>
        </ErrorBoundary>
      </main>
      <Footer />
    </>
  );
}
