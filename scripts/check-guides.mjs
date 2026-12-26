/**
 * Quality gate for the site's pages. Run after `next build`:
 *
 *   npm run build && npm run check:guides
 *
 * Reads the built HTML and fails on:
 *  - two /resources pages, or two town pages, that share too much wording
 *  - duplicate titles or meta descriptions anywhere on the site
 *  - guides that are too thin to stand alone
 *  - internal links to pages that don't exist
 *
 * Overlap is the share of 5-word runs in one page's article text that also
 * appear in another's. Unrelated pages score near 0%. A template with the town
 * name swapped scores above 80%.
 */
import fs from "node:fs";
import path from "node:path";

const OUT = path.join(process.cwd(), ".next", "server", "app");
const MAX_OVERLAP = 0.1;
/** Town pages are measured down to the quote form, shared buttons included, so copy pasted across many towns can't hide as furniture. */
const MAX_TOWN_OVERLAP = 0.2;
const MIN_WORDS = 250;
/** Wording on more pages than this is site furniture (calls to action), not content. */
const FURNITURE = 5;

const walk = (dir) =>
  fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(dir, e.name);
    return e.isDirectory() ? walk(p) : p.endsWith(".html") ? [p] : [];
  });

const pages = walk(OUT)
  .map((file) => {
    const rel = path.relative(OUT, file).replace(/\.html$/, "");
    return { url: rel === "index" ? "/" : `/${rel}`, html: fs.readFileSync(file, "utf8") };
  })
  .filter((p) => !p.url.startsWith("/_"));

const text = (html) =>
  html
    .replace(/<(script|style)[\s\S]*?<\/\1>/g, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&[a-z#0-9]+;/gi, " ")
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter(Boolean);

const problems = [];

for (const [label, re] of [
  ["title", /<title>([^<]*)<\/title>/],
  ["description", /<meta name="description" content="([^"]*)"/],
]) {
  const seen = new Map();
  for (const p of pages) {
    const value = p.html.match(re)?.[1];
    if (!value) problems.push(`${p.url} has no ${label}`);
    else if (seen.has(value)) problems.push(`${p.url} and ${seen.get(value)} share a ${label}`);
    else seen.set(value, p.url);
  }
}

const urls = new Set(pages.map((p) => p.url));
const routes = new Set(["/review"]);
for (const p of pages) {
  for (const [, href] of p.html.matchAll(/<a[^>]+href="(\/[^"#?]*)/g)) {
    const clean = href.replace(/\/$/, "") || "/";
    if (!urls.has(clean) && !routes.has(clean) && !path.extname(clean)) {
      problems.push(`${p.url} links to missing page ${clean}`);
    }
  }
}

const load = (prefix, pick) =>
  pages
    .filter((p) => p.url.startsWith(prefix))
    .map((p) => {
      const words = text(pick(p.html));
      const grams = new Set();
      for (let i = 0; i + 5 <= words.length; i++) grams.add(words.slice(i, i + 5).join(" "));
      return { url: p.url, words: words.length, grams };
    });

const compare = (list, max) => {
  const pairs = [];
  for (let i = 0; i < list.length; i++) {
    if (list[i].words < MIN_WORDS) problems.push(`${list[i].url} is thin (${list[i].words} words)`);
    for (let j = i + 1; j < list.length; j++) {
      const [a, b] = [list[i], list[j]];
      let shared = 0;
      for (const g of a.grams) if (b.grams.has(g)) shared++;
      pairs.push({ a: a.url, b: b.url, overlap: shared / Math.min(a.grams.size, b.grams.size) });
    }
  }
  pairs.sort((x, y) => y.overlap - x.overlap);
  for (const p of pairs) {
    if (p.overlap > max) problems.push(`${p.a} and ${p.b} overlap ${(p.overlap * 100).toFixed(1)}%`);
  }
  return pairs;
};

const main = (html) => html.match(/<main[\s\S]*<\/main>/)?.[0] ?? html;

const guides = load("/resources/", (html) => html.match(/<article[\s\S]*?<\/article>/)?.[0] ?? main(html));
const spread = new Map();
for (const g of guides) for (const gram of g.grams) spread.set(gram, (spread.get(gram) ?? 0) + 1);
for (const g of guides) for (const gram of g.grams) if (spread.get(gram) > FURNITURE) g.grams.delete(gram);

const report = (label, list, pairs) => {
  const counts = list.map((g) => g.words).sort((a, b) => a - b);
  console.log(`${list.length} ${label}, ${counts[0]} to ${counts.at(-1)} words. Closest pairs:`);
  for (const p of pairs.slice(0, 5)) console.log(`  ${(p.overlap * 100).toFixed(1)}%  ${p.a}  ${p.b}`);
};

const towns = load("/service-areas/", (html) => main(html).split('id="quote"')[0]);
console.log(`${pages.length} pages`);
report("guides", guides, compare(guides, MAX_OVERLAP));
report("town pages", towns, compare(towns, MAX_TOWN_OVERLAP));

if (problems.length) {
  console.error(`\n${problems.length} problem(s):\n  ${problems.join("\n  ")}`);
  process.exit(1);
}
console.log("\nNo problems found.");
