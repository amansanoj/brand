import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const docsDir = dirname(dirname(fileURLToPath(import.meta.url)));
const distDir = join(docsDir, "dist");

const requiredFiles = [
  "index.html",
  "getting-started/design-philosophy/index.html",
  "getting-started/installation/index.html",
  "getting-started/theming/index.html",
  "integrations/html-css/index.html",
  "integrations/react-vite/index.html",
  "integrations/astro/index.html",
  "integrations/tailwind/index.html",
  "integrations/typescript-json/index.html",
  "foundations/colors/index.html",
  "foundations/typography/index.html",
  "foundations/spacing/index.html",
  "foundations/radius-borders/index.html",
  "foundations/surfaces-elevation/index.html",
  "foundations/motion/index.html",
  "foundations/breakpoints-layering/index.html",
  "identity/logo/index.html",
  "identity/favicons-assets/index.html",
  "patterns/buttons-actions/index.html",
  "patterns/navigation-search/index.html",
  "patterns/forms-validation/index.html",
  "patterns/cards-overlays/index.html",
  "patterns/feedback-states/index.html",
  "guidelines/accessibility/index.html",
  "guidelines/consistency-mistakes/index.html",
  "engineering/token-architecture/index.html",
  "engineering/standards-testing/index.html",
  "agents/instructions/index.html",
  "agents/workflow/index.html",
  "agents/review-checklist/index.html",
  "agents/machine-readable/index.html",
  "reference/tokens/index.html",
  "reference/contrast/index.html",
  "reference/exports-changelog/index.html",
  "reference/migration/index.html",
  // Legacy redirects
  "foundations/layout/index.html",
  "foundations/elevation-motion/index.html",
  "getting-started/migration/index.html",
  "resources/components/index.html",
  "resources/accessibility/index.html",
  "resources/tokens/index.html",
  // Search, LLMs, SEO, Assets
  "api/search.json",
  "llms.txt",
  "llms-full.txt",
  "llms.mdx/index.md",
  "llms.mdx/foundations/colors.md",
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
for (const rawTag of ["<ColorPalette", "<TokenExplorer", "<TypographyPlayground", "<ContrastChecker", "<CopyAgentInstructions"]) {
  if (llmsFull.includes(rawTag)) {
    throw new Error(`Unexpanded JSX tag ${rawTag} found in llms-full.txt`);
  }
}

const retiredHexPattern = /#(652023|8b2c30|8f5d14|be3d43)\b/i;
if (retiredHexPattern.test(llmsFull)) {
  throw new Error("Retired v3 hex literal found in llms-full.txt");
}

console.log(`Verified ${requiredFiles.length} built documentation artifacts in docs/dist.`);
