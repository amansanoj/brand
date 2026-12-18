import { describe, expect, test } from "bun:test";
import { existsSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { tokens, tailwindConfig, globalsCss } from "../index";
import { getAllExplorerTokens } from "../docs/src/lib/tokens";

const rootDir = resolve(import.meta.dir, "..");
const distDir = join(rootDir, "docs", "dist");

describe("Fumadocs documentation build", () => {
  test("built docs/dist exists and contains expected routes and canonical assets", () => {
    expect(existsSync(distDir)).toBe(true);
    for (const rel of [
      "index.html",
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
    ]) {
      expect(existsSync(join(distDir, rel))).toBe(true);
    }
  });

  test("static search index contains /brand/ prefixed URLs", () => {
    const raw = readFileSync(join(distDir, "api/search.json"), "utf8");
    expect(() => JSON.parse(raw)).not.toThrow();
    expect(raw).toContain("/brand/foundations/colors");
  });

  test("canonical tokens.json in docs/dist matches root tokens.json byte-for-byte", () => {
    const rootTokens = readFileSync(join(rootDir, "tokens.json"), "utf8");
    const distTokens = readFileSync(join(distDir, "tokens.json"), "utf8");
    expect(distTokens).toBe(rootTokens);
  });

  test("all internal /brand/ links in llms.txt resolve to built HTML files", () => {
    const llmsTxt = readFileSync(join(distDir, "llms.txt"), "utf8");
    const matches = [...llmsTxt.matchAll(/\(\/brand([^)]*)\)/g)];
    expect(matches.length).toBeGreaterThanOrEqual(11);
    for (const [, sub] of matches) {
      const clean = (sub ?? "").replace(/^\//, "");
      const htmlPath = clean ? join(distDir, clean, "index.html") : join(distDir, "index.html");
      expect(existsSync(htmlPath)).toBe(true);
    }
  });

  test("built documentation has no stale contradictory gold contrast ratios", () => {
    const full = readFileSync(join(distDir, "llms-full.txt"), "utf8");
    expect(full).not.toContain("8.72:1");
    expect(full).not.toContain("9.27:1");
    expect(full).toContain("9.60:1");
    expect(full).toContain("9.56:1");
    expect(full).toContain("8.16:1");
  });

  test("documented package exports and explorer count match canonical source", () => {
    expect(tokens.color.hex.light.base.primary).toBe("#263450");
    expect(tokens.color.hex.dark.base.primary).toBe("#afbdd9");
    expect(tokens.transition.fast).toBe("150ms ease");
    expect(globalsCss).toBe("@amansanoj/brand/globals.css");
    expect(tailwindConfig.darkMode).toBe("class");
    expect(getAllExplorerTokens().length).toBe(123);
  });
});
