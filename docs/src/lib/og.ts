import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import satori from "satori";
import { Resvg } from "@resvg/resvg-js";
import tokens from "../../../tokens.json";
import pkg from "../../../package.json";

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
 * Mathematical foundation matching amansanoj/asset-studio (Asset Studio):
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
 * - Editorial stack: top-left AS monogram only; bottom-anchored title,
 *   concise page-specific description, and domain URL (brand.amansanoj.com).
 * - Typography = Instrument Sans Semibold (title) & Geist Medium (description/URL)
 *   using 8px grid-aligned title tiers and a 4:3 line-cost for title fitting.
 */
export const OG_CONFIG = {
  width: 1200,
  height: 630,
  editorialRatio: 5 / 8,
  spacingScale: [8, 16, 24, 40, 64, 104, 168, 272] as const,
  paddingX: 64,
  paddingY: 64,
  artworkRows: 3,
  middleNeutralSplit: 0.5,
  bottomPrimarySplit: 0.6,
  lockup: {
    logoWidth: 80,
    logoHeight: (80 * 167) / 300,
    gap: 16,
    packageName: "@amansanoj/brand",
    packageFontSize: 40,
    packageLineHeight: 1.12,
    packageFontWeight: 500 as const,
    packageLetterSpacing: "-0.02em",
  },
  typography: {
    subtitleFontSize: 36,
    subtitleLineHeight: 1.2,
    subtitleFontWeight: 500 as const,
    subtitleLetterSpacing: "-0.015em",
    subtitleToTitleGap: 16,
    descriptionLineHeight: 1.2,
    descriptionLetterSpacing: "-0.015em",
    titleCandidates: [96, 88, 80, 72, 64, 56, 48] as const,
    titleFontWeight: 600 as const,
    titleLineHeight: 1.02,
    titleLetterSpacing: "-0.035em",
    secondLineCost: 4 / 3,
    opticalClearance: 4,
    minHeaderGap: 40,
  },
} as const;

export const OG_WIDTH = OG_CONFIG.width;
export const OG_HEIGHT = OG_CONFIG.height;
export const SITE_DISPLAY_URL = "brand.amansanoj.com";

const EDITORIAL_WIDTH = Math.round(OG_CONFIG.width * OG_CONFIG.editorialRatio); // 750
export const CONTENT_WIDTH = EDITORIAL_WIDTH - OG_CONFIG.paddingX * 2; // 622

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
  "docs-home-og": { width: 1200, height: 630, paddingY: 64 },
  "docs-page-og": { width: 1200, height: 630, paddingY: 64 },
};

export interface OgImageOptions {
  title: string;
  description?: string;
  url?: string;
  /** @deprecated Legacy section label kept only for backward compatibility with older callers. */
  section?: string;
}

export interface CoverRenderOptions {
  width: number;
  height: number;
  title: string;
  description?: string;
  url?: string;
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

type Style = { font: number; lineHeight: number; letterSpacing: string };
type Line = { text: string; width: number; height: number };

const titleStyle: Style = {
  font: 0,
  lineHeight: OG_CONFIG.typography.titleLineHeight,
  letterSpacing: OG_CONFIG.typography.titleLetterSpacing,
};

const bodyStyle: Style = {
  font: 1,
  lineHeight: OG_CONFIG.typography.descriptionLineHeight,
  letterSpacing: OG_CONFIG.typography.descriptionLetterSpacing,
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

export interface TextBlockMeta {
  lines: readonly string[];
  lineWidths: readonly number[];
  x: number;
  y: number;
  size: number;
  blockHeight: number;
  truncated: boolean;
}

export interface PublicationMetadata {
  package: string;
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
    packageName: null;
  };
  text: {
    description: TextBlockMeta | null;
    url: TextBlockMeta | null;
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
      truncated: boolean;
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
    descriptionSize: number;
    websiteSize: number;
    titleSize: number;
    titleLineCount: number;
    titleLineWidths: readonly number[];
    titleCandidates: readonly number[];
    secondLineCost: string;
    logoSize: readonly [number, number];
  };
  colors: Record<
    "lightPrimary" | "darkPrimary" | "secondary" | "darkBackground" | "darkText",
    ColorEntry
  >;
  colorsOklch: Record<
    "lightPrimary" | "darkPrimary" | "secondary" | "darkBackground" | "darkText",
    string
  >;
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
        require.resolve("@fontsource/geist-sans/files/geist-sans-latin-500-normal.woff"),
      ),
      weight: 500,
      style: "normal",
    },
  ];
  return cachedFonts;
}

