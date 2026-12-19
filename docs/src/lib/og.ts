import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import satori from "satori";
import { Resvg } from "@resvg/resvg-js";
import tokens from "../../../tokens.json";
import pkg from "../../../package.json";

const require = createRequire(import.meta.url);

export const GENERATOR_VERSION = "2.1.0";

/**
 * Finds a canonical repository asset by walking upward from import.meta.url.
 * Works regardless of process.cwd() and after Vite/Astro moves chunks into dist/.
 */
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
 * Mathematical foundation for @amansanoj/brand publication covers (v2.1.0):
 * - Content : Graphic width ratio = 5:3 (Fibonacci)
 *   - 1200×630 → 750px : 450px (exact integer pixels)
 *   - 1280×640 → 800px : 480px (exact integer pixels)
 *   - 1200×400 → 750px : 450px (exact integer pixels)
 * - Graphic vertical subdivisions = 1:1:1 (three equal rows; 210px on 630px canvas)
 * - Middle row neutral split = 1:1 (dark background : light neutral)
 * - Bottom row chromatic split = 3:2 (dark primary : secondary gold)
 * - Resulting ideal area ratios inside graphic (exact at 1200×630):
 *   - Navy : Light Blue : Gold = 5 : 3 : 2
 *   - Primary : Secondary chromatic = 4 : 1 (80% : 20% Pareto)
 *   - Chromatic : Neutral = 2 : 1
 *   - Dark neutral : Light neutral = 1 : 1
 * - Spacing system = Fibonacci multiples of 8px: [8, 16, 24, 40, 64, 104, 168, 272]
 * - Typography = Instrument Sans Semibold (display) & Geist Medium (identity/subtitle)
 *   using 8px grid-aligned display tiers and a 4:3 line-cost for title fitting.
 */
export const OG_CONFIG = {
  generatorVersion: GENERATOR_VERSION,
  width: 1200,
  height: 630,
  // Exact Fibonacci 5:3 content-to-graphic ratio (5 / (5 + 3) = 0.625)
  editorialRatio: 5 / 8,
  spacingScale: [8, 16, 24, 40, 64, 104, 168, 272] as const,
  paddingX: 64, // 8 × 8 (Fibonacci 8)
  paddingY: 64, // 8 × 8 (Fibonacci 8)
  artworkRows: 3,
  middleNeutralSplit: 0.5, // 1:1
  bottomPrimarySplit: 0.6, // 3:2
  lockup: {
    // Width is 5/4 of the perimeter padding; preserve the native 300:167 geometry.
    logoWidth: 80,
    logoHeight: 80 * 167 / 300,
    gap: 16, // 2 × 8
    packageName: "@amansanoj/brand",
    packageFontSize: 40, // 5 × 8
    packageLineHeight: 1.12,
    packageFontWeight: 500 as const,
    packageLetterSpacing: "-0.02em",
  },
  typography: {
    subtitleFontSize: 36,
    subtitleLineHeight: 1.2,
    subtitleFontWeight: 500 as const,
    subtitleLetterSpacing: "-0.015em",
    subtitleToTitleGap: 16, // 2 × 8
    titleCandidates: [96, 88, 80, 72, 64, 56, 48] as const, // 8px grid-aligned tiers
    titleFontWeight: 600 as const,
    titleLineHeight: 1.02,
    titleLetterSpacing: "-0.035em",
    secondLineCost: 4 / 3, // Perfect fourth: two lines must earn their additional complexity.
    opticalClearance: 4, // Allow glyphs to overhang their measured advance.
    minHeaderGap: 40, // 5 × 8; protects short publication formats.
  },
} as const;

export const OG_WIDTH = OG_CONFIG.width;
export const OG_HEIGHT = OG_CONFIG.height;

const EDITORIAL_WIDTH = Math.round(OG_CONFIG.width * OG_CONFIG.editorialRatio); // 750
const CONTENT_WIDTH = EDITORIAL_WIDTH - OG_CONFIG.paddingX * 2; // 622

export type PublicationFormat =
  | "readme-banner"
  | "github-social"
  | "docs-home-og"
  | "docs-page-og";

export const PUBLICATION_FORMATS: Record<
  PublicationFormat,
  { width: number; height: number; paddingY: number; defaultTitleSize?: number }
> = {
  "readme-banner": { width: 1200, height: 400, paddingY: 48, defaultTitleSize: 80 },
  "github-social": { width: 1280, height: 640, paddingY: 64, defaultTitleSize: 80 },
  "docs-home-og": { width: 1200, height: 630, paddingY: 64, defaultTitleSize: 80 },
  "docs-page-og": { width: 1200, height: 630, paddingY: 64 },
};

