// What the browser checks visit: every page the build wrote, read from dist/ (so drafts are included when the
// build shows them), plus the 404 page. /brand/ and /brand-guidelines/ are files served as-is from public/, not
// built pages, so they are left out, as the build gates leave them out.
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";

const DIST = "dist";

function htmlFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    return statSync(p).isDirectory() ? htmlFiles(p) : p.endsWith(".html") ? [p] : [];
  });
}

/** Built pages as clean URLs: dist/guides/x.html is /guides/x, dist/index.html is /. */
export function builtPages(): string[] {
  if (!existsSync(DIST)) throw new Error("dist/ does not exist. Run `npm run build` before `npm run test:e2e`.");
  const asIs = new Set(existsSync("public") ? htmlFiles("public").map((f) => relative("public", f)) : []);
  return htmlFiles(DIST)
    .map((f) => relative(DIST, f))
    .filter((f) => !asIs.has(f))
    .map((f) => "/" + f.replace(/\.html$/, "").replace(/(^|\/)index$/, ""))
    .map((p) => (p.length > 1 ? p.replace(/\/$/, "") : p))
    .sort();
}

/** The Content Security Policy the build wrote to dist/_headers for every page (src/lib/csp.ts), or null if none. */
export function builtPolicy(): { header: string; value: string } | null {
  const file = join(DIST, "_headers");
  if (!existsSync(file)) return null;
  const line = readFileSync(file, "utf8")
    .split("\n")
    .find((l) => /^\s+Content-Security-Policy(-Report-Only)?:/i.test(l));
  if (!line) return null;
  const at = line.indexOf(":");
  return { header: line.slice(0, at).trim().toLowerCase(), value: line.slice(at + 1).trim() };
}
