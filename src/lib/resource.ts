import { useCallback, useEffect, useState } from 'react';

const cache = new Map<string, unknown>();

export interface Resource<T> {
  data: T | undefined;
  error: boolean;
  loading: boolean;
  reload: () => void;
}

/** Loads data once per visit and shares it between pages. `key` identifies the loader. */
export function useResource<T>(key: string, load: () => Promise<T>): Resource<T> {
  const [state, setState] = useState<{ data?: T; error: boolean }>(() => ({
    data: cache.get(key) as T | undefined,
    error: false,
  }));
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (cache.has(key) && attempt === 0) {
      setState({ data: cache.get(key) as T, error: false });
      return;
    }
    let current = true;
    setState((previous) => ({ ...previous, error: false }));
    load().then(
      (data) => {
        cache.set(key, data);
        if (current) setState({ data, error: false });
      },
      () => current && setState((previous) => ({ ...previous, error: true })),
    );
    return () => {
      current = false;
    };
    // `load` is expected to be stable for a given key.
  }, [key, attempt]);

  const reload = useCallback(() => setAttempt((n) => n + 1), []);
  return { ...state, data: state.data, loading: state.data === undefined && !state.error, reload };
}

/** Drops cached public data after an edit in the dashboard. */
export const clearResources = () => cache.clear();
