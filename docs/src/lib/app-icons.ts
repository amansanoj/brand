import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import satori from "satori";
import { Resvg } from "@resvg/resvg-js";
import tokens from "../../../tokens.json";
import pkg from "../../../package.json";

const require = createRequire(import.meta.url);

function findRepoAsset(relativePath: string): string {
  let dir = path.dirname(fileURLToPath(import.meta.url));
  for (let i = 0; i < 8; i++) {
    const candidate = path.join(dir, relativePath);
    if (fs.existsSync(candidate) && fs.existsSync(path.join(dir, "tokens.json"))) {
      return candidate;
    }
    const parent = path.dirname(dir);
    if (parent === dir) break;
    dir = parent;
  }
  throw new Error(`Unable to locate canonical asset "${relativePath}" from ${import.meta.url}`);
}

const LOGO_PATH = findRepoAsset("assets/logo.svg");

/**
 * Canonical mathematical specification for @amansanoj/brand application icons.
 *
 * All dimensions are defined in the 1024×1024 master design coordinate space on
 * the brand's 8px Fibonacci grid [8, 16, 24, 40, 64, 104, 168, 272]:
 * - Canvas: 1024 × 1024 (1:1 opaque square; no baked rounded corners)
 * - Outer padding: 104px (13 × 8, ~10.16%) → 816 × 816 safe box
 * - Monogram: canonical 300:167 AS mark at width 272px (34 × 8 = exactly 1/3 of 816px)
 *   and height 151.4133px, anchored at (104, 104)
 * - Minimum monogram-to-title gap: 64px (8 × 8)
 * - Product name: Instrument Sans 600, bottom-anchored at y = 920 (baseline/box bottom),
 *   left-aligned at x = 104, tight display leading (1.02) and tracking (-0.035em),
 *   sized from 8px grid candidates using the publication 4:3 second-line cost.
 * - Maskable safe zone (W3C / Android 80% centered circle, r = 409.6px):
 *   The inscribed square uses 224px padding (28 × 8, 21.875%) → 576 × 576 safe box
 *   whose four corners sit at sqrt(288² + 288²) = 407.3px < 409.6px from center.
 */
export const APP_ICON_CONFIG = {
  masterSize: 1024,
  padding: 104, // 13 × 8
  maskablePadding: 224, // 28 × 8 (all corners inside r = 409.6px)
  monogram: {
    nativeWidth: 300,
    nativeHeight: 167,
    width: 272, // 34 × 8 = 1/3 of 816px safe width
    height: (272 * 167) / 300, // 151.4133px
  },
  minMonogramTitleGap: 64, // 8 × 8
  typography: {
    fontFamily: "Instrument Sans",
    fontWeight: 600 as const,
    lineHeight: 1.02,
    letterSpacing: "-0.035em",
    opticalClearance: 4,
    secondLineCost: 4 / 3,
    candidates: [272, 248, 232, 216, 200, 184, 168, 152, 136, 120, 112] as const,
  },
  sizes: {
    master: 1024,
    appleTouch: 180,
    pwaSmall: 192,
    pwaLarge: 512,
    maskable: 512,
  },
} as const;

export type AppIconTheme = "dark" | "light";
export type AppIconVariant = "standard" | "maskable";

export interface AppIconReference {
  slug: string;
  name: string;
  note: string;
}

export const REFERENCE_APP_ICONS: readonly AppIconReference[] = [
  { slug: "brand", name: "Brand", note: "Short single word" },
  { slug: "og-studio", name: "OG Studio", note: "Multiword product name" },
  { slug: "portfolio", name: "Portfolio", note: "Longer single word" },
  { slug: "big-bad-barry", name: "Big Bad Barry", note: "Balanced multiline composition" },
] as const;

export function getAppIconColors(theme: AppIconTheme) {
  return {
    background: tokens.color.hex[theme].base.background,
    monogram: tokens.color.hex[theme].base.primary,
    title: tokens.color.hex[theme].base.text,
  };
}

let cachedFontData: Buffer | null = null;
let cachedLogoPaths: string[] | null = null;

