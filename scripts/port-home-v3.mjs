// Ports the homepage from the design mockup (the markets-hero repo, ux/flows/homepage) into this site.
// Usage: node scripts/port-home-v3.mjs [path to markets-hero]   (default: ../markets-hero)
//
// The page, its styles and its motion are the mockup's, word for word. Re-run this when the mockup changes, instead of
// editing the output: src/home/, public/home-v3/, public/og.png and the icons. The script changes only what the site needs:
//   - links: links to this site become paths, plus the /disclaimer link every page needs;
//   - paths: files are served from /home-v3/, and the share picture from /og.png;
//   - the Content Security Policy blocks inline handlers, so the search form's onsubmit moves to site.js;
//   - signed in: the mockup's header has no signed-in state, so this adds "Open app" and the avatar, which the mockup's
//     styles still cover; SignedIn.astro shows them from the app's cookie;
//   - left out: the mockup's playground (ux.js) and review tools, and the FAQ's JSON-LD (index.astro builds it);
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
// The app links are the mockup's own; check they still match this site's app address.
if (body.split(`href="${SITE.appUrl}/?auth=signin"`).length !== 3 || body.split(`href="${SITE.appUrl}/?auth=signup"`).length !== 3)
  throw new Error("Expected two sign-in links and two sign-up links to the app");
