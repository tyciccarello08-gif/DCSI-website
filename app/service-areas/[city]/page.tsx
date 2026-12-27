import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { MapPin, Clock, Phone } from "lucide-react";
import HeroBanner from "@/components/HeroBanner";
import CTABanner from "@/components/CTABanner";
import QuoteSection from "@/components/QuoteSection";
import Breadcrumbs from "@/components/Breadcrumbs";
import JsonLd from "@/components/JsonLd";
import GuideBody from "@/components/GuideBody";
import { CITIES, CONTACT } from "@/lib/constants";
import { cityServiceSchema, faqSchema, pageMetadata } from "@/lib/seo";
import { TOWNS } from "@/lib/towns";

export const dynamicParams = false;

export function generateStaticParams() {
  return CITIES.map((c) => ({ city: c.slug }));
}

const find = (slug: string) => CITIES.find((c) => c.slug === slug);

export function generateMetadata({ params }: { params: { city: string } }) {
  const city = find(params.city);
  if (!city) return {};
  // Extended markets target the monitoring query, which is the one DCSI can answer
  // from Lutz without a truck. Core markets keep their existing titles so their
  // established rankings aren't disturbed.
  return pageMetadata({
    title:
      city.seoTitle ??
      (city.tier === "extended"
        ? `Alarm Monitoring & Security Systems in ${city.name}, FL`
        : `Security Systems & Cameras in ${city.name}, FL`),
    description:
      city.tier === "extended"
        ? `24/7 alarm monitoring in ${city.name}, FL (${city.county}) — handled in house by DCSI Inc., never outsourced. Security systems, cameras & takeovers. ${CONTACT.phone}.`
        : `Alarm systems, cameras, and access control installed in ${city.name}, FL by DCSI Inc. of Lutz — 24/7 in-house monitoring. Free quote: ${CONTACT.phone}.`,
    path: `/service-areas/${city.slug}`,
  });
}

/**
 * Links only. The service pages explain the services. Repeating the pitch here is
 * what used to make every town page read the same.
 */
const SERVICES = [
  { href: "/services/security-monitoring", title: "Alarm Systems & Monitoring" },
  { href: "/services/alarm-monitoring-takeover", title: "Monitoring Takeovers" },
  { href: "/services/camera-systems", title: "Security Cameras" },
  { href: "/services/access-control", title: "Access Control & Gates" },
  { href: "/services/new-construction", title: "New Construction Pre-Wire" },
  { href: "/services/hoa-cdd", title: "HOA & CDD Security" },
  { href: "/services/home-theater", title: "Home Theater & Audio" },
  { href: "/services/structured-wiring", title: "Structured Wiring & Wi-Fi" },
];

const GALLERY = [
  { src: "/images/camera-dome-soffit-install.jpg", alt: "Dome security camera installed under a residential soffit" },
  { src: "/images/gate-access-control.jpg", alt: "Access-controlled community entry gate" },
  { src: "/images/new-construction-framing-prewire.jpg", alt: "Low voltage pre-wire roughed into new construction framing" },
  { src: "/images/amenity-center-camera.jpg", alt: "Camera covering a community amenity center and pool deck" },
];

