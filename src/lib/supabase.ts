import type { SupabaseClient } from '@supabase/supabase-js';
import { env, hasDatabase } from './env';

let client: Promise<SupabaseClient> | null = null;

/** Loads the Supabase client on first use, so it stays out of the initial bundle. */
export function getSupabase(): Promise<SupabaseClient> {
  if (!hasDatabase) return Promise.reject(new Error('No database is configured.'));
  client ??= import('@supabase/supabase-js')
    .then(({ createClient }) => createClient(env.supabaseUrl, env.supabaseKey))
    .catch((error) => {
      client = null;
      throw error;
    });
  return client;
}
