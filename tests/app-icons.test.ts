import { describe, expect, test } from "bun:test";
import { inflateSync } from "node:zlib";
import tokens from "../tokens.json";
import {
  APP_ICON_CONFIG,
  REFERENCE_APP_ICONS,
  computeAppIconLayout,
  getAppIconColors,
  rasterizeSvg,
  renderAppIconPng,
  renderAppIconSvg,
} from "../docs/src/lib/app-icons";

const PNG_MAGIC = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

function paeth(a: number, b: number, c: number): number {
  const p = a + b - c;
  const pa = Math.abs(p - a);
  const pb = Math.abs(p - b);
  const pc = Math.abs(p - c);
  if (pa <= pb && pa <= pc) return a;
  if (pb <= pc) return b;
  return c;
}

function decodePng(buf: Buffer) {
  expect(buf.subarray(0, 8).equals(PNG_MAGIC)).toBe(true);
  let offset = 8;
  let width = 0;
  let height = 0;
  let colorType = 0;
  const idat: Buffer[] = [];
  while (offset < buf.length) {
    const len = buf.readUInt32BE(offset);
    const type = buf.subarray(offset + 4, offset + 8).toString("ascii");
    const data = buf.subarray(offset + 8, offset + 8 + len);
    if (type === "IHDR") {
      width = data.readUInt32BE(0);
      height = data.readUInt32BE(4);
      colorType = data[9]!;
    } else if (type === "IDAT") {
      idat.push(data);
    } else if (type === "IEND") {
      break;
    }
    offset += 12 + len;
  }
  const bpp = colorType === 6 ? 4 : 3;
  const stride = width * bpp;
  const raw = inflateSync(Buffer.concat(idat));
  const pixels = Buffer.alloc(height * stride);
  for (let y = 0; y < height; y++) {
    const filter = raw[y * (stride + 1)]!;
    const rowStart = y * (stride + 1) + 1;
    const outStart = y * stride;
    for (let x = 0; x < stride; x++) {
      const val = raw[rowStart + x]!;
      const left = x >= bpp ? pixels[outStart + x - bpp]! : 0;
      const up = y > 0 ? pixels[outStart - stride + x]! : 0;
      const upLeft = y > 0 && x >= bpp ? pixels[outStart - stride + x - bpp]! : 0;
      let recon = val;
      if (filter === 1) recon = (val + left) & 0xff;
      else if (filter === 2) recon = (val + up) & 0xff;
      else if (filter === 3) recon = (val + ((left + up) >> 1)) & 0xff;
      else if (filter === 4) recon = (val + paeth(left, up, upLeft)) & 0xff;
      pixels[outStart + x] = recon;
    }
  }
  return {
    width,
    height,
    rgb: (x: number, y: number): [number, number, number] => {
      const i = (y * width + x) * bpp;
      return [pixels[i]!, pixels[i + 1]!, pixels[i + 2]!];
    },
  };
}

function hexToRgb(hex: string): [number, number, number] {
  const h = hex.replace("#", "");
  return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
}

