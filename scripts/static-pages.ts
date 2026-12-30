/**
 * Link previews and some crawlers read HTML without running scripts. After the
 * build, this writes one HTML file per public route with its own title,
 * description and social tags, plus sitemap.xml and robots.txt.
 *
 * Projects published after a build still work and carry correct metadata in the
 * browser; they join the sitemap and get static previews on the next build.
 */
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import type { Plugin } from 'vite';
import { starterProjects, starterSite } from '../src/content/starter.ts';

interface Options {
  siteUrl: string;
  supabaseUrl: string;
  supabaseKey: string;
}
interface Page {
  path: string;
  title: string;
  description: string;
  image?: string | null;
  noindex?: boolean;
}
type ProjectRow = { slug: string; title: string; short_description: string; thumbnail_url: string | null };

const escape = (value: string) =>
  value.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);

async function load({ supabaseUrl, supabaseKey }: Options) {
  const fallback = { projects: starterProjects as ProjectRow[], seo: starterSite.settings.seo };
  if (!supabaseUrl || !supabaseKey) return fallback;
  const get = async (query: string) => {
    const response = await fetch(`${supabaseUrl.replace(/\/$/, '')}/rest/v1/${query}`, {
      headers: { apikey: supabaseKey },
      signal: AbortSignal.timeout(15_000),
    });
    if (!response.ok) throw new Error(`${response.status} ${response.statusText}`);
    return response.json();
  };
  try {
    const [projects, settings] = await Promise.all([
      get('projects?select=slug,title,short_description,thumbnail_url&published=is.true&order=display_order'),
      get('site_settings?select=setting_value&setting_key=eq.seo'),
    ]);
    return {
      projects: projects as ProjectRow[],
      seo: { ...fallback.seo, ...(settings[0]?.setting_value as Partial<typeof fallback.seo>) },
    };
  } catch (error) {
    console.warn(`Could not read content from Supabase, so static pages use starter content (${String(error)}).`);
    return fallback;
  }
}

export function staticPages(options: Options): Plugin {
  let outDir = 'dist';
  const site = options.siteUrl.replace(/\/$/, '');

  return {
    name: 'static-pages',
    apply: 'build',
    configResolved(config) {
      outDir = resolve(config.root, config.build.outDir);
    },
    async closeBundle() {
      const { projects, seo } = await load(options);
      const pages: Page[] = [
        { path: '/', title: `${seo.title} | Building technology. Exploring security. Creating impact`, description: seo.description },
        { path: '/about', title: `About | ${seo.title}`, description: seo.description },
        { path: '/projects', title: `Projects | ${seo.title}`, description: `Software, web platforms, cybersecurity and local AI projects by ${seo.title}.` },
        { path: '/services', title: `Services | ${seo.title}`, description: 'Website and software development, cybersecurity assessments, infrastructure, automation and AI integration services.' },
        { path: '/contact', title: `Contact | ${seo.title}`, description: `Contact ${seo.title} about a project, a security assessment or a collaboration.` },
        { path: '/book', title: `Start a project | ${seo.title}`, description: 'Choose a service, describe your project and send the inquiry on WhatsApp.' },
        ...projects.map((p) => ({ path: `/projects/${p.slug}`, title: `${p.title} | ${seo.title}`, description: p.short_description, image: p.thumbnail_url })),
      ];
      const template = await readFile(join(outDir, 'index.html'), 'utf8');

      const render = (page: Page) => {
        const url = site + page.path;
        const image = page.image || (site ? `${site}/og.png` : '/og.png');
        const tags = [
          `<title data-static>${escape(page.title)}</title>`,
          ...[
            ['name', 'description', page.description],
            ...(page.noindex ? [['name', 'robots', 'noindex']] : []),
            ['property', 'og:site_name', seo.title],
            ['property', 'og:type', 'website'],
            ['property', 'og:title', page.title],
            ['property', 'og:description', page.description],
            ['property', 'og:image', image],
            ...(site ? [['property', 'og:url', url]] : []),
            ['name', 'twitter:card', 'summary_large_image'],
            ['name', 'twitter:title', page.title],
            ['name', 'twitter:description', page.description],
            ['name', 'twitter:image', image],
          ].map(([key, name, content]) => `<meta data-static ${key}="${name}" content="${escape(content!)}" />`),
          ...(site ? [`<link data-static rel="canonical" href="${escape(url)}" />`] : []),
        ];
        return template.replace('<!--head-->', () => tags.join('\n    '));
      };

      for (const page of pages) {
        const file = join(outDir, page.path, 'index.html');
        await mkdir(dirname(file), { recursive: true });
        await writeFile(file, render(page));
      }
      // Served for every address without its own file, including /admin and unknown pages.
      await writeFile(join(outDir, 'app.html'), render({ path: '/', title: seo.title, description: seo.description }).replace(/\s*<link data-static rel="canonical"[^>]*>/, ''));

      await writeFile(
        join(outDir, 'robots.txt'),
        `User-agent: *\nDisallow: /admin\n${site ? `\nSitemap: ${site}/sitemap.xml\n` : ''}`,
      );
      if (site) {
        const urls = pages.map((page) => `  <url><loc>${escape(site + page.path)}</loc></url>`).join('\n');
        await writeFile(
          join(outDir, 'sitemap.xml'),
          `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
        );
      } else {
        console.warn('VITE_SITE_URL is not set, so no sitemap or canonical addresses were written.');
      }
    },
  };
}
