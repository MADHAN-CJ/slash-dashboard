import { describe, expect, it } from "vitest";
import { config, withoutTrailingSlash } from "../../../netlify/edge-functions/trailing-slash";

const S = "https://slash.markets";

describe("withoutTrailingSlash (netlify/edge-functions/trailing-slash.ts)", () => {
  it("drops the trailing slash, keeping the query and the host", () => {
    expect(withoutTrailingSlash(`${S}/guides/`)).toBe(`${S}/guides`);
    expect(withoutTrailingSlash(`${S}/guides/zerodha-kite-mcp/?utm_source=x`)).toBe(`${S}/guides/zerodha-kite-mcp?utm_source=x`);
    expect(withoutTrailingSlash(`${S}/how-it-works//`)).toBe(`${S}/how-it-works`);
    expect(withoutTrailingSlash("https://deploy-preview-10--slash-markets.netlify.app/rules/")).toBe(
      "https://deploy-preview-10--slash-markets.netlify.app/rules",
    );
  });

  it("leaves the home page, clean URLs, files, the two brand folders and the PostHog proxy alone", () => {
    for (const path of [
      "/",
      "/guides",
      "/guides/zerodha-kite-mcp",
      "/og/default.jpg",
      "/brand/",
      "/brand-guidelines/",
      "/ingest/e/",
      "/ingest/flags/?v=2",
    ]) {
      expect(withoutTrailingSlash(`${S}${path}`)).toBeNull();
    }
  });

  it("runs only where it can act", () => {
    const runs = (path: string) => new RegExp(config.pattern).test(path) && !new RegExp(config.excludedPattern).test(path);
    expect(["/guides/", "/a/b/"].every(runs)).toBe(true);
    expect(["/", "/guides", "/brand/", "/brand-guidelines/", "/og/default.jpg", "/ingest/e/", "/ingest/static/array.js"].some(runs)).toBe(
      false,
    );
  });
});
