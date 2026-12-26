import { notFound } from "next/navigation";
import ArticleByline from "@/components/ArticleByline";
import Breadcrumbs from "@/components/Breadcrumbs";
import CTABanner from "@/components/CTABanner";
import GuideBody from "@/components/GuideBody";
import HeroBanner from "@/components/HeroBanner";
import JsonLd from "@/components/JsonLd";
import RelatedResources from "@/components/RelatedResources";
import { CONTACT } from "@/lib/constants";
import { GUIDES } from "@/lib/guides";
import { SERVICE_SCHEMAS, articleSchema, pageMetadata } from "@/lib/seo";

/** Markdown guides. Hand-built guides keep their own folders, which win over this route. */
export const dynamicParams = false;

export function generateStaticParams() {
  return GUIDES.map((g) => ({ slug: g.slug }));
}

const find = (slug: string) => GUIDES.find((g) => g.slug === slug);

export function generateMetadata({ params }: { params: { slug: string } }) {
  const g = find(params.slug);
  if (!g) return {};
  return pageMetadata({
    title: g.seoTitle,
    description: g.description,
    path: `/resources/${g.slug}`,
    type: "article",
  });
}

export default function GuidePage({ params }: { params: { slug: string } }) {
  const g = find(params.slug);
  if (!g) notFound();

  const path = `/resources/${g.slug}`;
  const service = SERVICE_SCHEMAS.find((s) => s.path === g.service);
  if (!service) throw new Error(`${g.slug} points at unknown service ${g.service}`);

  return (
    <>
      <JsonLd
        data={articleSchema({
          path,
          headline: g.title,
          description: g.description,
          published: g.published,
          modified: g.modified,
        })}
      />
      <HeroBanner
        breadcrumbs={
          <Breadcrumbs
            trail={[
              { name: "Resources", path: "/resources" },
              { name: g.title, path },
            ]}
          />
        }
        title={g.title}
        subtitle={g.blurb}
        ctaText={service.name}
        ctaHref={g.service}
        secondaryCtaText={`Call ${CONTACT.phone}`}
        secondaryCtaHref={CONTACT.phoneHref}
      />

      <article className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <ArticleByline modified={g.modified} />
        <GuideBody markdown={g.body} />

        {g.sources.length > 0 && (
          <div className="mt-14 pt-8 border-t border-border">
            <h2 className="font-montserrat font-bold text-lg text-text-primary mb-3">Sources</h2>
            <ul className="space-y-2 font-inter text-sm">
              {g.sources.map((s) => (
                <li key={s.url}>
                  <a href={s.url} className="text-accent hover:underline break-words" rel="noopener">
                    {s.name}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        )}
      </article>

      <RelatedResources slugs={g.related} />

      <CTABanner
        headline={g.ctaHeadline}
        body={g.ctaBody}
        ctaText="Contact DCSI"
        ctaHref="/contact"
        secondaryCtaText={`Call ${CONTACT.phone}`}
        secondaryCtaHref={CONTACT.phoneHref}
      />
    </>
  );
}
