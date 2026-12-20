// Content Security Policy, report-only for now (docs/site-build-plan.md, Phase 4): browsers report what it would
// block, in the console, and block nothing. The build writes it to dist/_headers (the csp() integration in
// astro.config.mjs) with a sha256 hash for every inline script it wrote, so scripts never need 'unsafe-inline'
// and the policy can't go stale. The browser checks (tests/e2e) fail on any violation.
//
// To enforce it later: change CSP_HEADER to "Content-Security-Policy", once production has run clean.
import { createHash } from "node:crypto";
import { appendFileSync, existsSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import type { AstroIntegration } from "astro";
import { load } from "cheerio";
import { SITE } from "../config/site";

export const CSP_HEADER = "Content-Security-Policy-Report-Only";

// Google Analytics 4 (Seo.astro, production only), as Google documents it for a CSP.
const GA = {
  script: ["https://*.googletagmanager.com"],
  img: ["https://*.google-analytics.com", "https://*.googletagmanager.com"],
  connect: ["https://*.google-analytics.com", "https://*.analytics.google.com", "https://*.googletagmanager.com"],
};
// PostHog (Seo.astro, production only) needs no entry: its script and events go to our own /ingest path, which
// Netlify proxies to PostHog (netlify.toml), so 'self' covers them. The init snippet is inline and hashed like the rest.
// The waitlist posts to a Google Apps Script web app (public/waitlist.js), whose reply comes from googleusercontent.
const WAITLIST = [new URL(SITE.waitlistEndpoint).origin, "https://script.googleusercontent.com"];

/** Script types a browser runs. JSON-LD and other data blocks aren't run, so CSP doesn't apply to them. */
const RUNS = new Set(["", "text/javascript", "application/javascript", "module"]);

/** The CSP hash of every inline script in a page that a browser would run, such as 'sha256-…'. */
export function inlineScriptHashes(html: string): string[] {
  const $ = load(html);
  return $("script:not([src])")
    .toArray()
    .filter((el) => RUNS.has(($(el).attr("type") ?? "").trim().toLowerCase()))
    .map((el) => `'sha256-${createHash("sha256").update($(el).text(), "utf8").digest("base64")}'`);
}

/** The policy for every page: our own files, the inline scripts by hash, Google Analytics and the waitlist. */
export function policy(hashes: Iterable<string>): string {
  const directives: Record<string, string[]> = {
    "default-src": ["'self'"],
    "script-src": ["'self'", ...[...new Set(hashes)].sort(), ...GA.script],
    // Style attributes and the homepage's inline CSS are everywhere; styles can't run code.
    "style-src": ["'self'", "'unsafe-inline'"],
    "img-src": ["'self'", "data:", ...GA.img],
    "font-src": ["'self'"],
    "connect-src": ["'self'", ...GA.connect, ...WAITLIST],
    "object-src": ["'none'"],
    "base-uri": ["'self'"],
    "form-action": ["'self'"],
    "frame-ancestors": ["'none'"],
  };
  return Object.entries(directives)
    .map(([name, values]) => `${name} ${values.join(" ")}`)
    .join("; ");
}

function htmlFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    return statSync(p).isDirectory() ? htmlFiles(p) : p.endsWith(".html") ? [p] : [];
  });
}

/** Writes the policy for every page into dist/_headers, which Netlify reads beside netlify.toml. */
export function csp(): AstroIntegration {
  return {
    name: "slash-markets-csp",
    hooks: {
      "astro:build:done": ({ dir, logger }) => {
        const out = fileURLToPath(dir);
        const hashes = new Set(htmlFiles(out).flatMap((f) => inlineScriptHashes(readFileSync(f, "utf8"))));
        const rule = `/*\n  ${CSP_HEADER}: ${policy(hashes)}\n`;
        const file = join(out, "_headers");
        if (existsSync(file)) appendFileSync(file, `\n${rule}`);
        else writeFileSync(file, rule);
        logger.info(`${CSP_HEADER} written to _headers, with ${hashes.size} inline script hash(es)`);
      },
    },
  };
}
