import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const docsDir = dirname(dirname(fileURLToPath(import.meta.url)));
const distDir = join(docsDir, "dist");

const requiredFiles = [
  "index.html",
  "getting-started/installation/index.html",
  "getting-started/migration/index.html",
  "foundations/colors/index.html",
  "foundations/typography/index.html",
  "foundations/layout/index.html",
  "foundations/elevation-motion/index.html",
  "identity/logo/index.html",
  "resources/components/index.html",
  "resources/accessibility/index.html",
  "resources/tokens/index.html",
  "api/search.json",
  "llms.txt",
  "llms-full.txt",
  "llms.mdx/index.md",
  "llms.mdx/foundations/colors.md",
  "sitemap-index.xml",
  "robots.txt",
  "tokens.json",
  "globals.css",
  "assets/logo.svg",
];

for (const rel of requiredFiles) {
  const full = join(distDir, rel);
  if (!existsSync(full)) {
    throw new Error(`Missing built documentation file: ${rel}`);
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

const llmsTxt = readFileSync(join(distDir, "llms.txt"), "utf8");
if (!llmsTxt.includes("/brand/")) {
  throw new Error("llms.txt missing /brand/ links");
}

const retiredHexPattern = /#(652023|8b2c30|8f5d14|be3d43)\b/i;
for (const file of ["index.html", "foundations/colors/index.html", "getting-started/migration/index.html", "llms-full.txt"]) {
  const content = readFileSync(join(distDir, file), "utf8");
  if (retiredHexPattern.test(content)) {
    throw new Error(`Retired v3 hex literal found in built ${file}`);
  }
}

console.log(`Verified ${requiredFiles.length} built documentation artifacts in docs/dist.`);
