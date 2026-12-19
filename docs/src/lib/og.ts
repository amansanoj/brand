import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import satori from "satori";
import { Resvg } from "@resvg/resvg-js";
import tokens from "../../../tokens.json";
import pkg from "../../../package.json";

const require = createRequire(import.meta.url);

export const GENERATOR_VERSION = "2.0.0";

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
 * Mathematical foundation for @amansanoj/brand publication covers (v2.0.0):
 * - Content : Graphic width ratio = 5:3 (Fibonacci)
 *   - 1200×630 → 750px : 450px (exact integer pixels)
 *   - 1280×640 → 800px : 480px (exact integer pixels)
 *   - 1200×400 → 750px : 450px (exact integer pixels)
 * - Graphic vertical subdivisions = 1:1:1 (three equal rows; 210px on 630px canvas)
 * - Middle row neutral split = 1:1 (dark background : light neutral)
 * - Bottom row chromatic split = 3:2 (dark primary : secondary gold)
 * - Resulting exact area ratios inside graphic:
 *   - Navy : Light Blue : Gold = 5 : 3 : 2
 *   - Primary : Secondary chromatic = 4 : 1 (80% : 20% Pareto)
 *   - Chromatic : Neutral = 2 : 1
 *   - Dark neutral : Light neutral = 1 : 1
 * - Spacing system = Fibonacci multiples of 8px: [8, 16, 24, 40, 64, 104, 168, 272]
 * - Typography = Instrument Sans Semibold (display) & Geist Medium (identity/subtitle)
 *   on binary-harmonic / Perfect-Fourth-inspired tiers: 32, 36, [96, 80, 72, 64, 56, 48]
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
    // Canonical AS logo aspect ratio is 300:167 (1.7964); 72×40 (1.8000) is 0.2% optical match
    logoWidth: 72, // 9 × 8
    logoHeight: 40, // 5 × 8
    gap: 16, // 2 × 8
    packageName: "@amansanoj/brand",
    packageFontSize: 32, // 4 × 8 (24 × 4/3 exact Perfect Fourth)
    packageFontWeight: 500 as const,
    packageLetterSpacing: "-0.02em",
  },
  typography: {
    subtitleFontSize: 36, // 27 × 4/3 exact Perfect Fourth; 9:8 above package name
    subtitleFontWeight: 500 as const,
    subtitleLetterSpacing: "-0.015em",
    subtitleToTitleGap: 16, // 2 × 8
    titleCandidates: [96, 80, 72, 64, 56, 48] as const, // integer 8px harmonic tiers
    titleFontWeight: 600 as const,
    titleLineHeight: 1.02,
    titleLetterSpacing: "-0.035em",
    maxPreferredLines: 2,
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

/**
 * Uses Satori with the actual loaded Instrument Sans 600 font to measure
 * rendered title height and select the largest candidate size that fits cleanly.
 */
async function measureTitleSize(
  title: string,
  maxWidth: number,
  titleFont: LoadedFont,
): Promise<number> {
  const {
    titleCandidates,
    titleLineHeight,
    titleLetterSpacing,
    titleFontWeight,
    maxPreferredLines,
  } = OG_CONFIG.typography;

  const measureLines = async (fontSize: number): Promise<number> => {
    const svg = await satori(
      {
        type: "div",
        props: {
          style: {
            width: `${maxWidth}px`,
            display: "flex",
            fontFamily: "Instrument Sans",
            fontSize: `${fontSize}px`,
            fontWeight: titleFontWeight,
            lineHeight: titleLineHeight,
            letterSpacing: titleLetterSpacing,
          },
          children: title,
        },
      } as Parameters<typeof satori>[0],
      { width: maxWidth, fonts: [titleFont] },
    );
    const heightMatch = svg.match(/height="([0-9.]+)"/);
    const renderedHeight = heightMatch ? Number(heightMatch[1]) : fontSize * titleLineHeight;
    return Math.max(1, Math.round(renderedHeight / (fontSize * titleLineHeight)));
  };

  for (const size of titleCandidates) {
    const lines = await measureLines(size);
    if (size === titleCandidates[0]) {
      if (lines === 1) return size;
      continue;
    }
    if (lines <= maxPreferredLines) {
      return size;
    }
  }

  return titleCandidates[titleCandidates.length - 1]!;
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
  const titleFont = fonts[0]!;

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
  const titleSize = explicitTitleSize ?? (await measureTitleSize(title, maxContentWidth, titleFont));

  const lockupChildren = [
    ...(section
      ? [
          {
            type: "div",
            props: {
              style: {
                fontFamily: "Geist",
                fontSize: `${OG_CONFIG.typography.subtitleFontSize}px`,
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
        style: {
          fontFamily: "Instrument Sans",
          fontSize: `${titleSize}px`,
          fontWeight: OG_CONFIG.typography.titleFontWeight,
          lineHeight: OG_CONFIG.typography.titleLineHeight,
          letterSpacing: OG_CONFIG.typography.titleLetterSpacing,
          color: fg,
        },
        children: title,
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
    spacingScale: OG_CONFIG.spacingScale,
    typography: {
      display: "Instrument Sans 600",
      ui: "Geist 500",
      packageSize: OG_CONFIG.lockup.packageFontSize,
      subtitleSize: OG_CONFIG.typography.subtitleFontSize,
      titleSize,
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
