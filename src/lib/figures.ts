// PNG twins for article figures (the user's decision, 4 Dec 2026: figures as images, the way the content team's reference guides do it).
//
// `npm run figures` (scripts/images/figures.mjs) builds the site with FIGURE_RASTER=1, so every figure draws as HTML,
// screenshots each one at 2x in a desktop window and at 390 px, and writes src/assets/figures/<id>.png,
// <id>-phone.png and figures.json. Every other build shows the image instead of the drawing:
// - astro:assets serves it as WebP with its width and height, the phone version on narrow screens;
// - every word of the drawing stays on the page, as the image's alt text and as a visually hidden copy;
// - the caption stays live text;
// - the page's JSON-LD gets an ImageObject for it (Article.astro builds it through graph.ts).
// figures.json keeps a hash of each figure's text. When the text changes and the PNG doesn't, the build fails.
import { createHash } from "node:crypto";
import { getImage } from "astro:assets";
import type { ImageMetadata } from "astro";
import map from "../assets/figures/figures.json";

export type FigureRecord = { hash: string; n: number; title: string; caption: string; alt: string; page: string };
export const figureRecords = map as Record<string, FigureRecord>;
const files = import.meta.glob<{ default: ImageMetadata }>("../assets/figures/*.png", { eager: true });

/** The build that makes the PNGs draws every figure as HTML. */
export const rasterMode = () => process.env.FIGURE_RASTER === "1";

/** A short hash of a figure's text: what its PNG was made from. scripts/figures.mjs computes the same. */
export const figureHash = (alt: string) => createHash("sha1").update(alt).digest("hex").slice(0, 12);

const DENSITY = 2; // the PNGs are captured at 2x, so they display at half their pixel size

const webp = async (src: ImageMetadata) => {
  const img = await getImage({ src, format: "webp", quality: 88 });
  return {
    src: img.src,
    width: Math.round(src.width / DENSITY),
    height: Math.round(src.height / DENSITY),
    pxWidth: src.width,
    pxHeight: src.height,
  };
};

/**
 * The desktop and phone images for a figure, or null when it should draw as HTML: in the build that makes
 * the PNGs, and before its PNGs exist. Fails the build when the figure's text no longer matches its PNG.
 */
export async function figureRaster(id: string, alt: string) {
  if (rasterMode()) return null;
  const record = figureRecords[id];
  const desktop = files[`../assets/figures/${id}.png`]?.default;
  const phone = files[`../assets/figures/${id}-phone.png`]?.default;
  if (!record || !desktop || !phone) return null;
  if (record.hash !== figureHash(alt)) {
    const message = `Figure "${id}" has changed since its PNG was made. Run: npm run figures`;
    if (import.meta.env.PROD) throw new Error(message);
    console.warn(message);
    return null;
  }
  const [d, p] = await Promise.all([webp(desktop), webp(phone)]);
  return { desktop: d, phone: p, record };
}

/** Figure ids used in an entry's body: the components put `id` first among their props. */
export const figureIdsIn = (body: string) => [...body.matchAll(/<[A-Z][A-Za-z]+\s+id="([a-z0-9-]+)"/g)].map((m) => m[1]);

/** For the page's JSON-LD: each figure in the body that has a PNG, with its desktop image. */
export async function figureImages(body: string) {
  const out = [];
  for (const id of figureIdsIn(body)) {
    const record = figureRecords[id];
    const desktop = files[`../assets/figures/${id}.png`]?.default;
    if (!record || !desktop || rasterMode()) continue;
    const image = await webp(desktop);
    out.push({ id, url: image.src, width: image.pxWidth, height: image.pxHeight, caption: record.caption, description: record.alt });
  }
  return out;
}