function loadLogoDataUri(fillColor: string): string {
  const existing = cachedLogoDataUris.get(fillColor);
  if (existing) return existing;
  const raw = fs.readFileSync(LOGO_PATH, "utf8");
  const tinted = raw.replace(/fill="(?!none")[^"]*"/g, `fill="${fillColor}"`);
  const uri = `data:image/svg+xml;base64,${Buffer.from(tinted, "utf8").toString("base64")}`;
  cachedLogoDataUris.set(fillColor, uri);
  return uri;
}

const segmenter = new Intl.Segmenter("en", { granularity: "grapheme" });

function printable(value: string): string {
  const normalized = value.slice(0, 1024).normalize("NFC").replace(/\s+/g, " ").trim();
  return Array.from(segmenter.segment(normalized), ({ segment }) =>
    /^[ -~¡-¬®-ÿ–—‘’“”…]$/u.test(segment) ? segment : "·",
  ).join("");
}

function splitGraphemes(text: string): string[] {
  return Array.from(segmenter.segment(text), ({ segment }) => segment);
}

function cleanTruncatedEnd(text: string): string {
  return text.trimEnd().replace(/[,;:\-–—]+$/u, "").trimEnd();
}

const danglingWord = /(?:^|\s)(?:&|a|an|and|at|by|for|in|of|on|or|the|to|with)$/i;

