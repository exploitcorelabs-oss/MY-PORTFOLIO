import { Helmet } from 'react-helmet-async';
import { useLocation } from 'react-router-dom';
import { useSite } from '../context/site';
import { siteOrigin } from '../lib/env';

interface SeoProps {
  /** Page name. Omit on the home page. */
  title?: string;
  description?: string;
  image?: string | null;
  type?: 'website' | 'article' | 'profile';
  noindex?: boolean;
  jsonLd?: object;
}

export function Seo({ title, description, image, type = 'website', noindex, jsonLd }: SeoProps) {
  const { settings } = useSite();
  const { pathname } = useLocation();
  const origin = siteOrigin();
  const name = settings.seo.title;
  const fullTitle = title ? `${title} | ${name}` : `${name} | ${settings.footer.tagline.replace(/\.$/, '')}`;
  const summary = description || settings.seo.description;
  const url = origin + (pathname === '/' ? '/' : pathname.replace(/\/$/, ''));
  const picture = image || `${origin}/og.png`;
  return (
    <>
      <Helmet>
        <title>{fullTitle}</title>
        <meta name="description" content={summary} />
        <link rel="canonical" href={url} />
        {noindex && <meta name="robots" content="noindex" />}
        <meta property="og:site_name" content={name} />
        <meta property="og:type" content={type} />
        <meta property="og:title" content={fullTitle} />
        <meta property="og:description" content={summary} />
        <meta property="og:url" content={url} />
        <meta property="og:image" content={picture} />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={fullTitle} />
        <meta name="twitter:description" content={summary} />
        <meta name="twitter:image" content={picture} />
      </Helmet>
      {jsonLd && (
        <script
          type="application/ld+json"
          // "<" is escaped so stored text can never close the script element.
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
        />
      )}
    </>
  );
}
