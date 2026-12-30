import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { starterSite } from '../content/starter';
import { fetchSite } from '../lib/data';
import { env, hasDatabase } from '../lib/env';
import type { SiteData } from '../lib/types';

const STORAGE_KEY = 'de-site-v1';

interface SiteContextValue extends SiteData {
  /** Number from the dashboard, or the environment variable, or an empty string. */
  whatsapp: string;
  refresh: () => void;
}

const SiteContext = createContext<SiteContextValue | null>(null);

function readCached(): SiteData {
  if (hasDatabase) {
    try {
      const cached = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null') as SiteData | null;
      if (cached?.profile && cached.settings) return cached;
    } catch {
      /* Unreadable cache: use the starter content. */
    }
  }
  return starterSite;
}

/** Shows cached or starter text at once, then swaps in the live version. */
export function SiteProvider({ children }: { children: ReactNode }) {
  const [site, setSite] = useState(readCached);
  const [version, setVersion] = useState(0);

  useEffect(() => {
    if (!hasDatabase) return;
    let current = true;
    fetchSite().then(
      (fresh) => {
        if (!current) return;
        setSite(fresh);
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
        } catch {
          /* Storage is full or blocked: the cache is optional. */
        }
      },
      (error) => console.warn('Could not load the profile; showing saved content.', error),
    );
    return () => {
      current = false;
    };
  }, [version]);

  const refresh = useCallback(() => setVersion((n) => n + 1), []);
  const value = useMemo(
    () => ({
      ...site,
      whatsapp: site.profile.whatsapp_number || env.whatsapp,
      refresh,
    }),
    [site, refresh],
  );
  return <SiteContext value={value}>{children}</SiteContext>;
}

export function useSite() {
  const value = useContext(SiteContext);
  if (!value) throw new Error('useSite must be used inside SiteProvider');
  return value;
}
