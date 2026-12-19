import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import satori from "satori";
import { Resvg } from "@resvg/resvg-js";
import tokens from "../../../tokens.json";
import pkg from "../../../package.json";

const require = createRequire(import.meta.url);

export const GENERATOR_VERSION = "2.1.1";
export const METADATA_SCHEMA_VERSION = "1.0.0";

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

export interface RectSpec {
  x: number;
  y: number;
  width: number;
  height: number;
  area: number;
}

export interface ArtworkRectangle extends RectSpec {
  id: string;
  role: "primary" | "secondary" | "neutral";
  colorKey: "lightPrimary" | "darkPrimary" | "secondary" | "darkBackground" | "darkText";
}

export interface ColorEntry {
  oklch: string;
  hex: string;
  rgb: readonly [number, number, number];
}

export interface PublicationMetadata {
  schemaVersion: string;
  package: string;
  packageVersion: string;
  generatorVersion: string;
  format: PublicationFormat;
  canvas: readonly [number, number];
  aspectRatio: string;
  coordinateSystem: {
    origin: "top-left";
    units: "px";
    xAxis: "right";
    yAxis: "down";
  };
  regions: {
    content: RectSpec;
    graphic: RectSpec;
  };
  safeArea: RectSpec & {
    paddingX: number;
    paddingY: number;
    opticalClearance: number;
  };
  artwork: {
    exactIntegerGeometry: boolean;
    rectangles: ArtworkRectangle[];
    areas: {
      chromatic: number;
      neutral: number;
      primary: number;
      secondary: number;
      navy: number;
      lightBlue: number;
      gold: number;
      neutralDark: number;
      neutralLight: number;
    };
    intendedRatios: {
      contentToGraphic: string;
      graphicRows: string;
      middleNeutral: string;
      bottomChromatic: string;
      chromaticDistribution: string;
      primaryToSecondary: string;
      chromaticToNeutral: string;
    };
    resolvedRatios: {
      contentToGraphic: number;
      primaryShare: number;
      secondaryShare: number;
      navyShare: number;
      lightBlueShare: number;
      chromaticToNeutral: number;
      neutralDarkToLight: number;
    };
  };
  lockup: {
    logo: {
      x: number;
      y: number;
      width: number;
      height: number;
      nativeViewBox: readonly [number, number];
      nativeAspectRatio: string;
      aspectDeltaPct: number;
    };
    packageName: {
      text: string;
      x: number;
      y: number;
      width: number;
      height: number;
      fontSize: number;
      lineHeight: number;
      gapFromLogo: number;
    };
  };
  text: {
    subtitle: {
      text: string;
      x: number;
      y: number;
      width: number;
      height: number;
      fontSize: number;
      lineHeight: number;
      gapToTitle: number;
    } | null;
    title: {
      lines: readonly string[];
      lineCount: number;
      lineWidths: readonly number[];
      availableWidth: number;
      maxLineWidth: number;
      widthUtilizationPct: number;
      size: number;
      fontWeight: number;
      lineHeight: number;
      letterSpacing: string;
      blockHeight: number;
      x: number;
      y: number;
      bottomAnchorY: number;
      secondLineCost: string;
    };
  };
  principles: {
    contentToGraphic: string;
    spacing: string;
    chromaticDistribution: string;
    secondLineCost: string;
    monogram: string;
    geometry: string;
  };
  // Legacy v2.0/v2.1 top-level fields retained for backward compatibility
  ratios: {
    contentToGraphic: string;
    graphicRows: string;
    middleNeutral: string;
    bottomChromatic: string;
    chromaticDistribution: string;
    primaryToSecondary: string;
    chromaticToNeutral: string;
  };
  ratioPrecision: string;
  spacingScale: readonly number[];
  typography: {
    display: string;
    ui: string;
    packageSize: number;
    subtitleSize: number;
    titleSize: number;
    titleLineCount: number;
    titleLineWidths: readonly number[];
    titleCandidates: readonly number[];
    secondLineCost: string;
    logoSize: readonly [number, number];
  };
  colors: Record<"lightPrimary" | "darkPrimary" | "secondary" | "darkBackground" | "darkText", ColorEntry>;
  colorsOklch: Record<"lightPrimary" | "darkPrimary" | "secondary" | "darkBackground" | "darkText", string>;
}

const PNG_MAGIC = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