body = swap(body, `href="${SITE.url}/`, 'href="/');
body = swap(
  body,
  '<li><a href="/privacy">Privacy Policy</a></li>',
  '<li><a href="/privacy">Privacy Policy</a></li>\n            <li><a href="/disclaimer">Disclaimer</a></li>',
  1,
);
body = swap(body, 'href="v2.css?', `href="${BASE}home.css?`, 1);
// Every other relative file: images and scripts next to the page.
body = body.replace(/(\ssrc=")(?!\/|https?:|data:)([^"]+")/g, `$1${BASE}$2`);
body = swap(body, "lz('v2-", `lz('${BASE}v2-`, 2);

// Where index.astro adds links to the site's own pages (the user's decision, 23 Dec 2026): after these footer links.
for (const [column, last] of [
  ["product", '<li><a href="#tools">Tools</a></li>'],
  ["start", '<li><a href="/guides">Guides</a></li>'],
  ["research", '<li><a href="#proof">Benchmark</a></li>'],
])
  body = swap(body, last, `${last}<!--links:${column}-->`, 1);

const $ = load(body, null, false);
// The signed-in header (SignedIn.astro turns it on). The site knows only that someone is signed in and their initial, so
// both links just open the app.
if ($(".nav-user").length || $(".nav-r > .nav-btn.nav-out").length !== 1)
  throw new Error("The mockup's header changed: check the signed-in links");
$(".nav-r > .nav-btn.nav-out").after(
  `<div class="nav-user"><a class="nav-btn" href="${SITE.appUrl}/chat">Open app</a><a class="nav-av" id="navav" href="${SITE.appUrl}/chat" aria-label="Your account"></a></div>`,
);
$('script[type="application/ld+json"]').remove();
$("[src]").each((_, el) => {
  const src = $(el).attr("src");
  if (!/^(\/|https?:|data:)/.test(src)) $(el).attr("src", BASE + src); // the few written without quotes
});
$("script:not([src])").each((_, el) => {
  if (!$(el).text().includes("UX.start(")) $(el).text(stripJs("inline.js", $(el).text()).trim());
  else $(el).replaceWith(`<script src="${BASE}site.js"></script>`);
});
body =
  $.html()
    .replace(/\n\s+/g, "\n") // blank lines and indentation; the line break still separates words
    .replace(/><\/(path|line|rect|circle|polyline|polygon|ellipse|stop|use)>/g, "/>") // the same SVG shapes, written shorter: />, 2 for 2.0, and no 1px stroke (SVG's default)
    .replace(/( (?:x|y|x1|x2|y1|y2|width|height)="\d+)\.0"/g, '$1"')
    .replaceAll(' stroke-width="1" vector-effect=', " vector-effect=")
    .trim() + "\n";
if (/<pre\b/.test(body)) throw new Error("A <pre> needs its indentation: change the whitespace step above");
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
  js = js.replace(/(["'])(assets\/orb\/|logos\/|kite-logo\.svg|infosys\.webp)/g, `$1${BASE}$2`);
  save(f, stripJs(f, js));
}
save(
  "site.js",
  "// The search form never reloads the page (the CSP blocks an inline onsubmit); Enter goes to sign-up.\n" +
    "document.querySelector('form.ask').addEventListener('submit', function (e) { e.preventDefault(); });\n" +
    "document.getElementById('hero-question').addEventListener('keydown', function (e) {\n" +
    `  if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); location.href = '${SITE.appUrl}/?auth=signup'; }\n` +
    "});\n",
);

// 3. Styles. As in the mockup, the head holds tokens.css and the first screen's rules (its scripts/critical-css.js picks
// them), and the full sheet loads below the first screen. The fonts in tokens.css are left out: v2.css has the same
// Timeless Sans as smaller WOFF2 files, and nothing on this page uses Source Serif.
const css = swap(read("v2.css"), "wallpaper-alert.jpg", "wallpaper-alert.webp");
const tokens = readFileSync(join(from, "../../shared/tokens.css"), "utf8").replace(/@font-face\{[^}]*\}/g, "");
// The mockup's avatar was a <button>, so its ring and letter size were the browser's own; here it's a link, so say them.
const avatar =
  "a.nav-av{border:2px outset buttonborder;font-size:13.3333px;font-weight:400;line-height:normal;text-decoration:none}a.nav-av:empty{display:none}" +
  // Narrow phones: "Open app" and the avatar go to the same place, so the avatar gives its room to the menu button; and
  // on the smallest, the logo shrinks so the button beside it stays on one line.
  "@media(max-width:420px){a.nav-av{display:none}}@media(max-width:350px){.nav-logo img{height:20px}}";
save("home.css", stripCss(`${css}\n${avatar}`));
// The mockup's first-screen rules don't cover the signed-in links, so add those from v2.css.
const signedIn = [];
postcss.parse(css).walkRules(/\.nav-(user|av)\b/, (rule) => signedIn.push(rule.toString()));
if (signedIn.length < 4) throw new Error("v2.css no longer styles the signed-in header");

const head = load(html);
const inline = (sel) => {
  if (head(sel).length !== 1) throw new Error(`Expected one ${sel} in the head`);
  return head(sel).text();
};
const pace = inline("head > script:not([src])"); // the animations' frame rate, and their rest when nobody is there
const critical = swap(inline("head > style[data-critical]"), "url(assets/fonts/", `url(${BASE}assets/fonts/`, 5);
const preloads = head('head > link[rel="preload"]')
  .toArray()
  .map((el) => `<link rel="preload" href="${BASE}${head(el).attr("href")}" as="font" type="font/woff2" crossorigin>`);
// Animations the first screen doesn't use stay in the full sheet only.
const firstScreen = postcss.parse([tokens, inline("head > style:not([data-critical])"), critical, ...signedIn, avatar].join("\n"));
const used = [];
firstScreen.walkDecls(/^animation(-name)?$/, (d) => used.push(...d.value.split(/[\s,]+/)));
firstScreen.walkAtRules("keyframes", (k) => {
  if (!used.includes(k.params)) k.remove();
});
writeFileSync(
  join(root, "src/home/head.html"),
  [
    ...preloads,
    `<script>${stripJs("pace.js", pace).trim()}</script>`,
    `<style>${stripCss(firstScreen.toString()).trim()}</style>`,
    "",
  ].join("\n"),
);

// 4. Images and fonts.
save("wallpaper-alert.webp", await sharp(join(from, "wallpaper-alert.jpg")).webp({ quality: 80 }).toBuffer());
for (const f of [
  "wallpaper-alert-slash.svg",
  "wallpaper-build-light.webp",
  "wallpaper-build.webp",
  "desk.webp",
  "infosys.webp",
  "kite-logo.svg",
])
  copy(f);
for (const d of ["logos", "win", "assets/orb"]) copy(d);
for (const f of ["geist-mono", "ts-light", "ts-regular", "ts-medium", "ts-semibold"]) copy(`assets/fonts/${f}.woff2`);
// The whole site's browser icons. After they change, run `npm run icons` for favicon.ico and logo-512.png.
for (const f of ["favicon.svg", "apple-touch-icon.png"]) cpSync(join(from, f), join(root, "public", f));
cpSync(join(from, "og.png"), join(root, "public/og.png")); // the mockup's share tags name https://slash.markets/og.png
console.log(`Ported ${scripts.length} scripts, ${faq.length} questions and ${(body.length / 1024).toFixed(0)} KB of HTML from ${mock}`);
