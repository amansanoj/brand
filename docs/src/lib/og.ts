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
  if (title.length <= 12) return 88;
  if (title.length <= 20) return 72;
  if (title.length <= 28) return 60;
  return 52;
}

export async function renderOgPng({
  title,
  section,
}: OgImageOptions): Promise<Buffer> {
  const fonts = loadFonts();
  const logoPaths = loadLogoPaths();

  const bg = tokens.color.hex.dark.base.background; // #050505
  const fg = tokens.color.hex.dark.base.text; // #e6e6e6
  const muted = tokens.color.hex.dark.text["300"]; // #b3b3b3
  const p900 = tokens.color.hex.light.primary["900"]; // #101623
  const pBase = tokens.color.hex.light.base.primary; // #263450
  const p700 = tokens.color.hex.light.primary["700"]; // #314368
  const pDark = tokens.color.hex.dark.base.primary; // #afbdd9
  const gold = tokens.color.hex.dark.base.secondary; // #f0a133

  const titleSize = pickTitleSize(title);

  // One canonical geometric publication cover across every page (1200 x 630)
  // Left editorial column: 768px | Right geometric field: 432px
  // Right vertical rhythm: 270px / 180px / 180px (= 630px)
  // Right horizontal splits: 432 | 216 + 216 | 270 + 162 (= 432px)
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
        // Left editorial column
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
              // Identical upper-left brand lockup: AS @amansanoj/brand
              {
                type: "div",
                props: {
                  style: {
                    display: "flex",
                    alignItems: "center",
                    gap: "16px",
                  },
                  children: [
                    {
                      type: "svg",
                      props: {
                        viewBox: "0 0 300 167",
                        width: 68,
                        height: 38,
                        fill: pDark,
                        children: logoPaths.map((d) => ({
                          type: "path",
                          props: { d },
                        })),
                      },
                    },
                    {
                      type: "span",
                      props: {
                        style: {
                          fontFamily: "Geist",
                          fontSize: "24px",
                          fontWeight: 500,
                          color: fg,
                          letterSpacing: "-0.02em",
                        },
                        children: "@amansanoj/brand",
                      },
                    },
                  ],
                },
              },

              // Cohesive typographic lockup: supporting label + main title
              {
                type: "div",
                props: {
                  style: {
                    display: "flex",
                    flexDirection: "column",
                    gap: "10px",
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

        // Identical right geometric composition across all pages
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
                  style: { width: "432px", height: "270px", backgroundColor: pBase },
                },
              },
              {
                type: "div",
                props: {
                  style: { display: "flex", width: "432px", height: "180px" },
                  children: [
                    {
                      type: "div",
                      props: {
                        style: { width: "216px", height: "180px", backgroundColor: p900 },
                      },
                    },
                    {
                      type: "div",
                      props: {
                        style: { width: "216px", height: "180px", backgroundColor: p700 },
                      },
                    },
                  ],
                },
              },
              {
                type: "div",
                props: {
                  style: { display: "flex", width: "432px", height: "180px" },
                  children: [
                    {
                      type: "div",
                      props: {
                        style: { width: "270px", height: "180px", backgroundColor: pDark },
                      },
                    },
                    {
                      type: "div",
                      props: {
                        style: { width: "162px", height: "180px", backgroundColor: gold },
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
