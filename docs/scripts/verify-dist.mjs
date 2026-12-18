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

console.log(
  `Verified ${requiredFiles.length} built documentation artifacts (${mdxSlugs.length} MDX pages + ${mdxSlugs.length} OG PNGs) in docs/dist.`,
);
