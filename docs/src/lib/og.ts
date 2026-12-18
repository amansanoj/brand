import fs from "node:fs";
import path from "node:path";
import satori from "satori";
import { Resvg } from "@resvg/resvg-js";
import tokens from "../../../tokens.json";

export const OG_WIDTH = 1200;
export const OG_HEIGHT = 630;

export interface OgImageOptions {
  title: string;
  section: string;
  sectionKey?: string;
}

const FONT_DIR = path.resolve(process.cwd(), "node_modules");
const LOGO_PATH = path.resolve(process.cwd(), "../assets/logo.svg");

let cachedFonts:
  | { name: string; data: Buffer; weight: 400 | 500 | 600; style: "normal" }[]
  | null = null;
let cachedLogoPaths: string[] | null = null;

function loadFonts() {
  if (cachedFonts) return cachedFonts;
  cachedFonts = [
    {
      name: "Instrument Sans",
      data: fs.readFileSync(
        path.join(
          FONT_DIR,
          "@fontsource/instrument-sans/files/instrument-sans-latin-600-normal.woff",
        ),
      ),
      weight: 600,
      style: "normal",
    },
    {
      name: "Geist",
      data: fs.readFileSync(
        path.join(FONT_DIR, "@fontsource/geist-sans/files/geist-sans-latin-400-normal.woff"),
      ),
      weight: 400,
      style: "normal",
    },
    {
      name: "Geist",
      data: fs.readFileSync(
        path.join(FONT_DIR, "@fontsource/geist-sans/files/geist-sans-latin-500-normal.woff"),
      ),
      weight: 500,
      style: "normal",
    },
  ];
  return cachedFonts;
}

function loadLogoPaths(): string[] {
  if (cachedLogoPaths) return cachedLogoPaths;
  const raw = fs.readFileSync(LOGO_PATH, "utf8");
  const matches = [...raw.matchAll(/d="([^"]+)"/g)];
  cachedLogoPaths = matches.map((m) => m[1]!);
  return cachedLogoPaths;
}

function pickTitleSize(title: string): number {
  if (title.length <= 12) return 86;
  if (title.length <= 20) return 72;
  if (title.length <= 28) return 60;
  return 52;
}

const SECTION_ORDER = [
  "home",
  "getting-started",
  "integrations",
  "foundations",
  "identity",
  "patterns",
  "guidelines",
  "engineering",
  "agents",
  "reference",
];

/**
 * Deterministic 5-block geometric composition using only canonical brand tokens
 * (~80% Primary blue tonal field, ~20% Secondary gold focal block).
 */
function pickGeometricPalette(sectionKey: string): [string, string, string, string, string] {
  const p900 = tokens.color.hex.light.primary["900"]; // #101623
  const pBase = tokens.color.hex.light.base.primary; // #263450
  const p700 = tokens.color.hex.light.primary["700"]; // #314368
  const pDark = tokens.color.hex.dark.base.primary; // #afbdd9
  const gold = tokens.color.hex.dark.base.secondary; // #f0a133

  const compositions: [string, string, string, string, string][] = [
    [pBase, p900, p700, pDark, gold], // home
    [p700, p900, pDark, pBase, gold], // getting-started
    [p900, p700, gold, pBase, pDark], // integrations
    [p700, gold, pBase, p900, pDark], // foundations
    [pDark, pBase, p900, p700, gold], // identity
    [pBase, p700, pDark, gold, p900], // patterns
    [pBase, pDark, p900, gold, p700], // guidelines
    [p900, pBase, gold, p700, pDark], // engineering
    [pBase, p700, p900, gold, pDark], // agents
    [p900, pBase, p700, gold, pDark], // reference
  ];

  const idx = SECTION_ORDER.indexOf(sectionKey);
  return compositions[idx === -1 ? 0 : idx % compositions.length]!;
}

export async function renderOgPng({
  title,
  section,
  sectionKey = "home",
}: OgImageOptions): Promise<Buffer> {
  const fonts = loadFonts();
  const logoPaths = loadLogoPaths();

  const bg = tokens.color.hex.dark.base.background; // #050505
  const fg = tokens.color.hex.dark.base.text; // #e6e6e6
  const muted = tokens.color.hex.dark.text["300"]; // #b3b3b3
  const logoColor = tokens.color.hex.dark.base.primary; // #afbdd9

  const [c0, c1, c2, c3, c4] = pickGeometricPalette(sectionKey);
  const titleSize = pickTitleSize(title);

  // Concept A: Monolith Cover — 1200x630 publication cover with flat geometric right field
  const tree = {
    type: "div",
    props: {
      style: {
        width: `${OG_WIDTH}px`,
        height: `${OG_HEIGHT}px`,
        display: "flex",
        backgroundColor: bg,
        fontFamily: "Geist",
      },
      children: [
        // Left editorial zone (64%)
        {
          type: "div",
          props: {
            style: {
              width: "768px",
              height: `${OG_HEIGHT}px`,
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              padding: "64px 72px",
              boxSizing: "border-box",
            },
            children: [
              {
                type: "svg",
                props: {
                  viewBox: "0 0 300 167",
                  width: 60,
                  height: 33,
                  fill: logoColor,
                  children: logoPaths.map((d) => ({
                    type: "path",
                    props: { d },
                  })),
                },
              },
              {
                type: "div",
                props: {
                  style: {
                    display: "flex",
                    flexDirection: "column",
                    gap: "16px",
                  },
                  children: [
                    {
                      type: "div",
                      props: {
                        style: {
                          fontFamily: "Geist",
                          fontSize: "24px",
                          fontWeight: 400,
                          color: muted,
                          letterSpacing: "-0.01em",
                        },
                        children: section,
                      },
                    },
                    {
                      type: "div",
                      props: {
                        style: {
                          fontFamily: "Instrument Sans",
                          fontSize: `${titleSize}px`,
                          fontWeight: 600,
                          lineHeight: 1.02,
                          letterSpacing: "-0.035em",
                          color: fg,
                        },
                        children: title,
                      },
                    },
                  ],
                },
              },
            ],
          },
        },
        // Right flat architectural field (36%)
        {
          type: "div",
          props: {
            style: {
              width: "432px",
              height: `${OG_HEIGHT}px`,
              display: "flex",
              flexDirection: "column",
            },
            children: [
              {
                type: "div",
                props: {
                  style: { width: "432px", height: "252px", backgroundColor: c0 },
                },
              },
              {
                type: "div",
                props: {
                  style: { display: "flex", width: "432px", height: "189px" },
                  children: [
                    {
                      type: "div",
                      props: {
                        style: { width: "216px", height: "189px", backgroundColor: c1 },
                      },
                    },
                    {
                      type: "div",
                      props: {
                        style: { width: "216px", height: "189px", backgroundColor: c2 },
                      },
                    },
                  ],
                },
              },
              {
                type: "div",
                props: {
                  style: { display: "flex", width: "432px", height: "189px" },
                  children: [
                    {
                      type: "div",
                      props: {
                        style: { width: "270px", height: "189px", backgroundColor: c3 },
                      },
                    },
                    {
                      type: "div",
                      props: {
                        style: { width: "162px", height: "189px", backgroundColor: c4 },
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
    width: OG_WIDTH,
    height: OG_HEIGHT,
    fonts,
  });

  return new Resvg(svg, {
    fitTo: { mode: "width", value: OG_WIDTH },
  })
    .render()
    .asPng();
}
