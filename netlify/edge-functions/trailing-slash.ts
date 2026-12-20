// 301s any URL ending in "/" to the same URL without it: /guides/ to /guides (site-architecture.md: no trailing
// slash). Without it, Netlify serves /guides/ as a second copy of /guides with a 200. Netlify ignores trailing
// slashes when it matches _redirects rules, so a rule there would loop; an edge function sees the URL as sent.
// It runs only on paths that end in "/" (config.pattern), so ordinary page loads never invoke it.

/** Where a trailing-slash URL should go, or null when it should be served as it is. */
export function withoutTrailingSlash(href: string): string | null {
  const url = new URL(href);
  if (url.pathname === "/" || !url.pathname.endsWith("/")) return null;
  // /brand/ and /brand-guidelines/ are folders served as-is from public/, whose pages live at the slash URL.
  if (/^\/(brand|brand-guidelines)\/$/.test(url.pathname)) return null;
  // /ingest/ is the PostHog proxy (netlify.toml): its API paths end in "/" (/ingest/e/, /ingest/flags/) and are POSTed.
  if (url.pathname.startsWith("/ingest/")) return null;
  url.pathname = url.pathname.replace(/\/+$/, "") || "/";
  return url.href;
}

export default function trailingSlash(request: Request): Response | undefined {
  const target = withoutTrailingSlash(request.url);
  return target ? Response.redirect(target, 301) : undefined; // undefined: Netlify serves the request as usual
}

export const config = {
  pattern: "^/.+/$",
  excludedPattern: "^/(brand|brand-guidelines)/$|^/ingest/",
};
