// Ports the homepage from the design mockup (the markets-hero repo, ux/flows/homepage) into this site.
// Usage: node scripts/port-home-v3.mjs [path to markets-hero]   (default: ../markets-hero)
//
// The page, its styles and its motion are the mockup's, word for word. Re-run this when the mockup changes, instead of
// editing the output: src/home/body.html and public/home-v3/. The script changes only what the site needs:
//   - links: sign-in and sign-up go to the app, legal links to this site, plus the /disclaimer link every page needs;
//   - paths: files are served from /home-v3/, fonts and the word mark from /home/ (the same files);
//   - the Content Security Policy blocks inline handlers, so the search form's onsubmit moves to site.js;
//   - signed in: the header's "Open /markets" and avatar go to the app; SignedIn.astro shows them from the app's cookie;
//   - left out: the review tools, the avatar's menu (it shows a made-up account), and the FAQ's JSON-LD (index.astro builds it);
//   - the footer gets markers where index.astro lists the site's other pages;
//   - comments and whitespace are stripped from the CSS and JS, and one large JPEG becomes WebP.
// Every replacement must match, or the script stops: a changed mockup never ports silently wrong.
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { load } from "cheerio";
import postcss from "postcss";
import sharp from "sharp";
import { minifySync } from "vite";
import { SITE } from "../src/config/site.ts";

const root = resolve(import.meta.dirname, "..");
const mock = resolve(process.argv[2] ?? join(root, "../markets-hero"));
const from = join(mock, "ux/flows/homepage");
const BASE = "/home-v3/";
const out = join(root, "public/home-v3");
const read = (f) => readFileSync(join(from, f), "utf8");
const save = (f, data) => {
  mkdirSync(dirname(join(out, f)), { recursive: true });
  writeFileSync(join(out, f), data);
};
const copy = (f) => cpSync(join(from, f), join(out, f), { recursive: true });

/** Replaces text, and stops when it isn't there (or, with `times`, isn't there that often). */
function swap(text, find, to, times) {
  const n = text.split(find).length - 1;
  if (n === 0 || (times && n !== times)) throw new Error(`Expected ${times ?? "some"} of ${JSON.stringify(find)}, found ${n}`);
  return text.replaceAll(find, () => to);
}

/** JavaScript without comments and whitespace; nothing is renamed or rewritten. */
function stripJs(file, code) {
  const r = minifySync(file, code, { compress: false, mangle: false, codegen: { removeWhitespace: true, legalComments: "none" } });
  if (r.errors?.length) throw new Error(`${file}: ${r.errors[0].message}`);
  return r.code + "\n";
}
/** CSS without comments and whitespace between rules. Every selector, value and the order stay as written. */
function stripCss(code) {
  const css = postcss.parse(code);
  css.walkComments((c) => c.remove());
  css.walk((n) => {
    n.raws.before = "";
    if (n.type === "decl") {
      delete n.raws.value;
      n.raws.between = ":";
      n.raws.important &&= "!important";
    } else {
      delete n.raws.selector;
      delete n.raws.params;
      n.raws.between = "";
      n.raws.after = "";
      n.raws.semicolon = false;
    }
  });
  return css.toString() + "\n";
}

rmSync(out, { recursive: true, force: true });