export interface OgImageOptions {
  title: string;
  section?: string;
}

export interface CoverRenderOptions {
  width: number;
  height: number;
  title: string;
  section?: string;
  paddingY?: number;
  titleSize?: number;
  format?: PublicationFormat;
}

type LoadedFont = {
  name: string;
  data: Buffer;
  weight: 500 | 600;
  style: "normal";
};

let cachedFonts: LoadedFont[] | null = null;
const cachedLogoDataUris = new Map<string, string>();

// Precomputed CRC32 table for portable deterministic PNG tEXt chunk injection (zero deps)
const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let k = 0; k < 8; k++) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[i] = c >>> 0;
  }
  return table;
})();

function crc32(buf: Buffer): number {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c = CRC_TABLE[(c ^ buf[i]!) & 0xff]! ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function createTextChunk(keyword: string, text: string): Buffer {
  const type = Buffer.from("tEXt", "ascii");
  const data = Buffer.concat([
    Buffer.from(keyword, "latin1"),
    Buffer.from([0x00]),
    Buffer.from(text, "latin1"),
  ]);
  const length = Buffer.alloc(4);
  length.writeUInt32BE(data.length, 0);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(Buffer.concat([type, data])), 0);
  return Buffer.concat([length, type, data, crc]);
}

/**
 * Inserts deterministic, non-visible PNG tEXt metadata chunks immediately before
 * IEND. Contains zero timestamps so repeated builds produce identical SHA-256 hashes.
 */
function embedConstructionMetadata(png: Buffer, entries: Record<string, string>): Buffer {
  const iendOffset = png.length - 12; // 4 length + 4 "IEND" + 0 data + 4 CRC
  if (png.subarray(iendOffset + 4, iendOffset + 8).toString("ascii") !== "IEND") {
    throw new Error("Invalid PNG structure: missing trailing IEND chunk");
  }
  const chunks = Object.entries(entries).map(([k, v]) => createTextChunk(k, v));
  return Buffer.concat([png.subarray(0, iendOffset), ...chunks, png.subarray(iendOffset)]);
}

function loadFonts(): LoadedFont[] {
  if (cachedFonts) return cachedFonts;
  cachedFonts = [
    {
      name: "Instrument Sans",
      data: fs.readFileSync(
        require.resolve(
          "@fontsource/instrument-sans/files/instrument-sans-latin-600-normal.woff",
        ),
      ),
      weight: 600,
      style: "normal",
    },
    {
      name: "Geist",
      data: fs.readFileSync(
        require.resolve(
          "@fontsource/geist-sans/files/geist-sans-latin-500-normal.woff",
        ),
      ),
      weight: 500,
      style: "normal",
    },
  ];
  return cachedFonts;
}

/**
 * Loads the canonical assets/logo.svg and returns a base64 data URI with the
 * requested canonical fill color applied, preserving viewBox, paths, transforms,
 * and fill rules intact.
 */
function loadLogoDataUri(fillColor: string): string {
  const existing = cachedLogoDataUris.get(fillColor);
  if (existing) return existing;
  const raw = fs.readFileSync(LOGO_PATH, "utf8");
  const tinted = raw.replace(/fill="(?!none")[^"]*"/g, `fill="${fillColor}"`);
  const uri = `data:image/svg+xml;base64,${Buffer.from(tinted, "utf8").toString("base64")}`;
  cachedLogoDataUris.set(fillColor, uri);
  return uri;
}

/** Measure unwrapped line boxes using the same renderer, font and tracking as the final image. */
async function measureLines(
  texts: readonly string[],
  font: LoadedFont,
  size: number,
  lineHeight: number,
  letterSpacing: string,
): Promise<Map<string, { width: number; height: number }>> {
  const measurements = new Map<string, { width: number; height: number }>();
  const width = 4096; // Measurement surface only; never part of the publication canvas.
  await satori(
    {
      type: "div",
      props: {
        style: { display: "flex", width, flexDirection: "column", alignItems: "flex-start" },
        children: texts.map((text) => ({
          type: "div",
          props: {
            style: {
              display: "flex", whiteSpace: "nowrap", flexShrink: 0,
              fontFamily: font.name, fontWeight: font.weight, fontSize: size,
              lineHeight, letterSpacing,
            },
            children: text,
          },
        })),
      },
    } as Parameters<typeof satori>[0],
    {
      width,
      fonts: [font],
      onNodeDetected(node) {
        if (node.textContent !== undefined) {
          measurements.set(node.textContent, { width: node.width, height: node.height });
        }
      },
    },
  );
  return measurements;
}

