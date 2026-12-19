import { describe, expect, test } from "bun:test";
import {
  CONTENT_WIDTH,
  GENERATOR_VERSION,
  OG_CONFIG,
  renderCoverPng,
  renderGithubSocialPreviewPng,
  renderOgPng,
  renderRepoBannerPng,
  selectTitleLayout,
} from "../docs/src/lib/og";

const maxHeight = 320;

describe("OG precision typography", () => {
  test("selects a single line when a modest size reduction is preferable", async () => {
    const layout = await selectTitleLayout("Agent Instructions", CONTENT_WIDTH, maxHeight);
    expect(layout.lines).toEqual(["Agent Instructions"]);
    expect(layout.size).toBe(72);
    expect(layout.widths[0]).toBeLessThanOrEqual(CONTENT_WIDTH - 4);
  });

  test("wraps long titles at measured word boundaries with balanced lines", async () => {
    const title = "Design Philosophy & Governance";
    const layout = await selectTitleLayout(title, CONTENT_WIDTH, maxHeight);
    expect(layout.lines).toEqual(["Design Philosophy", "& Governance"]);
    expect(layout.lines.join(" ")).toBe(title);
    expect(Math.max(...layout.widths)).toBeLessThanOrEqual(CONTENT_WIDTH - 4);
    expect(Math.min(...layout.widths) / Math.max(...layout.widths)).toBeGreaterThan(0.7);
  });

  test("obeys title size caps and rejects text that cannot fit safely", async () => {
    expect((await selectTitleLayout("Colors", CONTENT_WIDTH, maxHeight, 80)).size).toBe(80);
    await expect(selectTitleLayout("W".repeat(100), CONTENT_WIDTH, maxHeight)).rejects.toThrow("cannot fit safely");
    await expect(selectTitleLayout("Colors", CONTENT_WIDTH, 20)).rejects.toThrow("cannot fit safely");
    await expect(selectTitleLayout("  ", CONTENT_WIDTH, maxHeight)).rejects.toThrow("Invalid OG title");
    await expect(renderCoverPng({ width: 1200, height: 400, title: "Colors", section: "W".repeat(100) })).rejects.toThrow("OG subtitle cannot fit safely");
  });

  test("preserves canonical logo proportions and the 5:3 split", () => {
    expect(OG_CONFIG.lockup.logoWidth / OG_CONFIG.lockup.logoHeight).toBeCloseTo(300 / 167, 10);
    expect(OG_CONFIG.editorialRatio).toBe(5 / 8);
    expect(OG_CONFIG.lockup.logoWidth / OG_CONFIG.paddingX).toBe(5 / 4);
    expect(OG_CONFIG.lockup.packageFontSize).toBe(40);
  });

  test("all publication formats are byte-for-byte reproducible", async () => {
    for (const render of [
      () => renderOgPng({ title: "Design system" }),
      () => renderOgPng({ title: "Agent Instructions", section: "AI agents" }),
      () => renderOgPng({ title: "Design Philosophy & Governance", section: "Getting started" }),
      renderRepoBannerPng,
      renderGithubSocialPreviewPng,
    ]) {
      const first = await render();
      const second = await render();
      expect(first.equals(second)).toBe(true);
      expect(first.includes(Buffer.from(`@amansanoj/brand og-generator/${GENERATOR_VERSION}`))).toBe(true);
    }
  });
});
