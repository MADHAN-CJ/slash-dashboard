// Scheduled publishing (.claude/rules/content-model.md, "Drafts, sign-off and release dates").
// An article goes live on its `publishedAt` date: production builds it from that day on, once it is signed off.
// Plain functions with no Astro imports, so the unit tests and the calendar script can use them too.

const DAY = /^\d{4}-\d{2}-\d{2}$/;

/**
 * The day a build publishes for, as YYYY-MM-DD: today in India (Asia/Kolkata), or the RELEASE_DATE override
 * that tests and `npm run build:calendar` use. A malformed override fails the build.
 */
export function releaseDate(override?: string, now: Date = new Date()): string {
  if (override) {
    const d = new Date(`${override}T00:00:00Z`);
    const valid = DAY.test(override) && !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === override;
    if (!valid) throw new Error(`RELEASE_DATE must be a date like 2026-12-20, not "${override}"`);
    return override;
  }
  // en-CA writes dates as YYYY-MM-DD.
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit", day: "2-digit" }).format(now);
}

type Dated = { draft: boolean; publishedAt?: Date };
// Frontmatter dates are midnight UTC, so the UTC date is the date as written.
const day = (d: Date) => d.toISOString().slice(0, 10);

/** Signed off (draft: false), and its publishedAt is on or before the release date. No publishedAt: signed off is enough. */
export const isReleased = (d: Dated, on: string) => !d.draft && (!d.publishedAt || day(d.publishedAt) <= on);

/** Signed off, with a publishedAt still ahead of the release date. */
export const isScheduled = (d: Dated, on: string) => !d.draft && !!d.publishedAt && day(d.publishedAt) > on;

/** Whether a build writes the entry: deploy previews (showDrafts) write every entry; production only released ones. */
export const isBuiltEntry = (d: Dated, on: string, showDrafts: boolean) => showDrafts || isReleased(d, on);

/**
 * The article path a link points to (/guides/x, /best/x, /rules/x or /compare/x), or null for anything else:
 * other sites, hubs, core pages, in-page anchors, mail links. `base` is the page the link is on.
 */
export function articleTarget(href: string, base: string, site: string, collections: readonly string[]): string | null {
  if (!href || href.startsWith("#")) return null;
  let url: URL;
  try {
    url = new URL(href, base);
  } catch {
    return null;
  }
  if (url.origin !== new URL(site).origin) return null;
  const path = url.pathname.replace(/\/+$/, "");
  const m = path.match(/^\/([a-z-]+)\/([a-z0-9-]+)$/);
  return m && collections.includes(m[1]!) ? path : null;
}

/**
 * True when a link should show as plain text: it points to an article that exists but that this build doesn't
 * publish (a draft, or an article whose release date is ahead). A link to an unknown path stays a link, so the
 * URL gate still catches a typo.
 */
export function shouldUnlink(
  href: string,
  o: { base: string; site: string; collections: readonly string[]; known: ReadonlySet<string>; built: ReadonlySet<string> },
) {
  const path = articleTarget(href, o.base, o.site, o.collections);
  return path !== null && o.known.has(path) && !o.built.has(path);
}
