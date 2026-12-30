import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig, loadEnv } from 'vite';
import { staticPages } from './scripts/static-pages.ts';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_');
  return {
    plugins: [
      react(),
      tailwindcss(),
      staticPages({
        // On Vercel the production domain is known even when VITE_SITE_URL is not set.
        siteUrl:
          env.VITE_SITE_URL ||
          (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : ''),
        supabaseUrl: env.VITE_SUPABASE_URL ?? '',
        supabaseKey: env.VITE_SUPABASE_ANON_KEY ?? '',
      }),
    ],
    build: { target: 'es2022' },
  };
});
