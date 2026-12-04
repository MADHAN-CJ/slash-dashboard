// Shared by the image scripts (figures.mjs, og.mjs): build the site, serve dist/ on 127.0.0.1, and open Chrome.
// They run on a developer's machine, never in the Netlify build.
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync, statSync } from "node:fs";
import { createServer } from "node:http";
import { extname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "@playwright/test";

export const root = resolve(fileURLToPath(new URL("../..", import.meta.url)));
export const dist = join(root, "dist");

/** `astro build` with extra environment variables; throws when it fails. */
export function build(env) {
  const r = spawnSync("npx", ["astro", "build"], { cwd: root, stdio: "inherit", env: { ...process.env, ...env } });
  if (r.status !== 0) throw new Error("astro build failed");
}

const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css",
  ".js": "text/javascript",
  ".json": "application/json",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".webp": "image/webp",
  ".avif": "image/avif",
  ".woff2": "font/woff2",
  ".woff": "font/woff",
  ".otf": "font/otf",
  ".ttf": "font/ttf",
};

/** Serves a folder the way Netlify serves dist/: /guides/x is guides/x.html. */
export function serve(dir, port = 4331) {
  const server = createServer((req, res) => {
    const path = decodeURIComponent(new URL(req.url ?? "/", "http://localhost").pathname);
    const file = [join(dir, path), join(dir, `${path}.html`), join(dir, path, "index.html")].find(
      (f) => f.startsWith(dir) && existsSync(f) && statSync(f).isFile(),
    );
    if (!file) {
      res.writeHead(404);
      res.end("not found");
      return;
    }
    res.writeHead(200, { "content-type": TYPES[extname(file)] ?? "application/octet-stream" });
    res.end(readFileSync(file));
  });
  return new Promise((ok) => server.listen(port, "127.0.0.1", () => ok({ server, origin: `http://127.0.0.1:${port}` })));
}

const MAC_CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";

/** Headless Chrome: CHROME_PATH if set, else Google Chrome on macOS, else Playwright's own Chromium. */
export function browser() {
  const executablePath = process.env.CHROME_PATH || (existsSync(MAC_CHROME) ? MAC_CHROME : undefined);
  return chromium.launch({ executablePath, headless: true });
}
