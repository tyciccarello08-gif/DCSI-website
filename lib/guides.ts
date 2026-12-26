import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { RESOURCES, type Resource } from "@/lib/constants";

/**
 * Guides written as Markdown in content/guides/<slug>.md and served at
 * /resources/<slug> by app/resources/[slug]/page.tsx.
 *
 * Server-only: this reads the filesystem at build time. Never import it from a
 * client component. lib/constants.ts is the client-safe registry.
 *
 * Every guide must answer a question no other page answers. Don't add one that
 * is an existing guide with a different town, brand, or business type swapped
 * in. Google's scaled-content and doorway policies target exactly that.
 * `npm run check:guides` fails if two pages read alike.
 */
export interface Guide extends Resource {
  seoTitle: string;
  description: string;
  /** Service page the guide supports, e.g. "/services/camera-systems". */
  service: string;
  ctaHeadline: string;
  ctaBody: string;
  related: string[];
  sources: { name: string; url: string }[];
  body: string;
}

const DIR = path.join(process.cwd(), "content", "guides");

const REQUIRED = [
  "title",
  "seoTitle",
  "description",
  "subtitle",
  "category",
  "published",
  "modified",
  "service",
  "ctaHeadline",
  "ctaBody",
  "related",
] as const;

export const GUIDES: Guide[] = fs
  .readdirSync(DIR)
  .filter((f) => f.endsWith(".md"))
  .sort()
  .map((file) => {
    const { data, content } = matter(fs.readFileSync(path.join(DIR, file), "utf8"));
    for (const key of REQUIRED) {
      if (!data[key]) throw new Error(`content/guides/${file} is missing "${key}"`);
    }
    return {
      slug: file.replace(/\.md$/, ""),
      title: data.title,
      seoTitle: data.seoTitle,
      description: data.description,
      blurb: data.subtitle,
      category: data.category,
      published: data.published,
      modified: data.modified,
      service: data.service,
      ctaHeadline: data.ctaHeadline,
      ctaBody: data.ctaBody,
      related: data.related,
      sources: data.sources ?? [],
      body: content,
    };
  });

/** Hand-built guides plus Markdown guides: the whole /resources library. */
export const ALL_RESOURCES: Resource[] = [
  ...RESOURCES,
  ...GUIDES.map(({ slug, title, blurb, category, published, modified }) => ({
    slug,
    title,
    blurb,
    category,
    published,
    modified,
  })),
];