// 1. The page body.
const html = read("index.html");
let body = html.slice(html.indexOf("<body>") + "<body>".length, html.indexOf("</body>"));
body = body.replace(/<!--[\s\S]*?-->/g, "");
body = swap(body, ' onsubmit="return false"', "", 1);
body = swap(body, 'href="../signup/?s=email&mode=signin"', `href="${SITE.appUrl}/?auth=signin"`, 1);
body = swap(body, 'data-exit="signup:email" href="../signup/?s=email"', `href="${SITE.appUrl}/?auth=signup"`, 2);
body = swap(body, `href="${SITE.url}/terms"`, 'href="/terms"', 1);
body = swap(
  body,
  `<li><a href="${SITE.url}/privacy">Privacy Policy</a></li>`,
  '<li><a href="/privacy">Privacy Policy</a></li>\n            <li><a href="/disclaimer">Disclaimer</a></li>',
  1,
);
// The headline has a long and a short version (CSS shows one). A space keeps their words apart in the page's text.
body = swap(body, "Ask about Indian markets.<br><span>", "Ask about Indian markets. <br><span>", 1);
body = swap(body, '<span class="hd-short">Ask the market<br>', ' <span class="hd-short">Ask the market <br>', 1);
body = swap(body, "../../../assets/img/wordmark.svg", "/home/img/wordmark.svg");
// Every other relative file: images and scripts next to the page.
body = body.replace(/(\ssrc=")(?!\/|https?:|data:)([^"]+")/g, `$1${BASE}$2`);
body = swap(body, "lz('v2-", `lz('${BASE}v2-`, 2);

// Where index.astro adds links to the site's own pages (the user's decision, 23 Dec 2026): after these footer links.
for (const [column, last] of [
  ["product", '<li><a href="#tools">Tools</a></li>'],
  ["start", '<li><a href="#faq">FAQ</a></li>'],
  ["research", '<li><a href="#proof">Benchmark</a></li>'],
])
  body = swap(body, last, `${last}<!--links:${column}-->`, 1);

const $ = load(body, null, false);
// The signed-in header (SignedIn.astro turns it on). The site knows only that someone is signed in and their initial, so
// the avatar opens the app instead of the mockup's menu with a name, an email and a Kite status.
$("#navmenu").remove();
$(".nav-user .nav-btn").removeAttr("data-exit").attr("href", `${SITE.appUrl}/chat`);
if ($("#navav").length !== 1) throw new Error("Expected one #navav");
$("#navav").replaceWith(`<a class="nav-av" id="navav" href="${SITE.appUrl}/chat" aria-label="Your account"></a>`);
$('script[type="application/ld+json"], script[src*="review.js"], script[src*="v2-user.js"]').remove();
$("[src]").each((_, el) => {
  const src = $(el).attr("src");
  if (!/^(\/|https?:|data:)/.test(src)) $(el).attr("src", BASE + src); // the few written without quotes
});
$("script:not([src])").each((_, el) => {
  if ($(el).text().includes("UX.start(")) $(el).replaceWith(`<script src="${BASE}site.js"></script>`);
});
body =
  $.html()
    .replace(/\n\s*\n+/g, "\n")
    .trim() + "\n";
if (/\bUX\.|data-exit|\.\.\//.test(body)) throw new Error("The body still points at the mockup's playground: stop and check by hand");
writeFileSync(join(root, "src/home/body.html"), body);

// The FAQ, read from the visible rows, so the structured data in index.astro can't drift from the page.
const faq = $(".fq-row")
  .toArray()
  .map((el) => ({ q: $(el).find("h3").text(), a: $(el).find("p").text() }));
writeFileSync(join(root, "src/home/faq.json"), JSON.stringify(faq, null, 2) + "\n");

// 2. Scripts: the ones the page loads, plus the two it loads later.
const scripts = [...new Set([...body.matchAll(/\/home-v3\/(v2-[\w-]+\.js)/g)].map((m) => m[1]))];
for (const f of scripts) {
  let js = read(f);
  js = js.replaceAll("../../../assets/img/wordmark.svg", "/home/img/wordmark.svg");
  js = js.replace(/(["'])(assets\/orb\/|logos\/|kite-logo\.svg|infosys\.png)/g, `$1${BASE}$2`);
  save(f, stripJs(f, js));
}
save(
  "site.js",
  "// Enter in the search form never reloads the page (the CSP blocks an inline onsubmit).\n" +
    "document.querySelector('form.ask').addEventListener('submit', function (e) { e.preventDefault(); });\n",
);

// 3. Styles. tokens.css goes first, as in the mockup.
const tokens = swap(readFileSync(join(from, "../../shared/tokens.css"), "utf8"), "../../assets/fonts/", "/home/fonts/", 5);
const css = swap(read("v2.css"), "wallpaper-alert.jpg", "wallpaper-alert.webp");
// The mockup's avatar is a <button> so its ring and letter size are the browser's own; here it's a link, so say them.
const site =
  "a.nav-av{border:2px outset buttonborder;font-size:13.3333px;font-weight:400;line-height:normal;text-decoration:none}a.nav-av:empty{display:none}";
save("home.css", stripCss(`${tokens}\n${css}\n${site}`));

// 4. Images and fonts.
save("wallpaper-alert.webp", await sharp(join(from, "wallpaper-alert.jpg")).webp({ quality: 80 }).toBuffer());
for (const f of [
  "wallpaper-alert-slash.svg",
  "wallpaper-build-light.webp",
  "wallpaper-build.webp",
  "desk.webp",
  "infosys.png",
  "kite-logo.svg",
])
  copy(f);
for (const d of ["logos", "win", "assets/orb"]) copy(d);
for (const f of ["geist-mono.woff2", "Caveat-Bold.ttf"]) copy(`assets/fonts/${f}`);
console.log(`Ported ${scripts.length} scripts, ${faq.length} questions and ${(body.length / 1024).toFixed(0)} KB of HTML from ${mock}`);
