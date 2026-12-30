import type { APIRoute } from "astro";
import { SITE } from "../config/site";
import { facts } from "../lib/facts";
import { PAGES, navLabel, page } from "../data/pages";
import { ARTICLE_COLLECTIONS, articlePath, getPublished, hubPage, newestFirst, releasedOnly } from "../lib/content";

// The one-line description, the compliance line, every live core page, the use cases and works-with pages (in the order
// their index pages list them), then every published article with its answer, one section per hub. Only released
// entries appear, even on deploy previews, and the same ones as in the sitemap.
export const GET: APIRoute = async ({ site }) => {
  const url = (path: string) => new URL(path, site).href;
  const core = PAGES.filter((p) => p.status === "live" && !p.noindex).map((p) => `- [${p.h1}](${url(p.path)}): ${p.description}`);
  // Use cases and works-with pages: signed-off entries, once their index page is live (as in the sitemap).
  const section = (base: string, entries: { id: string; data: { title: string; description: string } }[]) =>
    page(base).status === "live" && entries.length
      ? `\n## ${navLabel(page(base))}\n\n${entries.map((e) => `- [${e.data.title}](${url(`${base}/${e.id}`)}): ${e.data.description}`).join("\n")}\n`
      : "";
  const order = (id: string) => facts.integrations.findIndex((i) => i.id === id);
  const useCases = releasedOnly(await getPublished("useCases")).sort((a, b) => a.data.order - b.data.order);
  const worksWith = releasedOnly(await getPublished("worksWith")).sort((a, b) => order(a.data.integration) - order(b.data.integration));
  const collections = [section("/use-cases", useCases), section("/works-with", worksWith)];
  const hubs = await Promise.all(
    ARTICLE_COLLECTIONS.map(async (c) => {
      const entries = newestFirst(releasedOnly(await getPublished(c)));
      if (!entries.length) return "";
      return `\n## ${navLabel(hubPage(c))}\n\n${entries.map((e) => `- [${e.data.title}](${url(articlePath(c, e.id))}): ${e.data.answer}`).join("\n")}\n`;
    }),
  );
  const body = `# ${SITE.name}\n\n> ${facts.description}\n\n${SITE.name} is research and analysis software. It is not a financial adviser and places no orders. Market data is live with a Kite login, and delayed by at least ${facts.data.delayMinutes} minutes without one.\n\n## Pages\n\n${core.join("\n")}\n${collections.join("")}${hubs.join("")}`;
  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
};
