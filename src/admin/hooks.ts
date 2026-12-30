import { useCallback, useEffect, useState } from 'react';
import { useSite } from '../context/site';
import { useToast } from '../context/toast';
import { clearResources } from '../lib/resource';

/** Loads fresh data each time a dashboard screen opens. */
export function useQuery<T>(load: () => Promise<T>, key = '') {
  const [data, setData] = useState<T>();
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let current = true;
    setError('');
    load().then(
      (value) => current && setData(value),
      (reason: Error) => current && setError(reason.message || 'The data did not load.'),
    );
    return () => {
      current = false;
    };
    // Reload when the key changes; `load` is recreated on every render.
  }, [key, attempt]);
  const reload = useCallback(() => setAttempt((n) => n + 1), []);
  return { data, error, reload, setData };
}

/** Runs a change, reports the outcome, and makes the public pages reload their data. */
export function useAction() {
  const toast = useToast();
  const { refresh } = useSite();
  const [busy, setBusy] = useState(false);
  const run = useCallback(
    async (action: () => Promise<unknown>, success?: string): Promise<boolean> => {
      setBusy(true);
      try {
        await action();
        clearResources();
        refresh();
        if (success) toast(success);
        return true;
      } catch (error) {
        toast(error instanceof Error ? error.message : 'Something went wrong. Try again.', 'error');
        return false;
      } finally {
        setBusy(false);
      }
    },
    [toast, refresh],
  );
  return { run, busy };
}

/** Asks before the tab closes while a form has unsaved changes. */
export function useUnsavedWarning(dirty: boolean) {
  useEffect(() => {
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);
}
