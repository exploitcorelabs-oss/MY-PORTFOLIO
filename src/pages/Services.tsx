import { Check, ShieldAlert } from 'lucide-react';
import { ClosingCta } from '../components/ClosingCta';
import { PageHeader } from '../components/PageHeader';
import { Seo } from '../components/Seo';
import { Button } from '../components/ui/Button';
import { Reveal } from '../components/ui/Reveal';
import { EmptyState, ErrorState } from '../components/ui/States';
import { useSite } from '../context/site';
import { fetchServices } from '../lib/data';
import { siteOrigin } from '../lib/env';
import { formatPrice } from '../lib/format';
import { useResource } from '../lib/resource';

export default function Services() {
  const { profile } = useSite();
  const { data, error, reload } = useResource('services', fetchServices);
  return (
    <>
      <Seo
        title="Services"
        description="Website and software development, cybersecurity assessments, infrastructure, automation and AI integration services."
        jsonLd={
          data && {
            '@context': 'https://schema.org',
            '@type': 'ProfessionalService',
            name: `${profile.full_name}, technology services`,
            url: `${siteOrigin()}/services`,
            ...(profile.location && { areaServed: profile.location }),
            makesOffer: data.map((service) => ({
              '@type': 'Offer',
              itemOffered: { '@type': 'Service', name: service.name, description: service.description },
              ...(service.starting_price !== null && {
                priceSpecification: {
                  '@type': 'PriceSpecification',
                  minPrice: service.starting_price,
                  priceCurrency: service.currency,
                },
              }),
            })),
          }
        }
      />
      <PageHeader title="Services">
        From a first website to an authorized security assessment. Choose what fits, or book a consultation if you are not
        sure yet.
      </PageHeader>

      <section className="shell pb-[clamp(5rem,11vw,9.5rem)]">
        {error ? (
          <ErrorState title="The services did not load." onRetry={reload} />
        ) : data?.length === 0 ? (
          <EmptyState title="Bookings are closed for now." action={<Button to="/contact">Contact me</Button>}>
            You can still get in touch about a project.
          </EmptyState>
        ) : (
          <ul className="border-t border-line">
            {data
              ? data.map((service) => (
                  <li key={service.id} id={service.slug} className="group border-b border-line">
                    <Reveal className="grid gap-x-12 gap-y-8 py-12 lg:grid-cols-[1.25fr_1fr_auto] lg:py-16">
                      <div>
                        <h2 className="text-heading transition-colors duration-300 group-hover:text-accent">{service.name}</h2>
                        <p className="mt-4 max-w-lg text-lead text-mute">{service.description}</p>
                        {service.requires_authorization && (
                          <p className="mt-5 flex max-w-lg gap-3 text-[0.925rem]">
                            <ShieldAlert className="mt-1 size-4 shrink-0 text-aqua" aria-hidden />
                            Testing only happens on systems you own or have explicit permission to test, confirmed before work
                            starts.
                          </p>
                        )}
                      </div>
                      <div className="space-y-6">
                        {service.deliverables.length > 0 && (
                          <div>
                            <h3 className="mb-3 font-sans text-sm font-normal text-mute">What you get</h3>
                            <ul className="space-y-2">
                              {service.deliverables.map((item) => (
                                <li key={item} className="flex gap-3">
                                  <Check className="mt-1.5 size-4 shrink-0 text-accent" aria-hidden />
                                  {item}
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                        {service.client_type && (
                          <div>
                            <h3 className="mb-1.5 font-sans text-sm font-normal text-mute">Best for</h3>
                            <p>{service.client_type}</p>
                          </div>
                        )}
                      </div>
                      <div className="flex flex-col items-start gap-5 lg:w-44 lg:items-end lg:text-right">
                        {service.starting_price !== null && (
                          <p>
                            <span className="block text-sm text-mute">Starting from</span>
                            <span className="font-display text-2xl tracking-tight">
                              {formatPrice(service.starting_price, service.currency)}
                            </span>
                          </p>
                        )}
                        <Button to={`/book?service=${service.slug}`} variant="outline" arrow>
                          Book<span className="sr-only"> {service.name}</span>
                        </Button>
                      </div>
                    </Reveal>
                  </li>
                ))
              : [0, 1, 2, 3].map((i) => (
                  <li key={i} className="border-b border-line py-12">
                    <div className="skeleton h-9 max-w-md" />
                    <div className="skeleton mt-5 h-16 max-w-lg" />
                  </li>
                ))}
          </ul>
        )}
      </section>
      <ClosingCta
        title="Not sure what you need?"
        text="Describe the problem. We can work out the right service together."
        action="Book a consultation"
        to="/book?service=technical-consultation"
      />
    </>
  );
}
