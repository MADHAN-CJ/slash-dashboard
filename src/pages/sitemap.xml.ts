import type { APIRoute } from "astro";
import { PAGES } from "../data/pages";
import { ARTICLE_COLLECTIONS, articlePath, getPublished, releasedOnly } from "../lib/content";
import { lastCommitDate, latest, pageFiles } from "../lib/lastmod";

// One sitemap, built from the same registry and collections that build the pages.
// Only released articles and live, indexable pages appear, even on deploy previews: no drafts, nothing scheduled.
// lastmod (.claude/rules/seo-aeo.md): articles from updatedAt, then publishedAt; rules pages use checkedOn. Legal pages
// use lastUpdated. Use cases and works-with pages use updatedAt, or else the later of publishedAt and the last commit to
// their entry file. Other registry pages use the last commit to their own source (src/lib/lastmod.ts); a page that lists
// entries (a hub, /use-cases, /works-with) also counts the newest date it shows. No page ever gets the build date.

// Content files that hold a registry page's own copy, beside its .astro file.
const OWN_CONTENT: Record<string, string[]> = { "/faq": ["src/content/faq.yaml"] };

export const GET: APIRoute = async ({ site }) => {
  const url = (path: string) => new URL(path, site).href;
  type Row = { loc: string; lastmod?: Date };
  const entries: Row[] = [];
  // The dates each listing page shows: its entries' release dates and the dates on their cards (src/layouts/Hub.astro).
  const shown = new Map<string, (Date | undefined)[]>();
  const show = (base: string, ...dates: (Date | undefined)[]) => shown.set(base, [...(shown.get(base) ?? []), ...dates]);

  for (const c of ARTICLE_COLLECTIONS) {
    for (const e of releasedOnly(await getPublished(c))) {
      const d = e.data;
      entries.push({
        loc: url(articlePath(c, e.id)),
        lastmod: e.collection === "rules" ? e.data.checkedOn : (d.updatedAt ?? d.publishedAt),
      });
      const card = e.collection === "rules" ? e.data.checkedOn : e.collection === "guides" ? d.updatedAt : e.data.reviewedOn;
      show(`/${c}`, d.publishedAt, card);
    }
  }
  // Use cases and works-with pages (T30): signed-off entries, once their index page is live.
  for (const [c, base] of [
    ["useCases", "/use-cases"],
    ["worksWith", "/works-with"],
  ] as const) {
    if (PAGES.find((p) => p.path === base)?.status !== "live") continue;
    for (const e of releasedOnly(await getPublished(c))) {
      const lastmod = e.data.updatedAt ?? latest(e.data.publishedAt, e.filePath ? lastCommitDate([e.filePath]) : undefined);
      entries.push({ loc: url(`${base}/${e.id}`), lastmod });
      show(base, lastmod);
    }
  }

  const legal = new Map((await getPublished("legal")).map((e) => [`/${e.id}`, e.data.lastUpdated]));
  const pages: Row[] = PAGES.filter((p) => p.status === "live" && !p.noindex).map((p) => ({
    loc: url(p.path),
    lastmod:
      legal.get(p.path) ?? latest(lastCommitDate([...pageFiles(p.path), ...(OWN_CONTENT[p.path] ?? [])]), ...(shown.get(p.path) ?? [])),
  }));

  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${[
    ...pages,
    ...entries,
  ]
    .map((r) => `  <url><loc>${r.loc}</loc>${r.lastmod ? `<lastmod>${r.lastmod.toISOString().slice(0, 10)}</lastmod>` : ""}</url>`)
    .join("\n")}\n</urlset>\n`;
  return new Response(xml, { headers: { "Content-Type": "application/xml; charset=utf-8" } });
};