/** Measure unwrapped line boxes using the same renderer, font and tracking as the final image. */
async function measureLines(
  texts: readonly string[],
  font: LoadedFont,
  size: number,
  lineHeight: number,
  letterSpacing: string,
): Promise<Map<string, { width: number; height: number }>> {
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
              fontFamily: font.name,
              fontWeight: font.weight,
              fontSize: size,
              lineHeight,
              letterSpacing,
            },
            children: text,
          },
        })),
      },
    } as Parameters<typeof satori>[0],
    {
      width,
      fonts: [font],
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

async function measure(texts: string[], size: number, style: Style) {
  const fonts = loadFonts();
  const metrics = await measureLines(
    [...new Set(texts)],
    fonts[style.font]!,
    size,
    style.lineHeight,
    style.letterSpacing,
  );
  return (text: string): Line => {
    const metric = metrics.get(text);
    if (!metric) throw new Error("Missing text measurement");
    return { text, ...metric };
  };
}

async function wrap(
  value: string,
  width: number,
  size: number,
  style: Style,
  count: number,
): Promise<{ lines: Line[]; truncated: boolean }> {
  const lines: Line[] = [];
  let remaining = value;
  let truncated = false;
  while (remaining && lines.length < count) {
    const last = lines.length === count - 1;
    const graphemes = splitGraphemes(remaining);
    const prefix = graphemes.slice(0, 224).join("").trimEnd();
    const isEnd = prefix.length === remaining.length;
    const full = (await measure([prefix], size, style))(prefix);
    if (isEnd && full.width <= width) {
      lines.push(full);
      remaining = "";
      break;
    }
    const suffix = last ? "…" : "";
    let lo = 0;
    let hi = prefix.length;
    while (lo < hi) {
      const mid = Math.ceil((lo + hi) / 2);
      const rawCandidate = prefix.slice(0, mid);
      const candidate = (last ? cleanTruncatedEnd(rawCandidate) : rawCandidate.trimEnd()) + suffix;
      const line = (await measure([candidate], size, style))(candidate);
      if (line.width <= width) lo = mid;
      else hi = mid - 1;
    }
    let end = lo;
    const split = prefix.lastIndexOf(" ", lo);
    if (!last) {
      if (split >= lo * 0.55) {
        let chosen = split;
        const head = prefix.slice(0, split);
        if (danglingWord.test(head)) {
          const prev = head.trimEnd().lastIndexOf(" ");
          if (prev >= lo * 0.45) chosen = prev;
        }
        end = chosen;
      }
    } else if (split >= lo * 0.5) {
      end = split;
    }
    if (end > 0 && end < prefix.length && /[\ud800-\udbff]/.test(prefix[end - 1]!)) {
      end--;
    }
    if (end === 0 && lo > 0) end = lo;
    if (end === 0) {
      end = splitGraphemes(prefix)[0]?.length ?? 1;
    }
    const piece = prefix.slice(0, end);
    const text = (last ? cleanTruncatedEnd(piece) : piece.trimEnd()) + suffix;
    lines.push((await measure([text], size, style))(text));
    remaining = remaining.slice(end).trimStart();
    if (last && remaining.length > 0) {
      truncated = true;
    } else if (last) {
      truncated = !isEnd || end < prefix.length;
    }
  }
  return { lines, truncated };
}

type DescriptionCandidate = { size: number; maxLines: number };
const OG_DESCRIPTION_CANDIDATES: readonly DescriptionCandidate[] = [
  { size: 32, maxLines: 2 },
  { size: 32, maxLines: 3 },
  { size: 28, maxLines: 2 },
  { size: 28, maxLines: 3 },
  { size: 24, maxLines: 3 },
];
const BANNER_DESCRIPTION_CANDIDATES: readonly DescriptionCandidate[] = [
  { size: 24, maxLines: 1 },
  { size: 24, maxLines: 2 },
  { size: 22, maxLines: 2 },
  { size: 20, maxLines: 2 },
];

async function fitDescription(
  value: string,
  width: number,
  compact: boolean,
  availableHeight: (descriptionHeight: number) => number,
  minTitleHeight: number,
): Promise<{ lines: Line[]; size: number; truncated: boolean }> {
  const candidates = compact ? BANNER_DESCRIPTION_CANDIDATES : OG_DESCRIPTION_CANDIDATES;
  const primary = candidates[0]!;
  if (!value) {
    return { lines: [], size: primary.size, truncated: false };
  }
  const primaryFit = await wrap(value, width, primary.size, bodyStyle, primary.maxLines);
  if (!primaryFit.truncated) {
    return { ...primaryFit, size: primary.size };
  }
  let best = {
    ...primaryFit,
    size: primary.size,
    kept: primaryFit.lines.reduce((n, l) => n + l.text.length, 0),
  };
  for (let i = 1; i < candidates.length; i++) {
    const candidate = candidates[i]!;
    const fit = await wrap(value, width, candidate.size, bodyStyle, candidate.maxLines);
    const height = fit.lines.reduce((h, l) => h + l.height, 0);
    if (availableHeight(height) < minTitleHeight) continue;
    if (!fit.truncated) {
      return { ...fit, size: candidate.size };
    }
    const kept = fit.lines.reduce((n, l) => n + l.text.length, 0);
    if (kept > best.kept) {
      best = { ...fit, size: candidate.size, kept };
    }
  }
  return { lines: best.lines, size: best.size, truncated: best.truncated };
}

export interface TitleLayout {
  size: number;
  lines: readonly string[];
  widths: readonly number[];
  truncated: boolean;
}

/**
 * Compare every feasible one- and two-line word-boundary arrangement using
 * Asset Studio's exact 4:3 second-line cost and optical balance penalty.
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
  const arrangements = [
    [normalized],
    ...words.slice(1).map((_, i) => [words.slice(0, i + 1).join(" "), words.slice(i + 1).join(" ")]),
  ];
  const texts = [...new Set(arrangements.flat())];
  let best: (TitleLayout & { score: number }) | undefined;
  const minCandidate = titleCandidates[titleCandidates.length - 1] ?? 0;
  const candidates = [...new Set([maxSize, ...titleCandidates.filter((size) => size <= maxSize)])]
    .filter((size) => size >= minCandidate);
  for (const size of candidates) {
    if (best && size < best.score) break;
    const measured = await measureLines(
      texts,
      loadFonts()[0]!,
      size,
      titleLineHeight,
      titleLetterSpacing,
    );
    for (const lines of arrangements) {
      const metrics = lines.map((line) => measured.get(line));
      if (metrics.some((m) => !m || m.width > maxWidth - opticalClearance)) continue;
      const widths = metrics.map((m) => m!.width);
      const height = metrics.reduce((sum, m) => sum + m!.height, 0);
      if (height > maxHeight - opticalClearance) continue;
      const balance = Math.min(...widths) / Math.max(...widths);
      const awkward =
        lines.length === 2 &&
        (/(?:^|\s)(?:&|and|or|the|of|for|to|with)$/i.test(lines[0]!) ||
          /^[,.;:!?)]/.test(lines[1]!));
      const score =
        lines.length === 1
          ? size
          : (size / secondLineCost) * (0.85 + 0.15 * balance) * (awkward ? 0.9 : 1);
      if (!best || score > best.score || (score === best.score && lines.length < best.lines.length)) {
        best = { size, lines, widths, score, truncated: false };
      }
    }
  }
  if (!best) throw new Error(`OG title cannot fit safely: ${title} (${maxWidth}×${maxHeight}px)`);
  return { size: best.size, lines: best.lines, widths: best.widths, truncated: false };
}

function computeArtwork(width: number, height: number) {
  const editorialWidth = Math.round(width * OG_CONFIG.editorialRatio);
  const artworkWidth = width - editorialWidth;
  const first = Math.round(height / OG_CONFIG.artworkRows);
  const second = Math.round((height * 2) / OG_CONFIG.artworkRows);
  const rowHeights = [first, second - first, height - second];
  const rowY = [0, first, second];
  const midLeftW = Math.round(artworkWidth * OG_CONFIG.middleNeutralSplit);
  const midRightW = artworkWidth - midLeftW;
  const botLeftW = Math.round(artworkWidth * OG_CONFIG.bottomPrimarySplit);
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

  return {
    exactIntegerGeometry,
    rectangles,
    editorialWidth,
    artworkWidth,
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
    intendedRatios: {
      contentToGraphic: "5:3",
      graphicRows: "1:1:1",
      middleNeutral: "1:1",
      bottomChromatic: "3:2",
      chromaticDistribution: "5:3:2",
      primaryToSecondary: "4:1",
      chromaticToNeutral: "2:1",
    },
    resolvedRatios: {
      contentToGraphic: round(editorialWidth / artworkWidth, 4),
      primaryShare: round(primaryArea / chromaticArea, 4),
      secondaryShare: round(secondaryArea / chromaticArea, 4),
      navyShare: round(navyArea / chromaticArea, 4),
      lightBlueShare: round(lightBlueArea / chromaticArea, 4),
      chromaticToNeutral: round(chromaticArea / neutralArea, 4),
      neutralDarkToLight: round(neutralDarkArea / neutralLightArea, 4),
    },
  };
}

export async function renderCoverPng({
  width,
  height,
  title,
  description,
  url,
  section,
  paddingY = OG_CONFIG.paddingY,
  titleSize: explicitTitleSize,
  format = "docs-page-og",
}: CoverRenderOptions): Promise<Buffer> {
  const fonts = loadFonts();
  const compact = height <= 420;
  const editorialWidth = Math.round(width * OG_CONFIG.editorialRatio);
  const maxContentWidth = editorialWidth - OG_CONFIG.paddingX * 2;
  const limit = maxContentWidth - OG_CONFIG.typography.opticalClearance;

  const bg = tokens.color.hex.dark.base.background;
  const fg = tokens.color.hex.dark.base.text;
  const muted = tokens.color.hex.dark.text["300"];
  const pBase = tokens.color.hex.light.base.primary;
  const pDark = tokens.color.hex.dark.base.primary;
  const gold = tokens.color.hex.dark.base.secondary;

  const logoSrc = loadLogoDataUri(pDark);
  const headerHeight = OG_CONFIG.lockup.logoHeight;
  const logoY = paddingY;
  const gap = compact ? 8 : 16;
  const websiteSize = compact ? 20 : 24;

  // Use description when supplied; otherwise fall back cleanly to legacy section text.
  const rawDescription = description ?? section ?? "";
  const displayUrl = url
    ? printable(url)
        .replace(/^https?:\/\//i, "")
        .replace(/^([^/]+)\/$/, "$1")
    : "";

  const stackHeight = (lines: Line[]) => lines.reduce((h, l) => h + l.height, 0);

  const websiteResult = displayUrl
    ? await wrap(displayUrl, limit, websiteSize, bodyStyle, 1)
    : { lines: [] as Line[], truncated: false };
  const website = websiteResult.lines;
  const websiteY = height - paddingY - stackHeight(website);

  const titleTopMin =
    paddingY + headerHeight + OG_CONFIG.typography.minHeaderGap + OG_CONFIG.typography.opticalClearance;
  const minTitleHeight = Math.ceil(
    OG_CONFIG.typography.titleCandidates[OG_CONFIG.typography.titleCandidates.length - 1]! *
      OG_CONFIG.typography.titleLineHeight,
  );

  const descriptionFit = await fitDescription(
    printable(rawDescription),
    limit,
    compact,
    (descHeight) =>
      websiteY - (website.length ? gap : 0) - descHeight - (descHeight ? gap : 0) - titleTopMin,
    minTitleHeight,
  );
  const descriptionLines = descriptionFit.lines;
  const descriptionSize = descriptionFit.size;
  const descriptionY = websiteY - (website.length ? gap : 0) - stackHeight(descriptionLines);
  const titleBottomY = descriptionY - (descriptionLines.length ? gap : 0);

  const titleLayout = await selectTitleLayout(
    printable(title),
    maxContentWidth,
    titleBottomY - titleTopMin,
    explicitTitleSize ?? (compact ? 80 : 96),
  );
  const titleSize = titleLayout.size;
  const titleMeasured = await measure(titleLayout.lines as string[], titleSize, titleStyle);
  const titleLines: Line[] = titleLayout.lines.map(titleMeasured);
  const titleBlockHeight = stackHeight(titleLines);
  const titleY = titleBottomY - titleBlockHeight;
  const lineWidthsRounded = titleLines.map((l) => round(l.width, 2));
  const maxLineWidth = Math.max(...lineWidthsRounded);

  function typeset(lines: Line[], top: number, fontSize: number, style: Style, color: string) {
    const font = fonts[style.font]!;
    return lines.map((line) => {
      const y = top;
      top += line.height;
      return {
        type: "div",
        props: {
          children: line.text,
          style: {
            position: "absolute",
            left: OG_CONFIG.paddingX,
            top: y,
            display: "flex",
            whiteSpace: "nowrap",
            color,
            fontFamily: font.name,
            fontWeight: font.weight,
            fontSize,
            lineHeight: style.lineHeight,
            letterSpacing: style.letterSpacing,
          },
        },
      };
    });
  }

  const tree = {
    type: "div",
    props: {
      style: {
        display: "flex",
        width,
        height,
        backgroundColor: bg,
      },
      children: [
        {
          type: "img",
          props: {
            src: logoSrc,
            width: OG_CONFIG.lockup.logoWidth,
            height: OG_CONFIG.lockup.logoHeight,
            alt: "AS",
            style: { position: "absolute", left: OG_CONFIG.paddingX, top: logoY },
          },
        },
        ...typeset(titleLines, titleY, titleSize, titleStyle, fg),
        ...typeset(descriptionLines, descriptionY, descriptionSize, bodyStyle, fg),
        ...typeset(website, websiteY, websiteSize, bodyStyle, muted),
      ],
    },
  };

  const svg = await satori(tree as Parameters<typeof satori>[0], {
    width,
    height,
    fonts,
  });

  const { editorialWidth: _e, artworkWidth: _a, ...graphic } = computeArtwork(width, height);
  const colors: PublicationMetadata["colors"] = {
    lightPrimary: { oklch: tokens.color.light.base.primary, hex: pBase, rgb: hexToRgbTuple(pBase) },
    darkPrimary: { oklch: tokens.color.dark.base.primary, hex: pDark, rgb: hexToRgbTuple(pDark) },
    secondary: { oklch: tokens.color.dark.base.secondary, hex: gold, rgb: hexToRgbTuple(gold) },
    darkBackground: { oklch: tokens.color.dark.base.background, hex: bg, rgb: hexToRgbTuple(bg) },
    darkText: { oklch: tokens.color.dark.base.text, hex: fg, rgb: hexToRgbTuple(fg) },
  };

  // Draw the same exact integer rectangles reported in the PNG metadata,
  // avoiding anti-aliased seams at fractional or non-divisible row heights.
  const blocks = graphic.rectangles
    .map(
      (r) =>
        `<rect x="${r.x}" y="${r.y}" width="${r.width}" height="${r.height}" fill="${colors[r.colorKey].hex}"/>`,
    )
    .join("");
  const innerSvg = svg.slice(svg.indexOf(">") + 1, svg.lastIndexOf("</svg>"));
  const composite = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${width}" height="${height}">${innerSvg}${blocks}</svg>`;

  const rawPng = new Resvg(composite, {
    fitTo: { mode: "width", value: width },
  })
    .render()
    .asPng();

  const divisor = gcd(width, height);
  const artworkWidth = width - editorialWidth;

  function support(lines: Line[], y: number, size: number, truncated: boolean): TextBlockMeta | null {
    return lines.length
      ? {
          lines: lines.map((l) => l.text),
          lineWidths: lines.map((l) => round(l.width, 2)),
          x: OG_CONFIG.paddingX,
          y: round(y, 2),
          size,
          blockHeight: round(stackHeight(lines), 2),
          truncated,
        }
      : null;
  }

  const constructionSpec: PublicationMetadata = {
    package: pkg.name,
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
    artwork: graphic,
    lockup: {
      logo: {
        x: OG_CONFIG.paddingX,
        y: logoY,
        width: OG_CONFIG.lockup.logoWidth,
        height: round(OG_CONFIG.lockup.logoHeight, 4),
        nativeViewBox: [300, 167],
        nativeAspectRatio: "300:167",
        aspectDeltaPct: 0,
      },
      packageName: null,
    },
    text: {
      description: support(descriptionLines, descriptionY, descriptionSize, descriptionFit.truncated),
      url: support(website, websiteY, websiteSize, websiteResult.truncated),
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
        blockHeight: round(titleBlockHeight, 2),
        x: OG_CONFIG.paddingX,
        y: round(titleY, 2),
        bottomAnchorY: round(titleBottomY, 2),
        secondLineCost: "4:3",
        truncated: titleLayout.truncated,
      },
    },
    principles: {
      contentToGraphic: "Fibonacci 5:3 rational approximation of phi",
      spacing: "8 * [1, 2, 3, 5, 8, 13, 21, 34]",
      chromaticDistribution: "Pareto 80:20 primary:secondary (5:3:2 navy:lightBlue:gold)",
      secondLineCost: "Perfect fourth (4:3)",
      monogram: "Native 300:167 AS viewBox",
      geometry: graphic.exactIntegerGeometry
        ? "Exact integer pixel boundaries"
        : "Rational proportions; row heights rounded during rasterization",
    },
    ratios: graphic.intendedRatios,
    ratioPrecision: graphic.exactIntegerGeometry
      ? "exact integer geometry"
      : "ideal geometry; rasterized row boundaries rounded",
    spacingScale: OG_CONFIG.spacingScale,
    typography: {
      display: "Instrument Sans 600",
      ui: "Geist 500",
      descriptionSize,
      websiteSize,
      titleSize,
      titleLineCount: titleLayout.lines.length,
      titleLineWidths: lineWidthsRounded,
      titleCandidates: OG_CONFIG.typography.titleCandidates,
      secondLineCost: "4:3",
      logoSize: [OG_CONFIG.lockup.logoWidth, round(OG_CONFIG.lockup.logoHeight, 4)],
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

  // tEXt is Latin-1; JSON Unicode escapes preserve every code unit unambiguously.
  return embedConstructionMetadata(rawPng, {
    Software: pkg.name,
    Description: JSON.stringify(constructionSpec).replace(
      /[^ -~]/g,
      (c) => "\\u" + c.charCodeAt(0).toString(16).padStart(4, "0"),
    ),
  });
}

export async function renderOgPng(options: OgImageOptions): Promise<Buffer> {
  const hasCopy = Boolean(options.description || options.section);
  const format = hasCopy ? "docs-page-og" : "docs-home-og";
  const spec = PUBLICATION_FORMATS[format];
  return renderCoverPng({
    width: spec.width,
    height: spec.height,
    title: options.title,
    description: options.description,
    url: options.url ?? SITE_DISPLAY_URL,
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
    url: SITE_DISPLAY_URL,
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
    url: SITE_DISPLAY_URL,
    paddingY: spec.paddingY,
    titleSize: spec.defaultTitleSize,
    format: "github-social",
  });
}
