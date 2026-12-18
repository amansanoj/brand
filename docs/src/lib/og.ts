import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import satori from "satori";
import { Resvg } from "@resvg/resvg-js";
import tokens from "../../../tokens.json";

const require = createRequire(import.meta.url);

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
 * Single authoritative configuration for the approved OG image cover system.
 * Artwork dimensions and ratios are derived from canvas dimensions and proportions.
 */
export const OG_CONFIG = {
  width: 1200,
  height: 630,
  editorialRatio: 0.64,
  paddingX: 72,
  paddingY: 64,
  artworkRows: 3,
  middleNeutralSplit: 0.5,
  bottomPrimarySplit: 0.6,
  lockup: {
    logoWidth: 68,
    logoHeight: 38,
    gap: 16,
    packageName: "@amansanoj/brand",
    packageFontSize: 32,
    packageFontWeight: 500 as const,
    packageLetterSpacing: "-0.02em",
  },
  typography: {
    subtitleFontSize: 34,
    subtitleFontWeight: 500 as const,
    subtitleLetterSpacing: "-0.015em",
    subtitleToTitleGap: 10,
    titleCandidates: [88, 72, 64, 56, 52] as const,
    titleFontWeight: 600 as const,
    titleLineHeight: 1.02,
    titleLetterSpacing: "-0.035em",
    maxPreferredLines: 2,
  },
} as const;

export const OG_WIDTH = OG_CONFIG.width;
export const OG_HEIGHT = OG_CONFIG.height;

// Derived layout geometry (64:36 split, 3 equal rows, 50:50 middle, 60:40 bottom)
const EDITORIAL_WIDTH = Math.round(OG_CONFIG.width * OG_CONFIG.editorialRatio); // 768
const CONTENT_WIDTH = EDITORIAL_WIDTH - OG_CONFIG.paddingX * 2; // 624
const MIDDLE_LEFT_PCT = `${OG_CONFIG.middleNeutralSplit * 100}%`;
const MIDDLE_RIGHT_PCT = `${(1 - OG_CONFIG.middleNeutralSplit) * 100}%`;
const BOTTOM_LEFT_PCT = `${OG_CONFIG.bottomPrimarySplit * 100}%`;
const BOTTOM_RIGHT_PCT = `${(1 - OG_CONFIG.bottomPrimarySplit) * 100}%`;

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
}

type LoadedFont = {
  name: string;
  data: Buffer;
  weight: 500 | 600;
  style: "normal";
};

let cachedFonts: LoadedFont[] | null = null;
const cachedLogoDataUris = new Map<string, string>();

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
  const tinted = raw.replace(
    /fill="(?!none")[^"]*"/g,
    `fill="${fillColor}"`,
  );
  const uri = `data:image/svg+xml;base64,${Buffer.from(tinted, "utf8").toString("base64")}`;
  cachedLogoDataUris.set(fillColor, uri);
  return uri;
}

/**
 * Uses Satori with the actual loaded Instrument Sans 600 font to measure
 * rendered title height and select the largest candidate size in [52, 88]
 * that fits without awkward multi-line wrapping.
 */
async function measureTitleSize(
  title: string,
  titleFont: LoadedFont,
): Promise<number> {
  const { titleCandidates, titleLineHeight, titleLetterSpacing, titleFontWeight, maxPreferredLines } =
    OG_CONFIG.typography;

  const measureLines = async (fontSize: number): Promise<number> => {
    const svg = await satori(
      {
        type: "div",
        props: {
          style: {
            width: `${CONTENT_WIDTH}px`,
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
      { width: CONTENT_WIDTH, fonts: [titleFont] },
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
}: CoverRenderOptions): Promise<Buffer> {
  const fonts = loadFonts();
  const titleFont = fonts[0]!;

  const editorialWidth = Math.round(width * OG_CONFIG.editorialRatio);
  const artworkWidth = width - editorialWidth;

  const bg = tokens.color.hex.dark.base.background;
  const fg = tokens.color.hex.dark.base.text;
  const muted = tokens.color.hex.dark.text["300"];
  const pBase = tokens.color.hex.light.base.primary;
  const pDark = tokens.color.hex.dark.base.primary;
  const gold = tokens.color.hex.dark.base.secondary;

  const logoSrc = loadLogoDataUri(pDark);
  const titleSize = explicitTitleSize ?? (await measureTitleSize(title, titleFont));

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

  // Chromatic area ratio (excluding neutrals): (1.0 + 0.6) : 0.4 = 80:20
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
        // Left editorial column (64%)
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

        // Right geometric artwork (36%, 3 equal-height rows)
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
                        style: { width: MIDDLE_LEFT_PCT, height: "100%", backgroundColor: bg },
                      },
                    },
                    {
                      type: "div",
                      props: {
                        style: { width: MIDDLE_RIGHT_PCT, height: "100%", backgroundColor: fg },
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
                        style: { width: BOTTOM_LEFT_PCT, height: "100%", backgroundColor: pDark },
                      },
                    },
                    {
                      type: "div",
                      props: {
                        style: { width: BOTTOM_RIGHT_PCT, height: "100%", backgroundColor: gold },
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

  return new Resvg(svg, {
    fitTo: { mode: "width", value: width },
  })
    .render()
    .asPng();
}

export type PublicationFormat =
  | "readme-banner"
  | "github-social"
  | "docs-home-og"
  | "docs-page-og";

export const PUBLICATION_FORMATS: Record<
  PublicationFormat,
  { width: number; height: number; paddingY: number; defaultTitleSize?: number }
> = {
  "readme-banner": { width: 1200, height: 400, paddingY: 52, defaultTitleSize: 80 },
  "github-social": { width: 1280, height: 640, paddingY: 64, defaultTitleSize: 88 },
  "docs-home-og": { width: 1200, height: 630, paddingY: 64, defaultTitleSize: 88 },
  "docs-page-og": { width: 1200, height: 630, paddingY: 64 },
};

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
  });
}
