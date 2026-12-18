import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const docsDir = dirname(dirname(fileURLToPath(import.meta.url)));
const distDir = join(docsDir, "dist");
const contentDir = join(docsDir, "content/docs");

const PNG_MAGIC = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

function discoverMdxSlugs(dir, base = dir) {
  const slugs = [];
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) {
      slugs.push(...discoverMdxSlugs(full, base));
    } else if (entry.endsWith(".mdx")) {
      const rel = relative(base, full).replace(/\\/g, "/").replace(/\.mdx$/, "");
      slugs.push(rel === "index" ? "" : rel.replace(/\/index$/, ""));
    }
  }
  return slugs.sort();
}

const mdxSlugs = discoverMdxSlugs(contentDir);
const requiredFiles = [
  // Dynamically discovered HTML, Markdown, and OG PNGs for every MDX page
  ...mdxSlugs.flatMap((slug) =>
    slug === ""
      ? ["index.html", "llms.mdx/index.md", "og/default.png"]
      : [`${slug}/index.html`, `llms.mdx/${slug}.md`, `og/${slug}.png`],
  ),
  // Legacy redirects
  "foundations/layout/index.html",
  "foundations/elevation-motion/index.html",
  "resources/components/index.html",
  "resources/accessibility/index.html",
  "resources/tokens/index.html",
  // Search, LLMs, SEO, Assets
  "api/search.json",
  "llms.txt",
  "llms-full.txt",
  "getting-started/llms-full.txt",
  "integrations/llms-full.txt",
  "foundations/llms-full.txt",
  "identity/llms-full.txt",
  "patterns/llms-full.txt",
  "guidelines/llms-full.txt",
  "engineering/llms-full.txt",
  "agents/llms-full.txt",
  "reference/llms-full.txt",
  "sitemap-index.xml",
  "robots.txt",
  "tokens.json",
  "globals.css",
  "assets/logo.svg",
  "assets/favicon-light.svg",
  "assets/favicon-dark.svg",
];

for (const rel of requiredFiles) {
  const full = join(distDir, rel);
  if (!existsSync(full)) {
    throw new Error(`Missing built documentation file: ${rel}`);
  }
  if (rel.endsWith(".png")) {
    const buf = readFileSync(full);
    if (buf.length < 1000 || !buf.subarray(0, 8).equals(PNG_MAGIC)) {
      throw new Error(`Invalid or empty PNG artifact: ${rel} (${buf.length} bytes)`);
    }
  }
}

const searchRaw = readFileSync(join(distDir, "api/search.json"), "utf8");
const searchJson = JSON.parse(searchRaw);
if (!searchJson || typeof searchJson !== "object") {
  throw new Error("Invalid api/search.json output");
}
if (!searchRaw.includes("/brand/foundations/colors")) {
  throw new Error("api/search.json missing /brand/ baseUrl prefixed routes");
}

const llmsFull = readFileSync(join(distDir, "llms-full.txt"), "utf8");
for (const rawTag of [
  "<ColorPalette",
  "<TokenExplorer",
  "<TypographyPlayground",
  "<ContrastChecker",
  "<CopyAgentInstructions",
]) {
  if (llmsFull.includes(rawTag)) {
    throw new Error(`Unexpanded JSX tag ${rawTag} found in llms-full.txt`);
  }
}

const retiredHexPattern = /#(652023|8b2c30|8f5d14|be3d43)\b/i;
if (retiredHexPattern.test(llmsFull)) {
  throw new Error("Retired v3 hex literal found in llms-full.txt");
}

// Technical SEO verification across all 34 production HTML routes
const seenTitles = new Set();
const seenDescs = new Set();
const sitemapXml = readFileSync(join(distDir, "sitemap-0.xml"), "utf8");

function getMeta(html, attr, key) {
  const re = new RegExp(`<meta\\s+${attr}="${key}"\\s+content="([^"]*)"`, "i");
  const m = html.match(re);
  if (m) return m[1];
  const reRev = new RegExp(`<meta\\s+content="([^"]*)"\\s+${attr}="${key}"`, "i");
  return html.match(reRev)?.[1];
}

function getLink(html, rel, type) {
  const typeClause = type ? `(?=[^>]*type="${type}")` : "";
  const re = new RegExp(`<link\\s+${typeClause}[^>]*rel="${rel}"[^>]*href="([^"]*)"`, "i");
  const m = html.match(re);
  if (m) return m[1];
  const reRev = new RegExp(`<link\\s+${typeClause}[^>]*href="([^"]*)"[^>]*rel="${rel}"`, "i");
  return html.match(reRev)?.[1];
}

