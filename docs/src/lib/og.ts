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

  const bg = tokens.color.hex.dark.base.background;
  const fg = tokens.color.hex.dark.base.text;
  const muted = tokens.color.hex.dark.text["300"];
  const pBase = tokens.color.hex.light.base.primary;
  const pDark = tokens.color.hex.dark.base.primary;
  const gold = tokens.color.hex.dark.base.secondary;

  const titleSize = pickTitleSize(title);

  // One canonical geometric publication cover across every page (1200 x 630)
  // Text-to-artwork split: 64:36 (768px | 432px)
  // Right artwork: 3 equal-height rows (210px each = 630px)
  //   Top:    100% light-theme primary
  //   Middle: 50% dark-theme background | 50% dark-theme text
  //   Bottom: 60% dark-theme primary | 40% secondary
  // Chromatic area ratio (excluding neutrals): (1.0 + 0.6) : 0.4 = 80:20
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
                          fontSize: "32px",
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
                          fontSize: "34px",
                          fontWeight: 500,
                          color: muted,
                          letterSpacing: "-0.015em",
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
                  style: { width: "100%", height: "210px", backgroundColor: pBase },
                },
              },
              {
                type: "div",
                props: {
                  style: { display: "flex", width: "100%", height: "210px" },
                  children: [
                    {
                      type: "div",
                      props: {
                        style: { width: "50%", height: "210px", backgroundColor: bg },
                      },
                    },
                    {
                      type: "div",
                      props: {
                        style: { width: "50%", height: "210px", backgroundColor: fg },
                      },
                    },
                  ],
                },
              },
              {
                type: "div",
                props: {
                  style: { display: "flex", width: "100%", height: "210px" },
                  children: [
                    {
                      type: "div",
                      props: {
                        style: { width: "60%", height: "210px", backgroundColor: pDark },
                      },
                    },
                    {
                      type: "div",
                      props: {
                        style: { width: "40%", height: "210px", backgroundColor: gold },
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
