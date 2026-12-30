import { ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useSite } from '../../context/site';
import { whatsappUrl } from '../../lib/whatsapp';
import { BrandIcon } from '../BrandIcon';
import { useSocials } from '../SocialLinks';
import { NAV_LINKS } from './nav-links';

export function Footer() {
  const { profile, settings, whatsapp } = useSite();
  const socials = useSocials();
  return (
    <footer className="relative overflow-hidden border-t border-line">
      <div className="shell grid gap-12 pt-16 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_1.4fr]">
        <p className="max-w-xs text-lead text-mute">{settings.footer.tagline}</p>
        <nav aria-label="Footer">
          <h2 className="mb-4 font-sans text-sm text-mute">Pages</h2>
          <ul className="space-y-1">
            {NAV_LINKS.map((link) => (
              <li key={link.to}>
                <Link to={link.to} className="link-line inline-block py-1">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        {socials.length > 0 && (
          <div>
            <h2 className="mb-4 font-sans text-sm text-mute">Elsewhere</h2>
            <ul className="space-y-1">
              {socials.map((social) => (
                <li key={social.key}>
                  <a href={social.url} target="_blank" rel="me noopener noreferrer" className="link-line inline-block py-1">
                    {social.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        )}
        <div className="lg:col-start-4">
          <h2 className="mb-4 font-sans text-sm text-mute">Start a project</h2>
          {whatsapp ? (
            <a
              href={whatsappUrl(whatsapp)}
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex items-center gap-3 py-1 text-lg"
            >
              <BrandIcon name="whatsapp" className="size-5 text-accent" />
              <span className="link-line">Message on WhatsApp</span>
            </a>
          ) : (
            <Link to="/book" className="group inline-flex items-center gap-2 py-1 text-lg">
              <span className="link-line">Send an inquiry</span>
              <ArrowUpRight className="size-4 text-accent" aria-hidden />
            </Link>
          )}
        </div>
      </div>

      {/* The name, set as wide as the page, with a signal passing underneath. */}
      <div className="mt-16 sm:mt-24" aria-hidden>
        <svg viewBox="0 0 1200 150" className="block w-full">
          <path d="M0 142H1200" stroke="rgba(255,255,255,0.1)" />
          <path
            d="M0 142H1200"
            pathLength={1}
            className="art-trace"
            stroke="var(--color-accent)"
            strokeWidth={1.5}
            style={{ animationDuration: '9s' }}
          />
          <text
            x={600}
            y={124}
            textAnchor="middle"
            textLength={1130}
            lengthAdjust="spacingAndGlyphs"
            fontSize={132}
            fontWeight={600}
            fill="var(--color-fg)"
            fillOpacity={0.09}
            fontFamily="var(--font-display)"
          >
            {profile.full_name.toUpperCase()}
          </text>
        </svg>
      </div>
      <div className="shell flex flex-wrap items-center justify-between gap-x-8 gap-y-2 py-6 text-sm text-mute">
        <p>
          © {new Date().getFullYear()} {profile.full_name}
          {settings.footer.note && <span className="ml-4">{settings.footer.note}</span>}
        </p>
        <p>{profile.location}</p>
      </div>
    </footer>
  );
}
