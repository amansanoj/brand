import { describe, expect, test } from "bun:test";
import {
  CONTENT_WIDTH,
  OG_CONFIG,
  renderCoverPng,
  renderGithubSocialPreviewPng,
  renderOgPng,
  renderRepoBannerPng,
  selectTitleLayout,
} from "../docs/src/lib/og";

function readPngChunks(buf: Buffer): Array<{ type: string; data: Buffer }> {
  const sig = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  expect(buf.subarray(0, 8).equals(sig)).toBe(true);
  const chunks: Array<{ type: string; data: Buffer }> = [];
  let offset = 8;
  while (offset < buf.length) {
    const length = buf.readUInt32BE(offset);
    const type = buf.subarray(offset + 4, offset + 8).toString("ascii");
    const data = buf.subarray(offset + 8, offset + 8 + length);
    chunks.push({ type, data });
    offset += 12 + length;
  }
  return chunks;
}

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
      expect(first.includes(Buffer.from("Software\0@amansanoj/brand"))).toBe(true);
    }
  });

  test("places tEXt metadata chunks before IDAT with valid schema JSON", async () => {
    const png = await renderOgPng({ title: "Agent Instructions", section: "AI agents" });
    const chunks = readPngChunks(png);
    const firstIdat = chunks.findIndex((c) => c.type === "IDAT");
    const textIndices = chunks
      .map((c, idx) => (c.type === "tEXt" ? idx : -1))
      .filter((idx) => idx !== -1);

    expect(chunks[0]?.type).toBe("IHDR");
    expect(chunks[chunks.length - 1]?.type).toBe("IEND");
    expect(firstIdat).toBeGreaterThan(0);
    expect(textIndices.length).toBeGreaterThanOrEqual(2);
    for (const idx of textIndices) {
      expect(idx).toBeLessThan(firstIdat);
    }

    const descriptionChunk = chunks.find(
      (c) => c.type === "tEXt" && c.data.subarray(0, 12).toString("latin1") === "Description\0",
    );
    expect(descriptionChunk).toBeDefined();
    const spec = JSON.parse(descriptionChunk!.data.subarray(12).toString("utf8"));
    expect(spec.package).toBe("@amansanoj/brand");
    expect("schemaVersion" in spec).toBe(false);
    expect("generatorVersion" in spec).toBe(false);
    expect("packageVersion" in spec).toBe(false);
  });
});
