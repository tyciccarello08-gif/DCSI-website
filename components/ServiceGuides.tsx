import Link from "next/link";
import { GUIDES } from "@/lib/guides";

/** Links from a service page to the guides that answer questions about it. */
export default function ServiceGuides({ path }: { path: string }) {
  const guides = GUIDES.filter((g) => g.service === path);
  if (!guides.length) return null;
  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16">
      <h2 className="font-montserrat font-bold text-lg text-text-primary mb-6">
        Guides for This Service
      </h2>
      <ul className="grid sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-3 font-inter text-sm">
        {guides.map((g) => (
          <li key={g.slug}>
            <Link href={`/resources/${g.slug}`} className="text-accent hover:underline">
              {g.title}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
