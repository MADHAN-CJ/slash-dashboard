import { describe, expect, it } from "vitest";
import { articleTarget, isBuiltEntry, isReleased, isScheduled, releaseDate, shouldUnlink } from "../release";

const date = (s: string) => new Date(`${s}T00:00:00Z`); // how Astro reads a frontmatter date
const SITE = "https://slash.markets";

describe("releaseDate", () => {
  it("is today in India: the day turns at midnight IST, 18:30 UTC", () => {
    expect(releaseDate(undefined, new Date("2026-12-19T18:29:59Z"))).toBe("2026-12-19");
    expect(releaseDate(undefined, new Date("2026-12-19T18:30:00Z"))).toBe("2026-12-20");
  });
  it("takes a RELEASE_DATE override, and refuses a malformed one", () => {
    expect(releaseDate("2026-12-25", new Date("2026-12-05T06:00:00Z"))).toBe("2026-12-25");
    expect(() => releaseDate("2026-13-01")).toThrow(/RELEASE_DATE/);
    expect(() => releaseDate("20261225")).toThrow(/RELEASE_DATE/);
    expect(() => releaseDate("2026-02-30")).toThrow(/RELEASE_DATE/);
  });
});

describe("the release rule", () => {
  const on = "2026-12-20";
  it("releases a signed-off entry on its date and after, not before", () => {
    expect(isReleased({ draft: false, publishedAt: date("2026-12-20") }, on)).toBe(true);
    expect(isReleased({ draft: false, publishedAt: date("2026-12-04") }, on)).toBe(true);
    expect(isReleased({ draft: false, publishedAt: date("2026-12-21") }, on)).toBe(false);
  });
  it("never releases a draft, whatever its date", () => {
    expect(isReleased({ draft: true, publishedAt: date("2026-12-01") }, on)).toBe(false);
    expect(isScheduled({ draft: true, publishedAt: date("2026-12-30") }, on)).toBe(false);
  });
  it("calls a signed-off entry with a date ahead scheduled", () => {
    expect(isScheduled({ draft: false, publishedAt: date("2026-12-21") }, on)).toBe(true);
    expect(isScheduled({ draft: false, publishedAt: date("2026-12-20") }, on)).toBe(false);
  });
  it("releases a signed-off entry with no publishedAt (use cases, legal pages)", () => {
    expect(isReleased({ draft: false }, on)).toBe(true);
    expect(isScheduled({ draft: false }, on)).toBe(false);
  });
  it("builds every entry on a deploy preview, and only released ones in production", () => {
    const scheduled = { draft: false, publishedAt: date("2026-12-22") };
    const draft = { draft: true, publishedAt: date("2026-12-01") };
    expect(isBuiltEntry(scheduled, on, true)).toBe(true);
    expect(isBuiltEntry(draft, on, true)).toBe(true);
    expect(isBuiltEntry(scheduled, on, false)).toBe(false);
    expect(isBuiltEntry(draft, on, false)).toBe(false);
    expect(isBuiltEntry({ draft: false, publishedAt: date("2026-12-20") }, on, false)).toBe(true);
  });
});

describe("the link guard", () => {
  const collections = ["guides", "best", "rules", "compare"];
  const known = new Set(["/guides/zerodha-kite-mcp", "/guides/dhan-mcp-explained", "/rules/nifty-expiry-days"]);
  const built = new Set(["/guides/zerodha-kite-mcp"]);
  const base = `${SITE}/guides/zerodha-kite-mcp`;
  const unlink = (href: string) => shouldUnlink(href, { base, site: SITE, collections, known, built });

  it("keeps a link to a released article", () => {
    expect(unlink("/guides/zerodha-kite-mcp")).toBe(false);
  });
  it("turns a link to an article not out yet into plain text, however it is written", () => {
    expect(unlink("/guides/dhan-mcp-explained")).toBe(true);
    expect(unlink("/rules/nifty-expiry-days#weekly")).toBe(true);
    expect(unlink(`${SITE}/guides/dhan-mcp-explained`)).toBe(true);
    expect(unlink("dhan-mcp-explained")).toBe(true); // relative to /guides/zerodha-kite-mcp
  });
  it("keeps every other link as written", () => {
    expect(unlink("https://kite.trade/docs/connect/v3/")).toBe(false); // another site
    expect(unlink("/guides")).toBe(false); // a hub
    expect(unlink("/disclaimer")).toBe(false); // a core page
    expect(unlink("#faq-what-is-kite-mcp")).toBe(false); // an anchor on this page
    expect(unlink("mailto:hello@slash.markets")).toBe(false);
  });
  it("keeps a link to an unknown article path, so the URL gate still catches the typo", () => {
    expect(unlink("/guides/zerodha-kite-mpc")).toBe(false);
  });
  it("reads only article paths", () => {
    expect(articleTarget("/use-cases/alerts", base, SITE, collections)).toBeNull();
    expect(articleTarget("/guides/dhan-mcp-explained/", base, SITE, collections)).toBe("/guides/dhan-mcp-explained");
  });
});
