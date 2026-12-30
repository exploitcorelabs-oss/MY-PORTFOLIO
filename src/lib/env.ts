const clean = (value: string | undefined) => (value ?? '').trim();

export const env = {
  supabaseUrl: clean(import.meta.env.VITE_SUPABASE_URL).replace(/\/$/, ''),
  supabaseKey: clean(import.meta.env.VITE_SUPABASE_ANON_KEY),
  siteUrl: clean(import.meta.env.VITE_SITE_URL).replace(/\/$/, ''),
  whatsapp: clean(import.meta.env.VITE_WHATSAPP_NUMBER).replace(/\D/g, ''),
};

/** False when the site should run on its starter content. */
export const hasDatabase = Boolean(env.supabaseUrl && env.supabaseKey);

export const siteOrigin = () => env.siteUrl || window.location.origin;