export interface TitleLayout {
  size: number;
  lines: readonly string[];
  widths: readonly number[];
}

/**
 * Compare every feasible one- and two-line word-boundary arrangement.
 * A perfect-fourth line cost favors a comfortable single line; a small
 * imbalance penalty prefers well-proportioned lines of the same size.
 * Keep punctuation and conjunctions attached when an alternative exists.
 * Fail explicitly rather than silently clipping or abbreviating a title.
 */
export async function selectTitleLayout(
  title: string,
  maxWidth: number,
  maxHeight: number,
  maxSize: number = OG_CONFIG.typography.titleCandidates[0],
): Promise<TitleLayout> {
  const { titleCandidates, titleLineHeight, titleLetterSpacing, secondLineCost, opticalClearance } =
    OG_CONFIG.typography;
  const normalized = title.trim().replace(/\s+/g, " ");
  if (!normalized || normalized.length > 256) throw new Error(`Invalid OG title: ${title}`);
  const words = normalized.split(" ");
  const arrangements = [[normalized], ...words.slice(1).map((_, i) => [
    words.slice(0, i + 1).join(" "), words.slice(i + 1).join(" "),
  ])];
  const texts = [...new Set(arrangements.flat())];
  let best: (TitleLayout & { score: number }) | undefined;
  const candidates = [...new Set([maxSize, ...titleCandidates.filter(size => size <= maxSize)])]
    .filter(size => size >= titleCandidates[titleCandidates.length - 1]);
  for (const size of candidates) {
    // No smaller candidate can beat a score equal to its own font size.
    if (best && size < best.score) break;
    const measured = await measureLines(texts, loadFonts()[0]!, size, titleLineHeight, titleLetterSpacing);
    for (const lines of arrangements) {
      const metrics = lines.map(line => measured.get(line));
      if (metrics.some(m => !m || m.width > maxWidth - opticalClearance)) continue;
      const widths = metrics.map(m => m!.width);
      const height = metrics.reduce((sum, m) => sum + m!.height, 0);
      if (height > maxHeight - opticalClearance) continue;
      const balance = Math.min(...widths) / Math.max(...widths);
      const awkward = lines.length === 2 && (
        /(?:^|\s)(?:&|and|or|the|of|for|to|with)$/i.test(lines[0]!) ||
        /^[,.;:!?)]/.test(lines[1]!)
      );
      const score = lines.length === 1 ? size :
        size / secondLineCost * (0.85 + 0.15 * balance) * (awkward ? 0.9 : 1);
      if (!best || score > best.score || (score === best.score && lines.length < best.lines.length)) {
        best = { size, lines, widths, score };
      }
    }
  }
  if (!best) throw new Error(`OG title cannot fit safely: ${title} (${maxWidth}×${maxHeight}px)`);
  return { size: best.size, lines: best.lines, widths: best.widths };
}

