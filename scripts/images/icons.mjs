// Draws the raster icons from the logo mark (SITE.logo, public/assets/icons/markets-logomark.svg) in Chrome, and
// writes them to public/. Run it after the logo mark changes, and commit what it writes; the Netlify build never
// runs it.
//
//   npm run icons
//
// - favicon.ico: 16, 32 and 48 px on a transparent background, for browsers and crawlers that ask for
//   /favicon.ico (the SVG stays the main icon; Google wants a multiple of 48 px).
// - apple-touch-icon.png: 180 px, on white. iOS needs an opaque icon, and the mark is drawn for light backgrounds.
// - logo-512.png: 512 px, on white, the Organization logo in the structured data (src/lib/graph.ts).
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { browser, root } from "./lib.mjs";
import { SITE } from "../../src/config/site.ts";

const svg = readFileSync(join(root, "public", SITE.logo), "utf8");
const src = `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`;

/** The mark centred in a square, `fill` of its width, on `bg` (or transparent). */
const page = (size, fill, bg) => `<!doctype html><html><body style="margin:0">
<div style="width:${size}px;height:${size}px;display:grid;place-items:center;background:${bg}">
  <img src="${src}" style="width:${Math.round(size * fill)}px;height:auto;display:block">
</div></body></html>`;

const chrome = await browser();
const draw = async (size, fill, bg = "transparent") => {
  const p = await chrome.newPage({ viewport: { width: size, height: size }, deviceScaleFactor: 1 });
  await p.setContent(page(size, fill, bg));
  await p.locator("img").evaluate((img) => img.decode());
  const png = await p.screenshot({ omitBackground: bg === "transparent" });
  await p.close();
  return png;
};

/** An ICO file holding PNG images (supported by every current browser). */
function ico(images) {
  const head = Buffer.alloc(6 + 16 * images.length);
  head.writeUInt16LE(0, 0);
  head.writeUInt16LE(1, 2); // 1 = icon
  head.writeUInt16LE(images.length, 4);
  let offset = head.length;
  images.forEach(({ size, png }, i) => {
    const e = 6 + 16 * i;
    head.writeUInt8(size >= 256 ? 0 : size, e);
    head.writeUInt8(size >= 256 ? 0 : size, e + 1);
    head.writeUInt8(0, e + 2); // no palette
    head.writeUInt8(0, e + 3);
    head.writeUInt16LE(1, e + 4); // colour planes
    head.writeUInt16LE(32, e + 6); // bits per pixel
    head.writeUInt32LE(png.length, e + 8);
    head.writeUInt32LE(offset, e + 12);
    offset += png.length;
  });
  return Buffer.concat([head, ...images.map((i) => i.png)]);
}

try {
  const small = [];
  for (const size of [16, 32, 48]) small.push({ size, png: await draw(size, 1) });
  const out = {
    "favicon.ico": ico(small),
    "apple-touch-icon.png": await draw(180, 0.78, "#ffffff"),
    "logo-512.png": await draw(512, 0.78, "#ffffff"),
  };
  for (const [name, data] of Object.entries(out)) {
    writeFileSync(join(root, "public", name), data);
    console.log(`public/${name}: ${data.length} bytes`);
  }
} finally {
  await chrome.close();
}
