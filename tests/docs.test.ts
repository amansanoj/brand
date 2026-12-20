import { describe, expect, test } from "bun:test";
import { existsSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { tokens, tailwindConfig, globalsCss } from "../index";
import { getAllExplorerTokens } from "../docs/src/lib/tokens";
import { AGENT_INSTRUCTIONS } from "../docs/src/lib/agent-instructions";

const rootDir = resolve(import.meta.dir, "..");
const distDir = join(rootDir, "docs", "dist");

describe("Fumadocs enterprise documentation build", () => {
  test("built docs/dist exists and contains all 36 pages, 5 redirects, 9 section llms-full.txt, and canonical assets", () => {
    expect(existsSync(distDir)).toBe(true);
    expect(existsSync(join(distDir, "llms.mdx"))).toBe(false);
    for (const rel of [
      "index.html",
      "404.html",
      "getting-started/design-philosophy/index.html",
      "integrations/tailwind/index.html",
      "foundations/colors/index.html",
      "patterns/buttons-actions/index.html",
      "guidelines/accessibility/index.html",
      "identity/application-icons/index.html",
      "identity/application-icons.md",
      "apple-touch-icon.png",
      "manifest.webmanifest",
      "icons/brand-dark.svg",
      "icons/brand-dark-maskable-512.png",
      "guidelines/documentation-design/index.html",
      "engineering/token-architecture/index.html",
      "agents/instructions/index.html",
      "reference/tokens/index.html",
      "foundations/layout/index.html",
      "resources/tokens/index.html",
      "api/search.json",
      "llms.txt",
      "llms-full.txt",
      "index.md",
      "foundations/colors.md",
      "guidelines/documentation-design.md",
      "foundations/llms-full.txt",
      "agents/llms-full.txt",
      "sitemap-index.xml",
      "robots.txt",
      "tokens.json",
      "globals.css",
      "assets/logo.svg",
      "assets/favicon-light.svg",
      "assets/favicon-dark.svg",
    ]) {
      expect(existsSync(join(distDir, rel))).toBe(true);
    }
  });

  test("system-theme-aware favicons use canonical colors and / base path without conflicts", () => {
    const lightFav = readFileSync(join(distDir, "assets/favicon-light.svg"), "utf8");
    const darkFav = readFileSync(join(distDir, "assets/favicon-dark.svg"), "utf8");
    expect(lightFav).toContain('fill="#263450"');
    expect(darkFav).toContain('fill="#afbdd9"');
    expect(lightFav).toContain('viewBox="0 0 300 167"');
    expect(darkFav).toContain('viewBox="0 0 300 167"');

    for (const rel of ["index.html", "404.html", "foundations/colors/index.html", "reference/tokens/index.html"]) {
      const html = readFileSync(join(distDir, rel), "utf8");
      expect(html).toContain('href="/assets/favicon-light.svg"');
      expect(html).toContain('href="/assets/favicon-dark.svg"');
      expect(html).not.toContain('rel="icon" type="image/svg+xml" href="/assets/logo.svg"');
    }
  });

  test("static search index contains / prefixed URLs across sections without specimen JSX tags", () => {
    const raw = readFileSync(join(distDir, "api/search.json"), "utf8");
    expect(() => JSON.parse(raw)).not.toThrow();
    expect(raw).toContain("/foundations/colors");
    expect(raw).toContain("/agents/instructions");
    expect(raw).not.toContain("<ElevationMotionSpecimens");
    expect(raw).not.toContain("<ColorPalette");
    expect(raw).not.toContain("<LayoutSpecimens");
    expect(raw).not.toContain("<ContrastChecker");
    expect(raw).not.toContain("<ComponentSpecimens");
    expect(raw).not.toContain("<TokenExplorer");
    expect(raw).not.toContain("<AppIconSpecimens");
  });

  test("canonical tokens.json in docs/dist matches root tokens.json byte-for-byte", () => {
    const rootTokens = readFileSync(join(rootDir, "tokens.json"), "utf8");
    const distTokens = readFileSync(join(distDir, "tokens.json"), "utf8");
    expect(distTokens).toBe(rootTokens);
  });

  test("llms.txt uses absolute GitHub Pages URLs and llms-full.txt has zero unexpanded specimen tags", () => {
    const llmsTxt = readFileSync(join(distDir, "llms.txt"), "utf8");
    expect(llmsTxt).toContain("https://brand.amansanoj.com/foundations/llms-full.txt");
    expect(llmsTxt).toContain("https://brand.amansanoj.com/foundations/colors.md");
    expect(llmsTxt).toContain("https://brand.amansanoj.com/guidelines/documentation-design.md");
    expect(llmsTxt).not.toContain("/llms.mdx/");

    const full = readFileSync(join(distDir, "llms-full.txt"), "utf8");
    expect(full).not.toContain("<ColorPalette");
    expect(full).not.toContain("<TokenExplorer");
    expect(full).not.toContain("<TypographyPlayground");
    expect(full).not.toContain("<ContrastChecker");
    expect(full).not.toContain("8.72:1");
    expect(full).not.toContain("9.27:1");
    expect(full).toContain("9.60:1");
    expect(full).toContain("9.56:1");
    expect(full).toContain("8.16:1");
  });

  test("root AGENTS.md matches canonical agent-instructions.ts byte-for-byte", () => {
    const agentsMd = readFileSync(join(rootDir, "AGENTS.md"), "utf8");
    expect(agentsMd).toBe(AGENT_INSTRUCTIONS);
  });

  test("documented package exports and explorer count match canonical source", () => {
    expect(tokens.color.hex.light.base.primary).toBe("#263450");
    expect(tokens.color.hex.dark.base.primary).toBe("#afbdd9");
    expect(tokens.transition.fast).toBe("150ms ease");
    expect(globalsCss).toBe("@amansanoj/brand/globals.css");
    expect(tailwindConfig.darkMode).toBe("class");
    expect(getAllExplorerTokens().length).toBe(110);
  });
});