export async function renderCoverPng({
  width,
  height,
  title,
  section,
  paddingY = OG_CONFIG.paddingY,
  titleSize: explicitTitleSize,
  format = "docs-page-og",
}: CoverRenderOptions): Promise<Buffer> {
  const fonts = loadFonts();

  const editorialWidth = Math.round(width * OG_CONFIG.editorialRatio);
  const artworkWidth = width - editorialWidth;
  const maxContentWidth = editorialWidth - OG_CONFIG.paddingX * 2;

  const bg = tokens.color.hex.dark.base.background;
  const fg = tokens.color.hex.dark.base.text;
  const muted = tokens.color.hex.dark.text["300"];
  const pBase = tokens.color.hex.light.base.primary;
  const pDark = tokens.color.hex.dark.base.primary;
  const gold = tokens.color.hex.dark.base.secondary;

  const logoSrc = loadLogoDataUri(pDark);
  const headerHeight = Math.max(
    OG_CONFIG.lockup.logoHeight,
    OG_CONFIG.lockup.packageFontSize * OG_CONFIG.lockup.packageLineHeight,
  );
  const subtitleHeight = section
    ? OG_CONFIG.typography.subtitleFontSize * OG_CONFIG.typography.subtitleLineHeight + OG_CONFIG.typography.subtitleToTitleGap
    : 0;
  const titleLayout = await selectTitleLayout(
    title, maxContentWidth,
    height - 2 * paddingY - headerHeight - OG_CONFIG.typography.minHeaderGap - subtitleHeight,
    explicitTitleSize,
  );
  const titleSize = titleLayout.size;
  if (section) {
    const { subtitleFontSize, subtitleLineHeight, subtitleLetterSpacing } = OG_CONFIG.typography;
    const subtitle = (await measureLines([section], fonts[1]!, subtitleFontSize, subtitleLineHeight, subtitleLetterSpacing)).get(section);
    if (!subtitle || subtitle.width > maxContentWidth - OG_CONFIG.typography.opticalClearance) {
      throw new Error(`OG subtitle cannot fit safely: ${section}`);
    }
  }

  const lockupChildren = [
    ...(section
      ? [
          {
            type: "div",
            props: {
              style: {
                fontFamily: "Geist",
                fontSize: `${OG_CONFIG.typography.subtitleFontSize}px`,
                lineHeight: OG_CONFIG.typography.subtitleLineHeight,
                whiteSpace: "nowrap",
                fontWeight: OG_CONFIG.typography.subtitleFontWeight,
                color: muted,
                letterSpacing: OG_CONFIG.typography.subtitleLetterSpacing,
              },
              children: section,
            },
          },
        ]
      : []),
    {
      type: "div",
      props: {
        style: { display: "flex", flexDirection: "column", alignItems: "flex-start" },
        children: titleLayout.lines.map(line => ({
          type: "div",
          props: {
            style: {
              display: "flex",
              whiteSpace: "nowrap",
              fontFamily: "Instrument Sans",
              fontSize: `${titleSize}px`,
              fontWeight: OG_CONFIG.typography.titleFontWeight,
              lineHeight: OG_CONFIG.typography.titleLineHeight,
              letterSpacing: OG_CONFIG.typography.titleLetterSpacing,
              color: fg,
            },
            children: line,
          },
        })),
      },
    },
  ];

  // Exact integer subdivisions when height is divisible by 3 (e.g. 630→210, flex:1 handles 400/640)
  const middleLeftPct = `${OG_CONFIG.middleNeutralSplit * 100}%`;
  const middleRightPct = `${(1 - OG_CONFIG.middleNeutralSplit) * 100}%`;
  const bottomLeftPct = `${OG_CONFIG.bottomPrimarySplit * 100}%`;
  const bottomRightPct = `${(1 - OG_CONFIG.bottomPrimarySplit) * 100}%`;

  const tree = {
    type: "div",
    props: {
      style: {
        width: `${width}px`,
        height: `${height}px`,
        display: "flex",
        backgroundColor: bg,
        fontFamily: "Geist",
      },
      children: [
        // Left editorial column (5/8 = 62.5%)
        {
          type: "div",
          props: {
            style: {
              width: `${editorialWidth}px`,
              height: `${height}px`,
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              padding: `${paddingY}px ${OG_CONFIG.paddingX}px`,
              boxSizing: "border-box",
            },
            children: [
              // Identical upper-left brand lockup: AS @amansanoj/brand
              {
                type: "div",
                props: {
                  style: {
                    display: "flex",
                    alignItems: "center",
                    gap: `${OG_CONFIG.lockup.gap}px`,
                  },
                  children: [
                    {
                      type: "img",
                      props: {
                        src: logoSrc,
                        width: OG_CONFIG.lockup.logoWidth,
                        height: OG_CONFIG.lockup.logoHeight,
                        alt: "AS",
                      },
                    },
                    {
                      type: "span",
                      props: {
                        style: {
                          fontFamily: "Geist",
                          fontSize: `${OG_CONFIG.lockup.packageFontSize}px`,
                          lineHeight: OG_CONFIG.lockup.packageLineHeight,
                          whiteSpace: "nowrap",
                          fontWeight: OG_CONFIG.lockup.packageFontWeight,
                          color: fg,
                          letterSpacing: OG_CONFIG.lockup.packageLetterSpacing,
                        },
                        children: OG_CONFIG.lockup.packageName,
                      },
                    },
                  ],
                },
              },

              // Cohesive typographic lockup: optional supporting label + main title
              {
                type: "div",
                props: {
                  style: {
                    display: "flex",
                    flexDirection: "column",
                    gap: `${OG_CONFIG.typography.subtitleToTitleGap}px`,
                  },
                  children: lockupChildren,
                },
              },
            ],
          },
        },

        // Right geometric artwork (3/8 = 37.5%, 3 equal rows, 5:3:2 chromatic / 4:1 Pareto)
        {
          type: "div",
          props: {
            style: {
              width: `${artworkWidth}px`,
              height: `${height}px`,
              display: "flex",
              flexDirection: "column",
            },
            children: [
              {
                type: "div",
                props: {
                  style: { flex: 1, width: "100%", backgroundColor: pBase },
                },
              },
              {
                type: "div",
                props: {
                  style: { flex: 1, display: "flex", width: "100%" },
                  children: [
                    {
                      type: "div",
                      props: {
                        style: { width: middleLeftPct, height: "100%", backgroundColor: bg },
                      },
                    },
                    {
                      type: "div",
                      props: {
                        style: { width: middleRightPct, height: "100%", backgroundColor: fg },
                      },
                    },
                  ],
                },
              },
              {
                type: "div",
                props: {
                  style: { flex: 1, display: "flex", width: "100%" },
                  children: [
                    {
                      type: "div",
                      props: {
                        style: { width: bottomLeftPct, height: "100%", backgroundColor: pDark },
                      },
                    },
                    {
                      type: "div",
                      props: {
                        style: { width: bottomRightPct, height: "100%", backgroundColor: gold },
                      },
                    },
                  ],
                },
              },
            ],
          },
        },
      ],
    },
  };

  const svg = await satori(tree as Parameters<typeof satori>[0], {
    width,
    height,
    fonts,
  });

  const rawPng = new Resvg(svg, {
    fitTo: { mode: "width", value: width },
  })
    .render()
    .asPng();

  const constructionSpec = {
    package: pkg.name,
    packageVersion: pkg.version,
    generatorVersion: GENERATOR_VERSION,
    format,
    canvas: [width, height],
    ratios: {
      contentToGraphic: "5:3",
      graphicRows: "1:1:1",
      middleNeutral: "1:1",
      bottomChromatic: "3:2",
      chromaticDistribution: "5:3:2",
      primaryToSecondary: "4:1",
      chromaticToNeutral: "2:1",
    },
    ratioPrecision: height % 3 === 0 && artworkWidth % 10 === 0
      ? "exact integer geometry" : "ideal geometry; rasterized row boundaries rounded",
    spacingScale: OG_CONFIG.spacingScale,
    typography: {
      display: "Instrument Sans 600",
      ui: "Geist 500",
      packageSize: OG_CONFIG.lockup.packageFontSize,
      subtitleSize: OG_CONFIG.typography.subtitleFontSize,
      titleSize,
      titleLineCount: titleLayout.lines.length,
      titleLineWidths: titleLayout.widths,
      titleCandidates: OG_CONFIG.typography.titleCandidates,
      secondLineCost: "4:3",
      logoSize: [OG_CONFIG.lockup.logoWidth, OG_CONFIG.lockup.logoHeight],
    },
    colorsOklch: {
      lightPrimary: tokens.color.light.base.primary,
      darkPrimary: tokens.color.dark.base.primary,
      secondary: tokens.color.dark.base.secondary,
      darkBackground: tokens.color.dark.base.background,
      darkText: tokens.color.dark.base.text,
    },
  };

  return embedConstructionMetadata(rawPng, {
    Software: `${pkg.name} og-generator/${GENERATOR_VERSION}`,
    Description: JSON.stringify(constructionSpec),
  });
}

export async function renderOgPng(options: OgImageOptions): Promise<Buffer> {
  const format = options.section ? "docs-page-og" : "docs-home-og";
  const spec = PUBLICATION_FORMATS[format];
  return renderCoverPng({
    width: spec.width,
    height: spec.height,
    title: options.title,
    section: options.section,
    paddingY: spec.paddingY,
    titleSize: spec.defaultTitleSize,
    format,
  });
}

export async function renderRepoBannerPng(): Promise<Buffer> {
  const spec = PUBLICATION_FORMATS["readme-banner"];
  return renderCoverPng({
    width: spec.width,
    height: spec.height,
    title: "Design system",
    paddingY: spec.paddingY,
    titleSize: spec.defaultTitleSize,
    format: "readme-banner",
  });
}

export async function renderGithubSocialPreviewPng(): Promise<Buffer> {
  const spec = PUBLICATION_FORMATS["github-social"];
  return renderCoverPng({
    width: spec.width,
    height: spec.height,
    title: "Design system",
    paddingY: spec.paddingY,
    titleSize: spec.defaultTitleSize,
    format: "github-social",
  });
}

// Keep unused-export warning clean
export { CONTENT_WIDTH };
