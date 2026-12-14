// What the browser checks visit: every page the build wrote, read from dist/ (so drafts are included when the
// build shows them), plus the 404 page. /brand/ and /brand-guidelines/ are files served as-is from public/, not
// built pages, so they are left out, as the build gates leave them out.
import { existsSync, readdirSync, statSync } from "node:fs";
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
