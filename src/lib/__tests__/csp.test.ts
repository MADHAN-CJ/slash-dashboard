import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";
import { CSP_HEADER, inlineScriptHashes, isNetlifyPreview, policy } from "../csp";

const hash = (s: string) => `'sha256-${createHash("sha256").update(s, "utf8").digest("base64")}'`;

describe("inlineScriptHashes", () => {
  it("hashes the inline scripts a browser runs, and skips data blocks and external scripts", () => {
    const html = `<!doctype html><html><head>
<script>window.a = 1;</script>
<script type="module">import "./x.js";</script>
<script type="application/ld+json">{"@type":"Organization"}</script>
<script async src="https://www.googletagmanager.com/gtag/js?id=G-X"></script>
</head><body><script type="text/javascript">const b = "<p>&amp;</p>";</script></body></html>`;
    expect(inlineScriptHashes(html)).toEqual([hash("window.a = 1;"), hash('import "./x.js";'), hash('const b = "<p>&amp;</p>";')]);
  });
});

describe("policy", () => {
  const p = policy([hash("b"), hash("a"), hash("a")]);
  const directive = (name: string) => p.split("; ").find((d) => d.startsWith(`${name} `)) ?? "";

  it("allows inline scripts only by hash, once each", () => {
    expect(directive("script-src")).not.toContain("'unsafe-inline'");
    expect(
      directive("script-src")
        .split(" ")
        .filter((v) => v === hash("a")),
    ).toHaveLength(1);
    expect(directive("script-src")).toContain(hash("b"));
  });

  it("allows Google Analytics and the waitlist, and nothing frames the site", () => {
    expect(directive("script-src")).toContain("https://*.googletagmanager.com");
    expect(directive("connect-src")).toContain("https://*.google-analytics.com");
    expect(directive("connect-src")).toContain("https://script.google.com");
    expect(directive("frame-ancestors")).toBe("frame-ancestors 'none'");
    expect(directive("object-src")).toBe("object-src 'none'");
  });

  it("allows Netlify's Drawer frame on previews only", () => {
    expect(directive("frame-src")).toBe("");
    expect(policy([], { preview: true })).toContain("frame-src https://app.netlify.com");
    expect(isNetlifyPreview("deploy-preview")).toBe(true);
    expect(isNetlifyPreview("branch-deploy")).toBe(true);
    expect(isNetlifyPreview("production")).toBe(false);
    expect(isNetlifyPreview("dev")).toBe(false);
  });
});

describe("CSP_HEADER", () => {
  it("enforces the policy, not report-only", () => {
    expect(CSP_HEADER).toBe("Content-Security-Policy");
  });
});
