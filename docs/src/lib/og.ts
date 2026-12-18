import fs from "node:fs";
import path from "node:path";
import satori from "satori";
import { Resvg } from "@resvg/resvg-js";
import tokens from "../../../tokens.json";
import pkg from "../../../package.json";

export const OG_WIDTH = 1200;
export const OG_HEIGHT = 630;

export interface OgImageOptions {
  title: string;
  description: string;
  section?: string;
  isDefault?: boolean;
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

function pickTitleSize(title: string, isDefault?: boolean): number {
  if (isDefault) return 66;
  if (title.length <= 18) return 64;
  if (title.length <= 28) return 56;
  if (title.length <= 42) return 48;
  return 42;
}

function clampText(text: string, maxLen: number): string {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= maxLen) return clean;
  return `${clean.slice(0, maxLen).trimEnd()}…`;
}

export async function renderOgPng({
  title,
  description,
  section,
  isDefault = false,
}: OgImageOptions): Promise<Buffer> {
  const fonts = loadFonts();
  const logoPaths = loadLogoPaths();

  const lightBase = tokens.color.hex.light.base;
  const darkBase = tokens.color.hex.dark.base;
  const bg = darkBase.background; // #050505
  const surface = tokens.color.hex.dark.background["950"]; // #0d0d0d
  const border = "#222222";
  const fg = darkBase.text; // #e6e6e6
  const muted = "#9a9a9a";
  const subtle = "#737373";
  const primaryLight = lightBase.primary; // #263450
  const primaryDark = darkBase.primary; // #afbdd9
  const secondary = darkBase.secondary; // #f0a133

  const titleSize = pickTitleSize(title, isDefault);
  const safeDescription = clampText(description, isDefault ? 110 : 128);
  const eyebrow = (section || "Design System").toUpperCase();

  // Satori element tree (flex layout only, zero blur/glow/gradients)
  const tree = {
    type: "div",
    props: {
      style: {
        width: "1200px",
        height: "630px",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        backgroundColor: bg,
        color: fg,
        padding: "56px 68px 48px 68px",
        fontFamily: "Geist",
        position: "relative",
        border: `1px solid ${border}`,
        boxSizing: "border-box",
      },
      children: [
        // Top header bar
        {
          type: "div",
          props: {
            style: {
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              width: "100%",
            },
            children: [
              {
                type: "div",
                props: {
                  style: { display: "flex", alignItems: "center", gap: "14px" },
                  children: [
                    {
                      type: "svg",
                      props: {
                        viewBox: "0 0 300 167",
                        width: 46,
                        height: 26,
                        fill: primaryDark,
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
                          fontSize: "20px",
                          fontWeight: 500,
                          color: fg,
                          letterSpacing: "-0.02em",
                        },
                        children: "@amansanoj/brand",
                      },
                    },
                    {
                      type: "span",
                      props: {
                        style: {
                          fontSize: "16px",
                          fontWeight: 400,
                          color: subtle,
                          marginLeft: "2px",
                        },
                        children: `v${pkg.version}`,
                      },
                    },
                  ],
                },
              },
              {
                type: "div",
                props: {
                  style: {
                    fontSize: "14px",
                    fontWeight: 500,
                    letterSpacing: "0.1em",
                    color: primaryDark,
                  },
                  children: eyebrow,
                },
              },
            ],
          },
        },

        // Center content + restrained brand specimen
        {
          type: "div",
          props: {
            style: {
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: "48px",
              width: "100%",
              marginTop: "8px",
            },
            children: [
              // Left editorial column
              {
                type: "div",
                props: {
                  style: {
                    display: "flex",
                    flexDirection: "column",
                    width: "696px",
                    gap: "20px",
                  },
                  children: [
                    {
                      type: "div",
                      props: {
                        style: {
                          fontFamily: "Instrument Sans",
                          fontWeight: 600,
                          fontSize: `${titleSize}px`,
                          lineHeight: 1.06,
                          letterSpacing: "-0.03em",
                          color: fg,
                        },
                        children: title,
                      },
                    },
                    {
                      type: "div",
                      props: {
                        style: {
                          fontFamily: "Geist",
                          fontWeight: 400,
                          fontSize: "24px",
                          lineHeight: 1.4,
                          color: muted,
                          maxWidth: "600px",
                        },
                        children: safeDescription,
                      },
                    },
                  ],
                },
              },

              // Right architectural specimen (typography + canonical 4-family palette)
              {
                type: "div",
                props: {
                  style: {
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "space-between",
                    width: "312px",
                    height: "280px",
                    backgroundColor: surface,
                    border: `1px solid ${border}`,
                    borderRadius: "14px",
                    padding: "28px",
                    flexShrink: 0,
                    boxSizing: "border-box",
                  },
                  children: [
                    {
                      type: "div",
                      props: {
                        style: { display: "flex", flexDirection: "column", gap: "4px" },
                        children: [
                          {
                            type: "div",
                            props: {
                              style: {
                                fontFamily: "Instrument Sans",
                                fontWeight: 600,
                                fontSize: "78px",
                                lineHeight: 0.95,
                                letterSpacing: "-0.04em",
                                color: fg,
                              },
                              children: "Aa",
                            },
                          },
                          {
                            type: "div",
                            props: {
                              style: {
                                fontSize: "14px",
                                color: subtle,
                                marginTop: "8px",
                              },
                              children: "Instrument Sans · Geist",
                            },
                          },
                        ],
                      },
                    },
                    {
                      type: "div",
                      props: {
                        style: { display: "flex", flexDirection: "column", gap: "10px" },
                        children: [
                          // 4 canonical swatches
                          {
                            type: "div",
                            props: {
                              style: { display: "flex", gap: "8px", width: "100%" },
                              children: [primaryLight, primaryDark, secondary, fg].map((hex) => ({
                                type: "div",
                                props: {
                                  style: {
                                    flex: 1,
                                    height: "40px",
                                    borderRadius: "6px",
                                    backgroundColor: hex,
                                    border: "1px solid rgba(255,255,255,0.08)",
                                  },
                                },
                              })),
                            },
                          },
                          // Restrained primary scale strip
                          {
                            type: "div",
                            props: {
                              style: { display: "flex", width: "100%", height: "12px", borderRadius: "4px", overflow: "hidden" },
                              children: [
                                tokens.color.hex.light.primary["100"],
                                tokens.color.hex.light.primary["300"],
                                tokens.color.hex.light.primary["500"],
                                tokens.color.hex.light.primary["700"],
                                tokens.color.hex.light.primary["900"],
                              ].map((hex) => ({
                                type: "div",
                                props: {
                                  style: {
                                    flex: 1,
                                    height: "12px",
                                    backgroundColor: hex,
                                  },
                                },
                              })),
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
        },

        // Bottom hairline metadata bar
        {
          type: "div",
          props: {
            style: {
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              width: "100%",
              borderTop: `1px solid ${border}`,
              paddingTop: "22px",
              fontSize: "15px",
              color: subtle,
            },
            children: [
              {
                type: "span",
                props: {
                  children: "amansanoj.github.io/brand",
                },
              },
              {
                type: "div",
                props: {
                  style: { display: "flex", alignItems: "center", gap: "20px" },
                  children: [
                    {
                      type: "div",
                      props: {
                        style: { display: "flex", alignItems: "center", gap: "8px" },
                        children: [
                          {
                            type: "div",
                            props: {
                              style: {
                                width: "10px",
                                height: "10px",
                                borderRadius: "2px",
                                backgroundColor: primaryDark,
                              },
                            },
                          },
                          {
                            type: "span",
                            props: { children: "Primary" },
                          },
                        ],
                      },
                    },
                    {
                      type: "div",
                      props: {
                        style: { display: "flex", alignItems: "center", gap: "8px" },
                        children: [
                          {
                            type: "div",
                            props: {
                              style: {
                                width: "10px",
                                height: "10px",
                                borderRadius: "2px",
                                backgroundColor: secondary,
                              },
                            },
                          },
                          {
                            type: "span",
                            props: { children: "Secondary" },
                          },
                        ],
                      },
                    },
                    {
                      type: "span",
                      props: { children: "OKLCH · WCAG 2.2" },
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

  const resvg = new Resvg(svg, {
    fitTo: { mode: "width", value: OG_WIDTH },
  });
  return resvg.render().asPng();
}