function loadDisplayFont(): Buffer {
  if (cachedFontData) return cachedFontData;
  cachedFontData = fs.readFileSync(
    require.resolve("@fontsource/instrument-sans/files/instrument-sans-latin-600-normal.woff"),
  );
  return cachedFontData;
}

function loadLogoPaths(): string[] {
  if (cachedLogoPaths) return cachedLogoPaths;
  const raw = fs.readFileSync(LOGO_PATH, "utf8");
  cachedLogoPaths = Array.from(raw.matchAll(/\sd="([^"]+)"/g), (m) => m[1]!);
  if (cachedLogoPaths.length === 0) {
    throw new Error("No path geometry found in assets/logo.svg");
  }
  return cachedLogoPaths;
}

async function measureLines(
  texts: readonly string[],
  size: number,
): Promise<Map<string, { width: number; height: number }>> {
  const font = loadDisplayFont();
  const measurements = new Map<string, { width: number; height: number }>();
  const width = 4096;
  await satori(
    {
      type: "div",
      props: {
        style: { display: "flex", width, flexDirection: "column", alignItems: "flex-start" },
        children: texts.map((text) => ({
          type: "div",
          props: {
            style: {
              display: "flex",
              whiteSpace: "nowrap",
              flexShrink: 0,
              fontFamily: APP_ICON_CONFIG.typography.fontFamily,
              fontWeight: APP_ICON_CONFIG.typography.fontWeight,
              fontSize: size,
              lineHeight: APP_ICON_CONFIG.typography.lineHeight,
              letterSpacing: APP_ICON_CONFIG.typography.letterSpacing,
            },
            children: text,
          },
        })),
      },
    } as Parameters<typeof satori>[0],
    {
      width,
      fonts: [
        {
          name: APP_ICON_CONFIG.typography.fontFamily,
          data: font,
          weight: APP_ICON_CONFIG.typography.fontWeight,
          style: "normal",
        },
      ],
      embedFont: false,
      onNodeDetected(node) {
        if (node.textContent !== undefined) {
          measurements.set(node.textContent, { width: node.width, height: node.height });
        }
      },
    },
  );
  return measurements;
}

export interface AppIconTextLayout {
  size: number;
  lines: readonly string[];
  widths: readonly number[];
  heights: readonly number[];
  blockHeight: number;
}

/**
 * Selects the optimal 1- or 2-line arrangement (or 3-line fallback for very long
 * names) using measured Instrument Sans 600 metrics and the publication 4:3
 * second-line cost. Prefers balanced breaks over awkward orphans.
 */
export async function selectAppIconTitleLayout(
  title: string,
  maxWidth: number,
  maxHeight: number,
): Promise<AppIconTextLayout> {
  const { candidates, secondLineCost, opticalClearance } = APP_ICON_CONFIG.typography;
  const normalized = title.trim().replace(/\s+/g, " ");
  if (!normalized || normalized.length > 64) {
    throw new Error(`Invalid app icon title: "${title}"`);
  }
  const words = normalized.split(" ");
  const arrangements: string[][] = [[normalized]];
  for (let i = 1; i < words.length; i++) {
    arrangements.push([words.slice(0, i).join(" "), words.slice(i).join(" ")]);
  }
  if (words.length >= 3) {
    for (let i = 1; i < words.length - 1; i++) {
      for (let j = i + 1; j < words.length; j++) {
        arrangements.push([
          words.slice(0, i).join(" "),
          words.slice(i, j).join(" "),
          words.slice(j).join(" "),
        ]);
      }
    }
  }
  const texts = [...new Set(arrangements.flat())];
  let best: (AppIconTextLayout & { score: number }) | undefined;

  for (const size of candidates) {
    if (best && size < best.score) break;
    const measured = await measureLines(texts, size);
    for (const lines of arrangements) {
      const metrics = lines.map((line) => measured.get(line));
      if (metrics.some((m) => !m || m.width > maxWidth - opticalClearance)) continue;
      const widths = metrics.map((m) => m!.width);
      const heights = metrics.map((m) => m!.height);
      const blockHeight = heights.reduce((a, b) => a + b, 0);
      if (blockHeight > maxHeight - opticalClearance) continue;

      const balance = Math.min(...widths) / Math.max(...widths);
      const orphan =
        lines.length >= 2 &&
        /(?:^|\s)(?:&|a|an|and|at|by|for|in|of|on|or|the|to|with)$/i.test(lines[lines.length - 2]!);
      // Strong 1-line preference (4:3 cost), balanced 2-line preference, penalize 3 lines.
      const linePenalty = lines.length === 1 ? 1 : lines.length === 2 ? secondLineCost : secondLineCost ** 2;
      const score = (size / linePenalty) * (0.85 + 0.15 * balance) * (orphan ? 0.9 : 1);

      if (!best || score > best.score || (score === best.score && lines.length < best.lines.length)) {
        best = { size, lines, widths, heights, blockHeight, score };
      }
    }
  }

  if (!best) {
    throw new Error(`App icon title cannot fit safely: "${title}" (${maxWidth}×${maxHeight}px)`);
  }
  return {
    size: best.size,
    lines: best.lines,
    widths: best.widths,
    heights: best.heights,
    blockHeight: best.blockHeight,
  };
}

