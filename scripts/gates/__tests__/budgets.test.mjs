import { randomBytes } from "node:crypto";
import { describe, expect, it } from "vitest";
import budgets, { measure } from "../budgets.mjs";
import { ctx, expectErrors, fixture, page } from "./helpers.mjs";

// Random bytes don't compress, so gzipped size is about the raw size.
const noise = (kb) => randomBytes(kb * 1024);
const dist = (files) => ({ files: new Set(Object.keys(files)), readDist: (f) => files[f] ?? null });

describe("budgets gate", () => {
  const small = dist({ "_astro/site.css": Buffer.from("body{margin:0}"), "_astro/page.js": Buffer.from("console.log(1)") });

  it("passes a page within every budget, and ignores third-party scripts and JSON-LD", () => {
    expect(budgets(ctx({ pages: [page("/example", fixture("budgets-pass.html"))], ...small })).errors).toEqual([]);
  });

  it("fails JavaScript, CSS, HTML and images over budget, naming the biggest file", () => {
    const big = dist({
      "_astro/entry.js": Buffer.from('import "./chunk.js"; import("./lazy.js");'),
      "_astro/chunk.js": noise(10),
      "_astro/lazy.js": noise(8),
      "_astro/big.css": noise(31),
      "og/huge.png": noise(201),
    });
    const html = fixture("budgets-fail.html").replace("</body>", `<p>${"x".repeat(151 * 1024)}</p></body>`);
    const { errors } = budgets(ctx({ pages: [page("/example", html)], ...big }));
    expectErrors(errors, [
      "/example: JavaScript is 18.",
      "/example: CSS is 31.",
      "KB gzipped, over the 15.0 KB budget (largest file: /_astro/chunk.js, 10.0 KB)",
      "KB gzipped, over the 30.0 KB budget (largest file: /_astro/big.css, 31.0 KB)",
      "/example: the HTML is 151.",
      "/og/huge.png: image is 201.0 KB, over the 200.0 KB budget",
    ]);
  });

  it("counts a module imported by two scripts once", () => {
    const shared = dist({
      "_astro/a.js": Buffer.from('import "./s.js";'),
      "_astro/b.js": Buffer.from('import "./s.js";'),
      "_astro/s.js": noise(10),
    });
    const html = `<html><head><script type="module" src="/_astro/a.js"></script><script type="module" src="/_astro/b.js"></script></head></html>`;
    expect(measure(page("/example", html), ctx(shared)).js).toBeLessThan(11 * 1024);
  });

  it("exempts the homepage's JavaScript and gives /tools pages 60 KB", () => {
    const files = dist({ "_astro/app.js": noise(20) });
    const html = `<html><head><script type="module" src="/_astro/app.js"></script></head></html>`;
    const pages = [page("/", html), page("/tools/calculator", html), page("/guides", html)];
    expect(budgets(ctx({ pages, ...files })).errors).toEqual([expect.stringContaining("/guides: JavaScript is 20.0 KB gzipped")]);
  });
});