export default function CityPage({ params }: { params: { city: string } }) {
  const city = find(params.city);
  if (!city) notFound();

  const path = `/service-areas/${city.slug}`;
  const extended = city.tier === "extended";
  const neighborhoods = (city.neighborhoodPages ?? [])
    .map((slug) => CITIES.find((c) => c.slug === slug))
    .filter((c): c is (typeof CITIES)[number] => Boolean(c));

  const town = TOWNS[city.slug];
  const nearby = town.nearby
    .map((slug) => find(slug))
    .filter((c): c is (typeof CITIES)[number] => Boolean(c));

  return (
    <>
      <JsonLd data={[cityServiceSchema(city), faqSchema(town.faqs, path)]} />

      <HeroBanner
        breadcrumbs={<Breadcrumbs trail={[{ name: `${city.name}, FL`, path }]} />}
        title={
          extended
            ? `Alarm Monitoring & Security Systems in ${city.name}, FL`
            : `Security Systems & Cameras in ${city.name}, FL`
        }
        subtitle={town.subtitle}
        ctaText="Get a Free Quote"
        ctaHref="#quote"
        secondaryCtaText={`Call ${CONTACT.phone}`}
        secondaryCtaHref={CONTACT.phoneHref}
      />

      {/* Local facts strip */}
      <section className="bg-bg-secondary border-y border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            <div className="flex items-start gap-4">
              <div className="w-10 h-10 bg-accent/10 rounded-xl flex items-center justify-center flex-shrink-0">
                <MapPin size={18} className="text-accent" />
              </div>
              <div>
                <div className="font-inter font-semibold text-text-primary text-sm">{city.county}</div>
                <div className="font-inter text-text-secondary text-xs mt-0.5">
                  ZIP codes {city.zips.join(", ")}
                </div>
              </div>
            </div>
            <div className="flex items-start gap-4">
              <div className="w-10 h-10 bg-accent/10 rounded-xl flex items-center justify-center flex-shrink-0">
                <Clock size={18} className="text-accent" />
              </div>
              <div>
                <div className="font-inter font-semibold text-text-primary text-sm">{city.proximity}</div>
                <div className="font-inter text-text-secondary text-xs mt-0.5">From our Lutz office</div>
              </div>
            </div>
            <div className="flex items-start gap-4">
              <div className="w-10 h-10 bg-accent/10 rounded-xl flex items-center justify-center flex-shrink-0">
                <Phone size={18} className="text-accent" />
              </div>
              <div>
                <div className="font-inter font-semibold text-text-primary text-sm">24/7 In-House Monitoring</div>
                <div className="font-inter text-text-secondary text-xs mt-0.5">Never outsourced</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Market-specific copy — the reason this page exists */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-start">
          <div>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-8 h-0.5 bg-accent" />
              <span className="text-accent text-xs font-montserrat uppercase tracking-widest">
                Security in {city.name}
              </span>
            </div>
            <h2 className="font-montserrat font-extrabold text-3xl text-text-primary mb-6">
              What {city.name} Properties Actually Need
            </h2>
            <p className="font-inter text-text-secondary leading-relaxed mb-8">{city.marketNote}</p>
            {city.monitoringNote && (
              <>
                <h3 className="font-montserrat font-bold text-lg text-text-primary mb-4">
                  24/7 Alarm Monitoring in {city.name}, FL
                </h3>
                <p className="font-inter text-text-secondary leading-relaxed mb-8">
                  {city.monitoringNote}
                </p>
              </>
            )}

            <h3 className="font-montserrat font-bold text-lg text-text-primary mb-4">
              Neighborhoods &amp; Communities We Serve
            </h3>
            <ul className="flex flex-wrap gap-2 mb-8">
              {city.communities.map((n) => (
                <li
                  key={n}
                  className="font-inter text-text-secondary text-xs border border-border rounded-full px-3 py-1.5"
                >
                  {n}
                </li>
              ))}
            </ul>
            {neighborhoods.length > 0 && (
              <>
                <h3 className="font-montserrat font-bold text-lg text-text-primary mb-4">
                  {city.name} Neighborhoods With Their Own Page
                </h3>
                <ul className="flex flex-wrap gap-2 mb-8">
                  {neighborhoods.map((n) => (
                    <li key={n.slug}>
                      <Link
                        href={`/service-areas/${n.slug}`}
                        className="inline-block font-inter text-text-secondary hover:text-accent text-xs border border-border hover:border-accent/40 rounded-full px-3 py-1.5 transition-colors"
                      >
                        {n.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            {GALLERY.map((img) => (
              <div
                key={img.src}
                className="relative aspect-square overflow-hidden rounded-xl border border-border"
              >
                <Image
                  src={img.src}
                  alt={img.alt}
                  fill
                  sizes="(max-width: 1024px) 50vw, 25vw"
                  className="object-cover"
                />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Written for this town alone: content/towns/<slug>.md */}
      <section className="bg-bg-secondary border-y border-border">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-20">
          <GuideBody markdown={town.body} />
          <h2 className="font-montserrat font-bold text-lg text-text-primary mt-14 mb-4">
            What We Install in {city.name}
          </h2>
          <ul className="flex flex-wrap gap-3">
            {SERVICES.map((s) => (
              <li key={s.href}>
                <Link
                  href={s.href}
                  className="inline-block font-inter text-sm text-text-secondary hover:text-accent border border-border hover:border-accent/40 rounded-full px-4 py-2 transition-colors"
                >
                  {s.title}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* FAQ */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
        <h2 className="font-montserrat font-extrabold text-3xl text-text-primary mb-10">
          {extended
            ? `${city.name} Alarm Monitoring Questions`
            : `${city.name} Security Questions`}
        </h2>
        <div className="space-y-4">
          {town.faqs.map((faq) => (
            <details
              key={faq.q}
              className="group bg-bg-card border border-border rounded-xl overflow-hidden"
            >
              <summary className="flex items-center justify-between gap-4 px-6 py-5 cursor-pointer list-none">
                <h3 className="font-montserrat font-bold text-text-primary text-base">{faq.q}</h3>
                <span className="text-accent font-montserrat text-xl flex-shrink-0 group-open:rotate-45 transition-transform">
                  +
                </span>
              </summary>
              <div className="px-6 pb-6">
                <p className="font-inter text-text-secondary text-sm leading-relaxed">{faq.a}</p>
              </div>
            </details>
          ))}
        </div>
        <div className="mt-12 font-inter text-text-secondary text-xs leading-relaxed">
          <h2 className="font-semibold text-text-primary mb-2">Sources, checked December 2026</h2>
          <ul className="space-y-1">
            {town.sources.map((source) => (
              <li key={source.url}>
                <a href={source.url} className="hover:text-accent underline" rel="noopener">
                  {source.name}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Nearby markets — internal linking between city pages */}
      <section className="bg-bg-secondary border-y border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <h2 className="font-montserrat font-bold text-lg text-text-primary mb-6">
            Towns Close to {city.name}
          </h2>
          <ul className="flex flex-wrap gap-3">
            {nearby.map((c) => (
              <li key={c.slug}>
                <Link
                  href={`/service-areas/${c.slug}`}
                  className="inline-block font-inter text-sm text-text-secondary hover:text-accent border border-border hover:border-accent/40 rounded-full px-4 py-2 transition-colors"
                >
                  {c.name}, FL
                </Link>
              </li>
            ))}
            <li>
              <Link
                href="/service-areas"
                className="inline-block font-inter text-sm text-accent hover:underline px-4 py-2"
              >
                All service areas
              </Link>
            </li>
          </ul>
        </div>
      </section>

      <QuoteSection
        heading={`Get a Free Quote in ${city.name}`}
        body="Tell us what you have now and what you need. The on-site visit is free, and the price comes in writing."
        defaultService={extended ? "Security Systems & Monitoring" : undefined}
        testimonialIndex={CITIES.indexOf(city)}
      />

      <CTABanner
        headline={
          extended ? `Monitoring ${city.name}, FL — 24/7` : `Protecting ${city.name} Since 2004`
        }
        body="Installed by our own technicians and monitored in house, with no long-term monitoring contract."
        ctaText="Get a Free Quote"
        ctaHref="#quote"
        secondaryCtaText={`Call ${CONTACT.phone}`}
        secondaryCtaHref={CONTACT.phoneHref}
      />
    </>
  );
}