function gcd(a: number, b: number): number {
  let x = Math.abs(Math.round(a));
  let y = Math.abs(Math.round(b));
  while (y !== 0) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x || 1;
}

function round(value: number, digits = 2): number {
  const factor = 10 ** digits;
  return Math.round(value * factor) / factor;
}

function hexToRgbTuple(hex: string): readonly [number, number, number] {
  const h = hex.replace("#", "");
  return [
    parseInt(h.slice(0, 2), 16),
    parseInt(h.slice(2, 4), 16),
    parseInt(h.slice(4, 6), 16),
  ] as const;
}

/**
 * Inserts deterministic, non-visible PNG tEXt metadata chunks immediately before
 * the first IDAT chunk for maximum compatibility with ExifTool and strict PNG readers.
 * Leaves IDAT and IEND bytes untouched — zero re-encoding.
 */
function embedConstructionMetadata(png: Buffer, entries: Record<string, string>): Buffer {
  if (!png.subarray(0, 8).equals(PNG_MAGIC)) {
    throw new Error("Invalid PNG structure: bad signature");
  }
  let offset = 8;
  let firstIdatOffset = -1;
  while (offset + 12 <= png.length) {
    const len = png.readUInt32BE(offset);
    const type = png.subarray(offset + 4, offset + 8).toString("ascii");
    if (offset === 8 && type !== "IHDR") {
      throw new Error("Invalid PNG structure: IHDR must be first chunk");
    }
    if (type === "IDAT") {
      firstIdatOffset = offset;
      break;
    }
    if (type === "IEND") break;
    offset += 12 + len;
  }
  if (firstIdatOffset === -1) {
    throw new Error("Invalid PNG structure: missing IDAT chunk");
  }
  const chunks = Object.entries(entries).map(([k, v]) => createTextChunk(k, v));
  return Buffer.concat([
    png.subarray(0, firstIdatOffset),
    ...chunks,
    png.subarray(firstIdatOffset),
  ]);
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
  const minCandidate = titleCandidates[titleCandidates.length - 1] ?? 0;
  const candidates = [...new Set([maxSize, ...titleCandidates.filter(size => size <= maxSize)])]
    .filter(size => size >= minCandidate);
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
  const pkgMetric = (
    await measureLines(
      [OG_CONFIG.lockup.packageName],
      fonts[1]!,
      OG_CONFIG.lockup.packageFontSize,
      OG_CONFIG.lockup.packageLineHeight,
      OG_CONFIG.lockup.packageLetterSpacing,
    )
  ).get(OG_CONFIG.lockup.packageName)!;
  let subtitleMetric: { width: number; height: number } | undefined;
  if (section) {
    const { subtitleFontSize, subtitleLineHeight, subtitleLetterSpacing } = OG_CONFIG.typography;
    subtitleMetric = (await measureLines([section], fonts[1]!, subtitleFontSize, subtitleLineHeight, subtitleLetterSpacing)).get(section);
    if (!subtitleMetric || subtitleMetric.width > maxContentWidth - OG_CONFIG.typography.opticalClearance) {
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

  // Derive exact artwork rectangle coordinates and areas from the rendering configuration
  const rowH1 = height / 3;
  const rowHeights = [rowH1, rowH1, rowH1];
  const rowY = [0, rowH1, rowH1 * 2];
  const midLeftW = artworkWidth * OG_CONFIG.middleNeutralSplit;
  const midRightW = artworkWidth - midLeftW;
  const botLeftW = artworkWidth * OG_CONFIG.bottomPrimarySplit;
  const botRightW = artworkWidth - botLeftW;

  const exactIntegerGeometry =
    height % 3 === 0 &&
    artworkWidth % 10 === 0 &&
    (width * OG_CONFIG.editorialRatio) % 1 === 0;

  const makeRect = (
    id: string,
    role: ArtworkRectangle["role"],
    colorKey: ArtworkRectangle["colorKey"],
    x: number,
    y: number,
    w: number,
    h: number,
  ): ArtworkRectangle => ({
    id,
    role,
    colorKey,
    x: round(x, 2),
    y: round(y, 2),
    width: round(w, 2),
    height: round(h, 2),
    area: round(w * h, 2),
  });

  const rectangles: ArtworkRectangle[] = [
    makeRect("navy", "primary", "lightPrimary", editorialWidth, rowY[0]!, artworkWidth, rowHeights[0]!),
    makeRect("neutral-dark", "neutral", "darkBackground", editorialWidth, rowY[1]!, midLeftW, rowHeights[1]!),
    makeRect("neutral-light", "neutral", "darkText", editorialWidth + midLeftW, rowY[1]!, midRightW, rowHeights[1]!),
    makeRect("light-blue", "primary", "darkPrimary", editorialWidth, rowY[2]!, botLeftW, rowHeights[2]!),
    makeRect("gold", "secondary", "secondary", editorialWidth + botLeftW, rowY[2]!, botRightW, rowHeights[2]!),
  ];

  const navyArea = rectangles[0]!.area;
  const neutralDarkArea = rectangles[1]!.area;
  const neutralLightArea = rectangles[2]!.area;
  const lightBlueArea = rectangles[3]!.area;
  const goldArea = rectangles[4]!.area;
  const primaryArea = round(navyArea + lightBlueArea, 2);
  const secondaryArea = goldArea;
  const chromaticArea = round(primaryArea + secondaryArea, 2);
  const neutralArea = round(neutralDarkArea + neutralLightArea, 2);

  const intendedRatios = {
    contentToGraphic: "5:3",
    graphicRows: "1:1:1",
    middleNeutral: "1:1",
    bottomChromatic: "3:2",
    chromaticDistribution: "5:3:2",
    primaryToSecondary: "4:1",
    chromaticToNeutral: "2:1",
  };

  const titleBlockHeight = round(
    titleLayout.lines.length * titleSize * OG_CONFIG.typography.titleLineHeight,
    2,
  );
  const titleBottomY = height - paddingY;
  const titleY = round(titleBottomY - titleBlockHeight, 2);
  const logoH = OG_CONFIG.lockup.logoHeight;
  const logoY = round(paddingY + Math.max(0, (headerHeight - logoH) / 2), 2);
  const pkgY = round(paddingY + Math.max(0, (headerHeight - pkgMetric.height) / 2), 2);
  const lineWidthsRounded = titleLayout.widths.map((w) => round(w, 2));
  const maxLineWidth = Math.max(...lineWidthsRounded);
  const divisor = gcd(width, height);

  const colors: PublicationMetadata["colors"] = {
    lightPrimary: { oklch: tokens.color.light.base.primary, hex: pBase, rgb: hexToRgbTuple(pBase) },
    darkPrimary: { oklch: tokens.color.dark.base.primary, hex: pDark, rgb: hexToRgbTuple(pDark) },
    secondary: { oklch: tokens.color.dark.base.secondary, hex: gold, rgb: hexToRgbTuple(gold) },
    darkBackground: { oklch: tokens.color.dark.base.background, hex: bg, rgb: hexToRgbTuple(bg) },
    darkText: { oklch: tokens.color.dark.base.text, hex: fg, rgb: hexToRgbTuple(fg) },
  };

  const constructionSpec: PublicationMetadata = {
    schemaVersion: METADATA_SCHEMA_VERSION,
    package: pkg.name,
    packageVersion: pkg.version,
    generatorVersion: GENERATOR_VERSION,
    format,
    canvas: [width, height],
    aspectRatio: `${width / divisor}:${height / divisor}`,
    coordinateSystem: {
      origin: "top-left",
      units: "px",
      xAxis: "right",
      yAxis: "down",
    },
    regions: {
      content: { x: 0, y: 0, width: editorialWidth, height, area: editorialWidth * height },
      graphic: { x: editorialWidth, y: 0, width: artworkWidth, height, area: artworkWidth * height },
    },
    safeArea: {
      x: OG_CONFIG.paddingX,
      y: paddingY,
      width: maxContentWidth,
      height: height - 2 * paddingY,
      area: maxContentWidth * (height - 2 * paddingY),
      paddingX: OG_CONFIG.paddingX,
      paddingY,
      opticalClearance: OG_CONFIG.typography.opticalClearance,
    },
    artwork: {
      exactIntegerGeometry,
      rectangles,
      areas: {
        chromatic: chromaticArea,
        neutral: neutralArea,
        primary: primaryArea,
        secondary: secondaryArea,
        navy: navyArea,
        lightBlue: lightBlueArea,
        gold: goldArea,
        neutralDark: neutralDarkArea,
        neutralLight: neutralLightArea,
      },
      intendedRatios,
      resolvedRatios: {
        contentToGraphic: round(editorialWidth / artworkWidth, 4),
        primaryShare: round(primaryArea / chromaticArea, 4),
        secondaryShare: round(secondaryArea / chromaticArea, 4),
        navyShare: round(navyArea / chromaticArea, 4),
        lightBlueShare: round(lightBlueArea / chromaticArea, 4),
        chromaticToNeutral: round(chromaticArea / neutralArea, 4),
        neutralDarkToLight: round(neutralDarkArea / neutralLightArea, 4),
      },
    },
    lockup: {
      logo: {
        x: OG_CONFIG.paddingX,
        y: logoY,
        width: OG_CONFIG.lockup.logoWidth,
        height: round(logoH, 4),
        nativeViewBox: [300, 167],
        nativeAspectRatio: "300:167",
        aspectDeltaPct: 0,
      },
      packageName: {
        text: OG_CONFIG.lockup.packageName,
        x: OG_CONFIG.paddingX + OG_CONFIG.lockup.logoWidth + OG_CONFIG.lockup.gap,
        y: pkgY,
        width: round(pkgMetric.width, 2),
        height: round(pkgMetric.height, 2),
        fontSize: OG_CONFIG.lockup.packageFontSize,
        lineHeight: OG_CONFIG.lockup.packageLineHeight,
        gapFromLogo: OG_CONFIG.lockup.gap,
      },
    },
    text: {
      subtitle:
        section && subtitleMetric
          ? {
              text: section,
              x: OG_CONFIG.paddingX,
              y: round(titleY - OG_CONFIG.typography.subtitleToTitleGap - subtitleMetric.height, 2),
              width: round(subtitleMetric.width, 2),
              height: round(subtitleMetric.height, 2),
              fontSize: OG_CONFIG.typography.subtitleFontSize,
              lineHeight: OG_CONFIG.typography.subtitleLineHeight,
              gapToTitle: OG_CONFIG.typography.subtitleToTitleGap,
            }
          : null,
      title: {
        lines: titleLayout.lines,
        lineCount: titleLayout.lines.length,
        lineWidths: lineWidthsRounded,
        availableWidth: maxContentWidth,
        maxLineWidth,
        widthUtilizationPct: round((maxLineWidth / maxContentWidth) * 100, 2),
        size: titleSize,
        fontWeight: OG_CONFIG.typography.titleFontWeight,
        lineHeight: OG_CONFIG.typography.titleLineHeight,
        letterSpacing: OG_CONFIG.typography.titleLetterSpacing,
        blockHeight: titleBlockHeight,
        x: OG_CONFIG.paddingX,
        y: titleY,
        bottomAnchorY: titleBottomY,
        secondLineCost: "4:3",
      },
    },
    principles: {
      contentToGraphic: "Fibonacci 5:3 rational approximation of phi",
      spacing: "8 * [1, 2, 3, 5, 8, 13, 21, 34]",
      chromaticDistribution: "Pareto 80:20 primary:secondary (5:3:2 navy:lightBlue:gold)",
      secondLineCost: "Perfect fourth (4:3)",
      monogram: "Native 300:167 AS viewBox",
      geometry: exactIntegerGeometry
        ? "Exact integer pixel boundaries"
        : "Rational proportions; row heights rounded during rasterization",
    },
    // Legacy v2.0/v2.1 top-level fields retained for backward compatibility
    ratios: intendedRatios,
    ratioPrecision: exactIntegerGeometry
      ? "exact integer geometry"
      : "ideal geometry; rasterized row boundaries rounded",
    spacingScale: OG_CONFIG.spacingScale,
    typography: {
      display: "Instrument Sans 600",
      ui: "Geist 500",
      packageSize: OG_CONFIG.lockup.packageFontSize,
      subtitleSize: OG_CONFIG.typography.subtitleFontSize,
      titleSize,
      titleLineCount: titleLayout.lines.length,
      titleLineWidths: lineWidthsRounded,
      titleCandidates: OG_CONFIG.typography.titleCandidates,
      secondLineCost: "4:3",
      logoSize: [OG_CONFIG.lockup.logoWidth, round(logoH, 4)],
    },
    colors,
    colorsOklch: {
      lightPrimary: colors.lightPrimary.oklch,
      darkPrimary: colors.darkPrimary.oklch,
      secondary: colors.secondary.oklch,
      darkBackground: colors.darkBackground.oklch,
      darkText: colors.darkText.oklch,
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