for (const slug of mdxSlugs) {
  const htmlRel = slug === "" ? "index.html" : `${slug}/index.html`;
  const html = readFileSync(join(distDir, htmlRel), "utf8");
  const expectedCanonical = `https://amansanoj.github.io/brand/${slug === "" ? "" : `${slug}/`}`;

  const title = html.match(/<title>([^<]*)<\/title>/i)?.[1]?.trim();
  const desc = getMeta(html, "name", "description")?.trim();
  const robots = getMeta(html, "name", "robots");
  const canonical = getLink(html, "canonical");
  const llmsAlt = getLink(html, "alternate", "text/plain");
  const mdAlt = getLink(html, "alternate", "text/markdown");

  const ogType = getMeta(html, "property", "og:type");
  const ogSite = getMeta(html, "property", "og:site_name");
  const ogTitle = getMeta(html, "property", "og:title");
  const ogDesc = getMeta(html, "property", "og:description");
  const ogUrl = getMeta(html, "property", "og:url");
  const ogImage = getMeta(html, "property", "og:image");
  const ogImageAlt = getMeta(html, "property", "og:image:alt");
  const twCard = getMeta(html, "name", "twitter:card");
  const twTitle = getMeta(html, "name", "twitter:title");
  const twDesc = getMeta(html, "name", "twitter:description");
  const twImage = getMeta(html, "name", "twitter:image");
  const twImageAlt = getMeta(html, "name", "twitter:image:alt");

  if (!title) throw new Error(`Missing <title> in ${htmlRel}`);
  if (!desc) throw new Error(`Missing meta description in ${htmlRel}`);
  if (seenTitles.has(title)) throw new Error(`Duplicate <title> "${title}" in ${htmlRel}`);
  if (seenDescs.has(desc)) throw new Error(`Duplicate meta description in ${htmlRel}`);
  seenTitles.add(title);
  seenDescs.add(desc);

  if (robots !== "index, follow") throw new Error(`Unexpected robots meta "${robots}" in ${htmlRel}`);
  if (canonical !== expectedCanonical) {
    throw new Error(`Canonical mismatch in ${htmlRel}: got "${canonical}", expected "${expectedCanonical}"`);
  }
  if (ogUrl !== canonical) throw new Error(`og:url != canonical in ${htmlRel}`);
  if (ogSite !== "@amansanoj/brand") throw new Error(`Unexpected og:site_name "${ogSite}" in ${htmlRel}`);
  if (!ogType || !ogTitle || !ogDesc || !ogImage || !ogImageAlt) {
    throw new Error(`Incomplete Open Graph metadata in ${htmlRel}`);
  }
  if (twCard !== "summary_large_image" || !twTitle || !twDesc || !twImage || !twImageAlt) {
    throw new Error(`Incomplete Twitter Card metadata in ${htmlRel}`);
  }
  if (!llmsAlt || !llmsAlt.endsWith("/brand/llms.txt")) {
    throw new Error(`Missing LLMs index alternate link in ${htmlRel}`);
  }
  if (!mdAlt || !mdAlt.endsWith(".md")) {
    throw new Error(`Missing Markdown alternate link in ${htmlRel}`);
  }
  if (!sitemapXml.includes(`<loc>${expectedCanonical}</loc>`)) {
    throw new Error(`Canonical URL missing from sitemap-0.xml: ${expectedCanonical}`);
  }

  const ldMatch = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/i);
  if (!ldMatch) throw new Error(`Missing JSON-LD structured data in ${htmlRel}`);
  const ld = JSON.parse(ldMatch[1]);
  if (ld["@context"] !== "https://schema.org" || !Array.isArray(ld["@graph"]) || ld["@graph"].length < 2) {
    throw new Error(`Invalid JSON-LD @graph in ${htmlRel}`);
  }

  if (slug === "") {
    if (title !== "Aman Sanoj Brand | Design System &amp; Brand Guidelines") {
      throw new Error(`Unexpected homepage <title>: ${title}`);
    }
    if (ogTitle !== "Aman Sanoj Brand") {
      throw new Error(`Unexpected homepage og:title: ${ogTitle}`);
    }
    if (ogSite !== "@amansanoj/brand") {
      throw new Error(`Unexpected homepage og:site_name: ${ogSite}`);
    }
    if (desc !== "Design tokens, visual identity, interface patterns and engineering standards for Aman Sanoj&#39;s digital products." &&
        desc !== "Design tokens, visual identity, interface patterns and engineering standards for Aman Sanoj's digital products.") {
      throw new Error(`Unexpected homepage description: ${desc}`);
    }
  }
}

for (const redirectRel of [
  "foundations/layout/index.html",
  "foundations/elevation-motion/index.html",
  "resources/components/index.html",
  "resources/accessibility/index.html",
  "resources/tokens/index.html",
]) {
  const html = readFileSync(join(distDir, redirectRel), "utf8");
  if (!html.includes('content="noindex"')) {
    throw new Error(`Redirect missing noindex: ${redirectRel}`);
  }
}

console.log(
  `Verified ${requiredFiles.length} built documentation artifacts (${mdxSlugs.length} MDX pages, ${mdxSlugs.length} OG PNGs, SEO/OG/JSON-LD/sitemap) in docs/dist.`,
);
