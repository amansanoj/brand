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
 * Canonical mathematical specification: Editorial Signature Grid (1:2:2).
 *
 * Distinct spatial concepts on the 1024 × 1024 master canvas:
 * 1. Shared layout inset (padding): 104px (13 × 8 Fibonacci) on all four sides,
 *    defining the 816 × 816 content layout box.
 * 2. Glyph descender allowance: lowercase descenders (e.g. "g", "j", "p", "q", "y")
 *    on the final line may extend ~10px below the 920px line-box bottom (to y ≈ 930px),
 *    leaving 94px clear above the bottom canvas edge while keeping all products on one baseline.
 * 3. Platform maskable safe zone: W3C / Android centered 80% diameter circle
 *    (radius = 409.6px). A single shared transform (scale 0.72, shift +9, -4 about
 *    canvas center 512, 512) keeps every visible monogram and glyph pixel inside
 *    r ≤ 391.5px (~18.1px safety buffer) across the entire reference family.
 *
 * Key proportional relationships (exact 1:2:2):
 * - Layout inset : monogram width = 104 : 208 (1:2)
 * - Monogram width : shared title font size = 208 : 208 (1:1)
 * - Monogram preserves native 300:167 viewBox (208 × 115.7867px)
 */
export const APP_ICON_CONFIG = {
  masterSize: 1024,
  padding: 104, // Shared layout inset (13 × 8 Fibonacci)
  contentWidth: 1024 - 104 * 2, // 816px
  monogram: {
    nativeWidth: 300,
    nativeHeight: 167,
    width: 208, // 2 × padding (exact 1:2)
    height: (208 * 167) / 300, // 115.7867px
  },
  typography: {
    fontFamily: "Instrument Sans",
    fontWeight: 600 as const,
    sharedFontSize: 208, // 1 × monogram width (exact 1:1)
    lineHeight: 1.04, // 216.32px line box height
    letterSpacing: "-0.035em",
    maxLines: 2,
    opticalClearance: 4,
    // Fallback sizes used ONLY when an exceptional product name cannot fit
    // within 2 lines × 816px at the canonical 208px shared size.
    fallbackSizes: [184, 168, 152, 136, 120, 112] as const,
  },
  maskable: {
    safeCircleRatio: 0.4, // 80% centered diameter circle (r = 409.6px at 1024px)
    scale: 0.72,
    offsetX: 9,
    offsetY: -4,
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
  { slug: "asset-studio", name: "Asset Studio", note: "Multiword product name" },
  { slug: "portfolio", name: "Portfolio", note: "Longer single word" },
  { slug: "design-notes", name: "Design Notes", note: "Balanced multiline composition" },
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
  usedFallbackTier: boolean;
  lines: readonly string[];
  widths: readonly number[];
  heights: readonly number[];
  lineBoxHeight: number;
  line1Top: number;
  line2Top: number;
  bottomAnchorY: number;
}

/**
 * Resolves line breaks on the shared Editorial Signature Grid.
 *
 * Always attempts the canonical 208px shared size first:
 * - Single line when the entire product name fits inside the 816px layout box.
 * - Otherwise the most optically balanced 2-line word-boundary split (avoiding
 *   orphan conjunctions/prepositions on line 1).
 *
 * Fallback sizes apply ONLY when an exceptional name cannot fit on 2 lines
 * at 208px. None of the four reference products use a fallback tier.
 */
export async function resolveAppIconTitleLayout(title: string): Promise<AppIconTextLayout> {
  const { sharedFontSize, fallbackSizes, lineHeight, opticalClearance } = APP_ICON_CONFIG.typography;
  const maxWidth = APP_ICON_CONFIG.contentWidth - opticalClearance;
  const bottomAnchorY = APP_ICON_CONFIG.masterSize - APP_ICON_CONFIG.padding; // 920
  const normalized = title.trim().replace(/\s+/g, " ");
  if (!normalized || normalized.length > 64) {
    throw new Error(`Invalid app icon title: "${title}"`);
  }

  const words = normalized.split(" ");
  const twoLineCandidates: string[][] = [];
  for (let i = 1; i < words.length; i++) {
    twoLineCandidates.push([words.slice(0, i).join(" "), words.slice(i).join(" ")]);
  }
  const allTexts = [...new Set([normalized, ...twoLineCandidates.flat()])];
  const orphanPattern = /(?:^|\s)(?:&|a|an|and|at|by|for|in|of|on|or|the|to|with)$/i;

  const trySizes = [sharedFontSize, ...fallbackSizes];
  for (const size of trySizes) {
    const measured = await measureLines(allTexts, size);
    const lineBoxHeight = size * lineHeight;
    const line2Top = bottomAnchorY - lineBoxHeight;
    const line1Top = line2Top - lineBoxHeight;

    // 1. Prefer a single line at the shared size when it fits inside the layout box.
    const single = measured.get(normalized);
    if (single && single.width <= maxWidth) {
      return {
        size,
        usedFallbackTier: size !== sharedFontSize,
        lines: [normalized],
        widths: [single.width],
        heights: [single.height],
        lineBoxHeight,
        line1Top,
        line2Top,
        bottomAnchorY,
      };
    }

    // 2. Otherwise pick the best balanced 2-line split at this same size.
    let bestTwo: { lines: string[]; widths: number[]; heights: number[]; score: number } | undefined;
    for (const pair of twoLineCandidates) {
      const m0 = measured.get(pair[0]!);
      const m1 = measured.get(pair[1]!);
      if (!m0 || !m1) continue;
      if (m0.width > maxWidth || m1.width > maxWidth) continue;
      const balance = Math.min(m0.width, m1.width) / Math.max(m0.width, m1.width);
      const orphanPenalty = orphanPattern.test(pair[0]!) ? 0.85 : 1;
      const score = balance * orphanPenalty;
      if (!bestTwo || score > bestTwo.score) {
        bestTwo = {
          lines: pair,
          widths: [m0.width, m1.width],
          heights: [m0.height, m1.height],
          score,
        };
      }
    }
    if (bestTwo) {
      return {
        size,
        usedFallbackTier: size !== sharedFontSize,
        lines: bestTwo.lines,
        widths: bestTwo.widths,
        heights: bestTwo.heights,
        lineBoxHeight,
        line1Top,
        line2Top,
        bottomAnchorY,
      };
    }
  }

  throw new Error(`App icon title cannot fit safely within 2 lines: "${title}"`);
}

export interface AppIconRenderOptions {
  title: string;
  theme?: AppIconTheme;
  variant?: AppIconVariant;
}

export interface AppIconLayoutSpec {
  package: string;
  grid: "editorial-signature-1-2-2";
  title: string;
  theme: AppIconTheme;
  variant: AppIconVariant;
  canvas: readonly [number, number];
  layoutBox: {
    inset: number;
    x: number;
    y: number;
    width: number;
    height: number;
  };
  maskableTransform: {
    scale: number;
    offsetX: number;
    offsetY: number;
    safeCircleRadius: number;
  } | null;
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
    usedFallbackTier: boolean;
    lines: readonly string[];
    lineWidths: readonly number[];
    x: number;
    line1Top: number;
    line2Top: number;
    bottomAnchorY: number;
  };
}

