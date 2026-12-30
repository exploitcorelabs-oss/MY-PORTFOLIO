import { PageHeader } from '../components/PageHeader';
import { ClosingCta } from '../components/ClosingCta';
import { Seo } from '../components/Seo';
import { SocialLinks, useSocials } from '../components/SocialLinks';
import { Picture } from '../components/ui/Picture';
import { Prose } from '../components/ui/Prose';
import { Reveal } from '../components/ui/Reveal';
import { useSite } from '../context/site';
import { siteOrigin } from '../lib/env';

export default function About() {
  const { profile, settings } = useSite();
  const { about } = settings;
  const socials = useSocials();
  return (
    <>
      <Seo
        title="About"
        type="profile"
        description={`${profile.full_name}: ${profile.headline}${profile.location ? ` based in ${profile.location}` : ''}.`}
        jsonLd={{
          '@context': 'https://schema.org',
          '@type': 'ProfilePage',
          mainEntity: {
            '@type': 'Person',
            name: profile.full_name,
            jobTitle: profile.headline,
            url: siteOrigin(),
            knowsAbout: about.skills.map((group) => group.title),
          },
        }}
      />
      <PageHeader title={about.statement} />

      <section className="shell pb-[clamp(5rem,11vw,9.5rem)]">
        <div className={`grid gap-12 lg:gap-20 ${profile.profile_image ? 'lg:grid-cols-[1fr_1.3fr]' : 'lg:grid-cols-[1fr_2fr]'}`}>
          {profile.profile_image ? (
            <Reveal className="relative aspect-[4/5] overflow-hidden rounded-md bg-card">
              <Picture
                src={profile.profile_image}
                alt={`Portrait of ${profile.full_name}`}
                sizes="(min-width: 1024px) 42vw, 100vw"
                eager
                className="absolute inset-0 size-full object-cover"
              />
            </Reveal>
          ) : (
            <Reveal>
              <h2 className="text-heading">{profile.full_name}</h2>
              <p className="mt-2 text-mute">{profile.headline}</p>
              <SocialLinks className="mt-5 -ml-3" />
            </Reveal>
          )}
          <Reveal order={1} className="self-center">
            {profile.profile_image && (
              <>
                <h2 className="text-heading">{profile.full_name}</h2>
                <p className="mt-2 mb-8 text-mute">{profile.headline}</p>
              </>
            )}
            <Prose text={profile.biography} className="max-w-2xl text-[clamp(1.15rem,1.7vw,1.5rem)] leading-relaxed text-[#cdd3db]" />
            {profile.profile_image && socials.length > 0 && <SocialLinks className="mt-8 -ml-3" />}
          </Reveal>
        </div>
      </section>

      {about.journey.length > 0 && (
        <section className="border-t border-line bg-panel/60">
          <div className="shell section-y grid gap-12 lg:grid-cols-[1fr_2fr] lg:gap-20">
            <Reveal className="lg:sticky lg:top-32 lg:self-start">
              <h2 className="text-title">The journey so far</h2>
            </Reveal>
            <ol className="relative before:absolute before:inset-y-2 before:left-[5px] before:w-px before:bg-gradient-to-b before:from-accent before:to-line">
              {about.journey.map((entry, i) => (
                <li key={i} className="relative pb-14 pl-10 last:pb-0 sm:pl-14">
                  <span aria-hidden className="absolute top-2.5 left-0 size-[11px] rounded-full border-2 border-accent bg-ink" />
                  <Reveal>
                    {entry.period && <p className="tech mb-2 text-accent">{entry.period}</p>}
                    <h3 className="text-heading">{entry.title}</h3>
                    <p className="mt-3 max-w-xl text-lead text-mute">{entry.body}</p>
                  </Reveal>
                </li>
              ))}
            </ol>
          </div>
        </section>
      )}

      {about.skills.length > 0 && (
        <section className="border-t border-line">
          <div className="shell section-y">
            <Reveal className="mb-14">
              <h2 className="max-w-3xl text-title">What I work with</h2>
            </Reveal>
            <div className="border-t border-line">
              {about.skills.map((group) => (
                <Reveal key={group.title} className="grid gap-4 border-b border-line py-9 lg:grid-cols-[1fr_2fr] lg:gap-20 lg:py-11">
                  <h3 className="text-xl tracking-tight">{group.title}</h3>
                  <ul className="flex flex-wrap gap-x-2 gap-y-1 font-display text-[clamp(1.25rem,2.3vw,2rem)] leading-snug tracking-tight">
                    {group.items.map((item, i) => (
                      <li key={item} className="transition-colors duration-300 hover:text-accent">
                        {item}
                        {i < group.items.length - 1 && <span className="text-fg/30">,</span>}
                      </li>
                    ))}
                  </ul>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {about.philosophy.length > 0 && (
        <section className="border-t border-line bg-panel/60">
          <div className="shell section-y">
            <Reveal className="mb-16">
              <h2 className="max-w-3xl text-title">How I learn, build and research</h2>
            </Reveal>
            <div className="grid gap-x-20 gap-y-14 md:grid-cols-2">
              {about.philosophy.map((idea, i) => (
                <Reveal key={i} order={i % 2} className={i % 2 ? 'md:translate-y-14' : ''}>
                  <h3 className="text-heading">{idea.title}</h3>
                  <p className="mt-4 max-w-lg text-lead text-mute">{idea.body}</p>
                </Reveal>
              ))}
            </div>
            <div className="hidden h-14 md:block" />
          </div>
        </section>
      )}
      <ClosingCta />
    </>
  );
}
