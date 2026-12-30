import { ArrowUpRight, Mail, MapPin } from 'lucide-react';
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { BrandIcon } from '../components/BrandIcon';
import { PageHeader } from '../components/PageHeader';
import { Seo } from '../components/Seo';
import { useSocials } from '../components/SocialLinks';
import { Reveal } from '../components/ui/Reveal';
import { useSite } from '../context/site';
import { whatsappUrl } from '../lib/whatsapp';

export default function Contact() {
  const { profile, whatsapp } = useSite();
  const socials = useSocials();
  return (
    <>
      <Seo title="Contact" description={`Contact ${profile.full_name} about a project, a security assessment or a collaboration.`} />
      <PageHeader title="Tell me what you're working on.">
        {profile.availability_status && (
          <p className="flex items-center gap-3">
            <span className="live-dot" aria-hidden />
            {profile.availability_status}
          </p>
        )}
      </PageHeader>
      <section className="shell pb-[clamp(6rem,12vw,10rem)]">
        <div className="border-t border-line">
          <Channel to="/book" title="Service inquiry" text="Four short steps. Best when you have a project in mind." icon={null} />
          {whatsapp && (
            <Channel
              href={whatsappUrl(whatsapp, `Hello ${profile.full_name.split(' ')[0]}, I found you through your portfolio.`)}
              title="WhatsApp"
              text="Best for a quick question."
              icon={<BrandIcon name="whatsapp" className="size-6" />}
            />
          )}
          {profile.email && (
            <Channel
              href={`mailto:${profile.email}`}
              title="Email"
              text={profile.email}
              icon={<Mail className="size-6" strokeWidth={1.5} aria-hidden />}
            />
          )}
        </div>
        <Reveal className="mt-14 flex flex-wrap items-start justify-between gap-10">
          {profile.location && (
            <p className="flex items-center gap-3 text-lead">
              <MapPin className="size-5 text-accent" strokeWidth={1.5} aria-hidden />
              {profile.location}
            </p>
          )}
          {socials.length > 0 && (
            <ul className="flex flex-wrap gap-x-8 gap-y-2 text-lead">
              {socials.map((social) => (
                <li key={social.key}>
                  <a href={social.url} target="_blank" rel="me noopener noreferrer" className="link-line">
                    {social.label}
                  </a>
                </li>
              ))}
            </ul>
          )}
        </Reveal>
      </section>
    </>
  );
}

function Channel({ to, href, title, text, icon }: { to?: string; href?: string; title: string; text: string; icon: ReactNode }) {
  const className =
    'group relative flex items-center gap-6 border-b border-line py-9 transition-[padding] duration-500 ease-out-expo sm:py-12 lg:hover:pl-6';
  const body = (
    <>
      <span
        aria-hidden
        className="absolute inset-y-0 left-0 w-0.5 origin-top scale-y-0 bg-accent transition-transform duration-500 ease-out-expo group-hover:scale-y-100"
      />
      <span className="min-w-0 flex-1 lg:grid lg:grid-cols-[1.2fr_1fr] lg:items-center lg:gap-10">
        <span className="flex items-center gap-4 font-display text-[clamp(1.9rem,4.4vw,3.75rem)] leading-none tracking-[-0.04em]">
          {title}
          {icon && <span className="text-accent">{icon}</span>}
        </span>
        <span className="mt-3 block text-lead break-words text-mute lg:mt-0">{text}</span>
      </span>
      <ArrowUpRight
        className="size-7 shrink-0 text-mute transition duration-300 group-hover:translate-x-1 group-hover:-translate-y-1 group-hover:text-accent"
        strokeWidth={1.5}
        aria-hidden
      />
    </>
  );
  return to ? (
    <Link to={to} className={className}>
      {body}
    </Link>
  ) : (
    <a href={href} className={className} {...(href?.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
      {body}
    </a>
  );
}