function round(value: number, digits = 2): number {
  const factor = 10 ** digits;
  return Math.round(value * factor) / factor;
}

export async function computeAppIconLayout(
  options: AppIconRenderOptions,
): Promise<{ svg: string; spec: AppIconLayoutSpec }> {
  const theme = options.theme ?? "dark";
  const variant = options.variant ?? "standard";
  const colors = getAppIconColors(theme);
  const M = APP_ICON_CONFIG.masterSize;
  const pad = APP_ICON_CONFIG.padding;
  const monoW = APP_ICON_CONFIG.monogram.width;
  const monoH = APP_ICON_CONFIG.monogram.height;
  const logoPaths = loadLogoPaths();
  const logoPathScale = monoW / APP_ICON_CONFIG.monogram.nativeWidth;

  const layout = await resolveAppIconTitleLayout(options.title);

  // Single-line names sit flush on the shared final line (line2Top).
  // Two-line names occupy line1Top and line2Top.
  const textChildren = layout.lines.map((line, i) => {
    const top = layout.lines.length === 1 ? layout.line2Top : i === 0 ? layout.line1Top : layout.line2Top;
    return {
      type: "div",
      props: {
        children: line,
        style: {
          position: "absolute",
          left: pad,
          top,
          display: "flex",
          whiteSpace: "nowrap",
          color: colors.title,
          fontFamily: APP_ICON_CONFIG.typography.fontFamily,
          fontWeight: APP_ICON_CONFIG.typography.fontWeight,
          fontSize: layout.size,
          lineHeight: APP_ICON_CONFIG.typography.lineHeight,
          letterSpacing: APP_ICON_CONFIG.typography.letterSpacing,
        },
      },
    };
  });

  const font = loadDisplayFont();
  const textSvg = await satori(
    {
      type: "div",
      props: {
        style: { display: "flex", width: M, height: M, backgroundColor: "transparent" },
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

  const glyphPaths = textSvg.slice(textSvg.indexOf(">") + 1, textSvg.lastIndexOf("</svg>"));
  const monogramGroup =
    `<g transform="translate(${pad} ${pad}) scale(${logoPathScale.toFixed(6)})">` +
    logoPaths.map((d) => `<path d="${d}" fill="${colors.monogram}"/>`).join("") +
    `</g>`;
  const inner = monogramGroup + glyphPaths;

  const isMaskable = variant === "maskable";
  const { scale, offsetX, offsetY, safeCircleRatio } = APP_ICON_CONFIG.maskable;
  const content = isMaskable
    ? `<g transform="translate(${M / 2 + offsetX} ${M / 2 + offsetY}) scale(${scale}) translate(${-M / 2} ${-M / 2})">${inner}</g>`
    : inner;

  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" width="${M}" height="${M}" viewBox="0 0 ${M} ${M}" fill="none">` +
    `<rect width="${M}" height="${M}" fill="${colors.background}"/>` +
    content +
    `</svg>`;

  const spec: AppIconLayoutSpec = {
    package: pkg.name,
    grid: "editorial-signature-1-2-2",
    title: options.title.trim().replace(/\s+/g, " "),
    theme,
    variant,
    canvas: [M, M],
    layoutBox: {
      inset: pad,
      x: pad,
      y: pad,
      width: APP_ICON_CONFIG.contentWidth,
      height: APP_ICON_CONFIG.contentWidth,
    },
    maskableTransform: isMaskable
      ? { scale, offsetX, offsetY, safeCircleRadius: M * safeCircleRatio }
      : null,
    colors,
    monogram: {
      x: pad,
      y: pad,
      width: monoW,
      height: round(monoH, 4),
      nativeViewBox: [APP_ICON_CONFIG.monogram.nativeWidth, APP_ICON_CONFIG.monogram.nativeHeight],
    },
    text: {
      fontFamily: APP_ICON_CONFIG.typography.fontFamily,
      fontWeight: APP_ICON_CONFIG.typography.fontWeight,
      lineHeight: APP_ICON_CONFIG.typography.lineHeight,
      letterSpacing: APP_ICON_CONFIG.typography.letterSpacing,
      size: layout.size,
      usedFallbackTier: layout.usedFallbackTier,
      lines: layout.lines,
      lineWidths: layout.widths.map((w) => round(w, 2)),
      x: pad,
      line1Top: round(layout.line1Top, 2),
      line2Top: round(layout.line2Top, 2),
      bottomAnchorY: layout.bottomAnchorY,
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
