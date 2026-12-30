import type { Session } from '@supabase/supabase-js';
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { getSupabase } from '../lib/supabase';

type Access = 'checking' | 'signed_out' | 'refused' | 'admin' | 'error';

interface AuthValue {
  access: Access;
  email: string;
  signOut: () => Promise<void>;
}
const AuthContext = createContext<AuthValue>({ access: 'checking', email: '', signOut: async () => {} });
export const useAuth = () => useContext(AuthContext);

/**
 * Decides which screens to show. This is a convenience, not the protection:
 * every read and write is checked again by the database's own policies.
 */
export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null | undefined>(undefined);
  const [access, setAccess] = useState<Access>('checking');
  const userId = session?.user.id;

  useEffect(() => {
    let unsubscribe = () => {};
    let current = true;
    getSupabase().then(
      (db) => {
        if (!current) return;
        const { data } = db.auth.onAuthStateChange((_event, next) => setSession(next));
        unsubscribe = () => data.subscription.unsubscribe();
      },
      () => current && setAccess('error'),
    );
    return () => {
      current = false;
      unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (session === undefined) return;
    if (!userId) {
      setAccess('signed_out');
      return;
    }
    let current = true;
    setAccess('checking');
    getSupabase()
      .then((db) => db.from('user_roles').select('role').eq('user_id', userId).eq('role', 'admin').maybeSingle())
      .then(({ data, error }) => current && setAccess(error ? 'error' : data ? 'admin' : 'refused'))
      .catch(() => current && setAccess('error'));
    return () => {
      current = false;
    };
  }, [userId, session === undefined]);

  const signOut = async () => {
    const db = await getSupabase();
    // Local sign-out works offline and does not end sessions on other devices.
    await db.auth.signOut({ scope: 'local' });
  };
  return <AuthContext value={{ access, email: session?.user.email ?? '', signOut }}>{children}</AuthContext>;
}