describe("Canonical application icon system (Editorial Signature Grid 1:2:2)", () => {
  test("enforces exact 1:2:2 padding, monogram, and title relationships", () => {
    expect(APP_ICON_CONFIG.padding).toBe(104);
    expect(APP_ICON_CONFIG.monogram.width).toBe(208);
    expect(APP_ICON_CONFIG.typography.sharedFontSize).toBe(208);
    expect(APP_ICON_CONFIG.monogram.width / APP_ICON_CONFIG.padding).toBe(2);
    expect(APP_ICON_CONFIG.typography.sharedFontSize / APP_ICON_CONFIG.monogram.width).toBe(1);
    expect(APP_ICON_CONFIG.monogram.width / APP_ICON_CONFIG.monogram.height).toBeCloseTo(300 / 167, 10);
    expect(APP_ICON_CONFIG.typography.lineHeight).toBe(1.04);
  });

  test("uses exact canonical Brand token colors with zero duplication", () => {
    expect(getAppIconColors("dark")).toEqual({
      background: tokens.color.hex.dark.base.background,
      monogram: tokens.color.hex.dark.base.primary,
      title: tokens.color.hex.dark.base.text,
    });
    expect(getAppIconColors("light")).toEqual({
      background: tokens.color.hex.light.base.background,
      monogram: tokens.color.hex.light.base.primary,
      title: tokens.color.hex.light.base.text,
    });
  });

  test("all four reference products share identical font size, baselines, and layout box without fallbacks", async () => {
    const layouts = await Promise.all(
      REFERENCE_APP_ICONS.map((ref) =>
        computeAppIconLayout({ title: ref.name, theme: "dark", variant: "standard" }),
      ),
    );
    const first = layouts[0]!.spec;
    for (const { spec } of layouts) {
      expect(spec.grid).toBe("editorial-signature-1-2-2");
      expect(spec.layoutBox).toEqual(first.layoutBox);
      expect(spec.monogram).toEqual(first.monogram);
      expect(spec.text.size).toBe(208);
      expect(spec.text.usedFallbackTier).toBe(false);
      expect(spec.text.line1Top).toBe(first.text.line1Top);
      expect(spec.text.line2Top).toBe(first.text.line2Top);
      expect(spec.text.bottomAnchorY).toBe(920);
      expect(Math.max(...spec.text.lineWidths)).toBeLessThanOrEqual(APP_ICON_CONFIG.contentWidth - 4);
    }

    // Verify expected canonical line breaks for the reference family
    expect(layouts[0]!.spec.text.lines).toEqual(["Brand"]);
    expect(layouts[1]!.spec.text.lines).toEqual(["Asset", "Studio"]);
    expect(layouts[2]!.spec.text.lines).toEqual(["Portfolio"]);
    expect(layouts[3]!.spec.text.lines).toEqual(["Design", "Notes"]);
  });

  test("preserves identical geometry and typography between dark and light variants", async () => {
    for (const ref of REFERENCE_APP_ICONS) {
      const dark = await computeAppIconLayout({ title: ref.name, theme: "dark", variant: "standard" });
      const light = await computeAppIconLayout({ title: ref.name, theme: "light", variant: "standard" });
      expect(dark.spec.monogram).toEqual(light.spec.monogram);
      expect(dark.spec.text).toEqual(light.spec.text);
      expect(dark.spec.layoutBox).toEqual(light.spec.layoutBox);
    }
  });

  test("SVG masters are self-contained vector outlines with no external font or image references", async () => {
    const svg = await renderAppIconSvg({ title: "Brand", theme: "dark" });
    expect(svg).toContain('viewBox="0 0 1024 1024"');
    expect(svg).toContain('fill="#050505"');
    expect(svg).toContain('fill="#afbdd9"');
    expect(svg).toContain('fill="#e6e6e6"');
    expect(svg).not.toContain("<image");
    expect(svg).not.toContain("fonts.googleapis");
    expect(svg).not.toContain("data:image");
  });

  test("SVG and PNG outputs are byte-for-byte deterministic with exact dimensions", async () => {
    const s1 = await renderAppIconSvg({ title: "Asset Studio", theme: "light" });
    const s2 = await renderAppIconSvg({ title: "Asset Studio", theme: "light" });
    expect(s1).toBe(s2);

    const p1 = await renderAppIconPng({ title: "Brand", theme: "dark", size: 180 });
    const p2 = await renderAppIconPng({ title: "Brand", theme: "dark", size: 180 });
    expect(p1.equals(p2)).toBe(true);

    for (const size of [
      APP_ICON_CONFIG.sizes.master,
      APP_ICON_CONFIG.sizes.pwaLarge,
      APP_ICON_CONFIG.sizes.pwaSmall,
      APP_ICON_CONFIG.sizes.appleTouch,
    ]) {
      const img = decodePng(rasterizeSvg(s1, size));
      expect(img.width).toBe(size);
      expect(img.height).toBe(size);
    }
  });

  test("standard icons keep all ink strictly inside canvas bounds including descenders", async () => {
    for (const ref of REFERENCE_APP_ICONS) {
      const { svg, spec } = await computeAppIconLayout({ title: ref.name, theme: "dark", variant: "standard" });
      const img = decodePng(rasterizeSvg(svg, 512));
      const bg = hexToRgb(spec.colors.background);
      for (let y = 0; y < 512; y++) {
        for (let x = 0; x < 512; x++) {
          const c = img.rgb(x, y);
          const isInk = Math.max(Math.abs(c[0] - bg[0]), Math.abs(c[1] - bg[1]), Math.abs(c[2] - bg[2])) > 4;
          if (!isInk) continue;
          // At 512px scale, keep at least 36px (72px at 1024px) clear of every canvas edge
          if (x < 36 || x >= 476 || y < 36 || y >= 476) {
            throw new Error(`Ink near canvas edge for ${ref.name} at (${x}, ${y}) on 512px canvas`);
          }
        }
      }
    }
  });

  test("all maskable 512x512 icons use one shared transform and stay strictly inside the 80% safe circle", async () => {
    for (const ref of REFERENCE_APP_ICONS) {
      for (const theme of ["dark", "light"] as const) {
        const { svg, spec } = await computeAppIconLayout({ title: ref.name, theme, variant: "maskable" });
        expect(spec.maskableTransform).toEqual({
          scale: 0.72,
          offsetX: 9,
          offsetY: -4,
          safeCircleRadius: 409.6,
        });
        const img = decodePng(rasterizeSvg(svg, 512));
        expect(img.width).toBe(512);
        expect(img.height).toBe(512);
        const bg = hexToRgb(spec.colors.background);
        const center = 256;
        const maxR = 512 * 0.4; // 204.8px (W3C 80% diameter circle)
        for (let y = 0; y < 512; y++) {
          for (let x = 0; x < 512; x++) {
            const dist = Math.hypot(x + 0.5 - center, y + 0.5 - center);
            if (dist <= maxR) continue;
            const c = img.rgb(x, y);
            const drift = Math.max(Math.abs(c[0] - bg[0]), Math.abs(c[1] - bg[1]), Math.abs(c[2] - bg[2]));
            if (drift > 2) {
              throw new Error(
                `Maskable safe-zone violation for ${ref.name} (${theme}) at (${x}, ${y}), dist=${dist.toFixed(1)} > ${maxR}`,
              );
            }
          }
        }
      }
    }
  });
});
