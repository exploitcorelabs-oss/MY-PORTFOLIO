import { useSite } from '../context/site';
import { safeUrl } from '../lib/format';
import { SOCIALS } from '../lib/types';
import { BrandIcon } from './BrandIcon';

/** Lists only the profiles that have an address, so there is never a dead link. */
export function useSocials() {
  const { profile } = useSite();
  return SOCIALS.flatMap((social) => {
    const url = safeUrl(profile.social_links[social.key]);
    return url ? [{ ...social, url }] : [];
  });
}

export function SocialLinks({ className = '' }: { className?: string }) {
  const socials = useSocials();
  if (!socials.length) return null;
  return (
    <ul className={`flex flex-wrap gap-1 ${className}`}>
      {socials.map((social) => (
        <li key={social.key}>
          <a
            href={social.url}
            target="_blank"
            rel="me noopener noreferrer"
            aria-label={social.label}
            className="flex size-11 items-center justify-center rounded-md text-mute transition-colors hover:bg-fg/[0.06] hover:text-accent"
          >
            <BrandIcon name={social.key} className="size-[1.15rem]" />
          </a>
        </li>
      ))}
    </ul>
  );
}