export interface AppIconRenderOptions {
  title: string;
  theme?: AppIconTheme;
  variant?: AppIconVariant;
}

export interface AppIconLayoutSpec {
  package: string;
  title: string;
  theme: AppIconTheme;
  variant: AppIconVariant;
  canvas: readonly [number, number];
  safeArea: {
    padding: number;
    x: number;
    y: number;
    width: number;
    height: number;
    maskableSafeCircleRadius?: number;
  };
  colors: {
    background: string;
    monogram: string;
    title: string;
  };
  monogram: {
    x: number;
    y: number;
    width: number;
    height: number;
    nativeViewBox: readonly [number, number];
  };
  text: {
    fontFamily: string;
    fontWeight: number;
    lineHeight: number;
    letterSpacing: string;
    size: number;
    lines: readonly string[];
    lineWidths: readonly number[];
    x: number;
    y: number;
    bottomAnchorY: number;
    blockHeight: number;
  };
}

function round(value: number, digits = 2): number {
  const factor = 10 ** digits;
  return Math.round(value * factor) / factor;
}

// Compute actual bottom-left optical coordinates in the 1024 master space.
// Maskable variant uniformly scales the exact inner 816×816 composition into the
// centered 576×576 square inscribed within Android's 80% safe circle (r = 409.6px).
export async function computeAppIconLayout(
  options: AppIconRenderOptions,
): Promise<{ svg: string; spec: AppIconLayoutSpec }> {
  const theme = options.theme ?? "dark";
  const variant = options.variant ?? "standard";
  const colors = getAppIconColors(theme);
  const M = APP_ICON_CONFIG.masterSize;
  const basePad = APP_ICON_CONFIG.padding; // 104
  const baseBox = M - 2 * basePad; // 816
  const baseMonoW = APP_ICON_CONFIG.monogram.width; // 272
  const baseMonoH = APP_ICON_CONFIG.monogram.height; // 151.4133
  const baseGap = APP_ICON_CONFIG.minMonogramTitleGap; // 64
  const maxTitleHeight = baseBox - baseMonoH - baseGap;

  // Layout is computed in the canonical standard space so light/dark and
  // standard/maskable have identical proportions, line breaks, and wrapping.
  const titleLayout = await selectAppIconTitleLayout(options.title, baseBox, maxTitleHeight);

  const scale =
    variant === "maskable"
      ? (M - 2 * APP_ICON_CONFIG.maskablePadding) / baseBox // 576 / 816 = 0.705882...
      : 1;
  const effectivePad = variant === "maskable" ? APP_ICON_CONFIG.maskablePadding : basePad;
  const safeBox = M - 2 * effectivePad;

  const monoX = effectivePad;
  const monoY = effectivePad;
  const monoW = baseMonoW * scale;
  const monoH = baseMonoH * scale;
  const logoPaths = loadLogoPaths();
  const logoPathScale = monoW / APP_ICON_CONFIG.monogram.nativeWidth;

  const fontSize = titleLayout.size * scale;
  const textBottomY = M - effectivePad;
  const textBlockHeight = titleLayout.blockHeight * scale;
  const textTopY = textBottomY - textBlockHeight;

  // Render pure vector glyph outlines with Satori (zero external font references!).
  const font = loadDisplayFont();
  let cursorY = textTopY;
  const textChildren = titleLayout.lines.map((line, i) => {
    const top = cursorY;
    cursorY += titleLayout.heights[i]! * scale;
    return {
      type: "div",
      props: {
        children: line,
        style: {
          position: "absolute",
          left: effectivePad,
          top,
          display: "flex",
          whiteSpace: "nowrap",
          color: colors.title,
          fontFamily: APP_ICON_CONFIG.typography.fontFamily,
          fontWeight: APP_ICON_CONFIG.typography.fontWeight,
          fontSize,
          lineHeight: APP_ICON_CONFIG.typography.lineHeight,
          letterSpacing: APP_ICON_CONFIG.typography.letterSpacing,
        },
      },
    };
  });

  const textSvg = await satori(
    {
      type: "div",
      props: {
        style: {
          display: "flex",
          width: M,
          height: M,
          backgroundColor: "transparent",
        },
        children: textChildren,
      },
    } as Parameters<typeof satori>[0],
    {
      width: M,
      height: M,
      fonts: [
        {
          name: APP_ICON_CONFIG.typography.fontFamily,
          data: font,
          weight: APP_ICON_CONFIG.typography.fontWeight,
          style: "normal",
        },
      ],
    },
  );

  // Extract pure vector path outlines from Satori's SVG wrapper.
  const glyphPaths = textSvg.slice(textSvg.indexOf(">") + 1, textSvg.lastIndexOf("</svg>"));
  const monogramGroup = `<g transform="translate(${round(monoX, 3)} ${round(monoY, 3)}) scale(${logoPathScale.toFixed(6)})">${logoPaths.map((d) => `<path d="${d}" fill="${colors.monogram}"/>`).join("")}</g>`;

  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" width="${M}" height="${M}" viewBox="0 0 ${M} ${M}" fill="none">` +
    `<rect width="${M}" height="${M}" fill="${colors.background}"/>` +
    monogramGroup +
    glyphPaths +
    `</svg>`;

  const spec: AppIconLayoutSpec = {
    package: pkg.name,
    title: options.title.trim().replace(/\s+/g, " "),
    theme,
    variant,
    canvas: [M, M],
    safeArea: {
      padding: effectivePad,
      x: effectivePad,
      y: effectivePad,
      width: safeBox,
      height: safeBox,
      ...(variant === "maskable" ? { maskableSafeCircleRadius: M * 0.4 } : {}),
    },
    colors,
    monogram: {
      x: round(monoX, 2),
      y: round(monoY, 2),
      width: round(monoW, 2),
      height: round(monoH, 2),
      nativeViewBox: [APP_ICON_CONFIG.monogram.nativeWidth, APP_ICON_CONFIG.monogram.nativeHeight],
    },
    text: {
      fontFamily: APP_ICON_CONFIG.typography.fontFamily,
      fontWeight: APP_ICON_CONFIG.typography.fontWeight,
      lineHeight: APP_ICON_CONFIG.typography.lineHeight,
      letterSpacing: APP_ICON_CONFIG.typography.letterSpacing,
      size: round(fontSize, 2),
      lines: titleLayout.lines,
      lineWidths: titleLayout.widths.map((w) => round(w * scale, 2)),
      x: effectivePad,
      y: round(textTopY, 2),
      bottomAnchorY: textBottomY,
      blockHeight: round(textBlockHeight, 2),
    },
  };

  return { svg, spec };
}

export function rasterizeSvg(svg: string, size: number): Buffer {
  return new Resvg(svg, {
    fitTo: { mode: "width", value: size },
    font: { loadSystemFonts: false },
  })
    .render()
    .asPng();
}

export async function renderAppIconSvg(options: AppIconRenderOptions): Promise<string> {
  return (await computeAppIconLayout(options)).svg;
}

export async function renderAppIconPng(
  options: AppIconRenderOptions & { size: number },
): Promise<Buffer> {
  const { svg } = await computeAppIconLayout(options);
  return rasterizeSvg(svg, options.size);
}
