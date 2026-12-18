import tokens from "../../../tokens.json";

export type Theme = "light" | "dark";
export type ColorFormat = "hex" | "rgb" | "oklch" | "css";
export type ColorFamily = "primary" | "secondary" | "accent" | "text" | "background";

export const COLOR_FAMILIES: readonly ColorFamily[] = [
  "primary",
  "secondary",
  "accent",
  "text",
  "background",
] as const;

export const COLOR_STEPS = [
  "base",
  "50",
  "100",
  "200",
  "300",
  "400",
  "500",
  "600",
  "700",
  "800",
  "900",
  "950",
] as const;

export type ColorStep = (typeof COLOR_STEPS)[number];

export function getColorValue(
  format: ColorFormat,
  theme: Theme,
  family: ColorFamily,
  step: ColorStep,
): string {
  if (format === "css") {
    return step === "base" ? `var(--${family})` : `var(--${family}-${step})`;
  }
  const root = format === "oklch" ? tokens.color[theme] : tokens.color[format][theme];
  if (step === "base") {
    return root.base[family];
  }
  return root[family][step];
}

export function hexLuminance(hex: string): number {
  const lin = (v: number) =>
    v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  const rgb = [1, 3, 5].map((i) => lin(parseInt(hex.slice(i, i + 2), 16) / 255));
  return rgb[0]! * 0.2126 + rgb[1]! * 0.7152 + rgb[2]! * 0.0722;
}

export function contrastRatio(hexA: string, hexB: string): number {
  const a = hexLuminance(hexA);
  const b = hexLuminance(hexB);
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

export interface ContrastClassification {
  label: "AAA" | "AA" | "AA Large" | "Fail";
  tone: "aaa" | "aa" | "fail";
  passesNormalAA: boolean;
  passesNormalAAA: boolean;
  passesLargeAA: boolean;
  passesLargeAAA: boolean;
}

export function classifyContrast(ratio: number): ContrastClassification {
  const passesNormalAAA = ratio >= 7.0;
  const passesNormalAA = ratio >= 4.5;
  const passesLargeAAA = ratio >= 4.5;
  const passesLargeAA = ratio >= 3.0;

  if (passesNormalAAA) {
    return {
      label: "AAA",
      tone: "aaa",
      passesNormalAA,
      passesNormalAAA,
      passesLargeAA,
      passesLargeAAA,
    };
  }
  if (passesNormalAA) {
    return {
      label: "AA",
      tone: "aa",
      passesNormalAA,
      passesNormalAAA,
      passesLargeAA,
      passesLargeAAA,
    };
  }
  if (passesLargeAA) {
    return {
      label: "AA Large",
      tone: "aa",
      passesNormalAA,
      passesNormalAAA,
      passesLargeAA,
      passesLargeAAA,
    };
  }
  return {
    label: "Fail",
    tone: "fail",
    passesNormalAA,
    passesNormalAAA,
    passesLargeAA,
    passesLargeAAA,
  };
}

export interface DocumentedPairing {
  theme: string;
  label: string;
  fgName: string;
  fgHex: string;
  bgName: string;
  bgHex: string;
  ratio: number;
  classification: ContrastClassification;
}

export function getDocumentedPairings(): DocumentedPairing[] {
  const l = tokens.color.hex.light;
  const d = tokens.color.hex.dark;
  const raw: Array<[string, string, string, string, string, string]> = [
    ["Light", "Body text on canvas", "--text", l.base.text, "--background", l.base.background],
    ["Light", "Primary on canvas", "--primary", l.base.primary, "--background", l.base.background],
    ["Light", "Accent on canvas", "--accent", l.base.accent, "--background", l.base.background],
    ["Light", "Primary button label", "--primary-foreground", l.base.background, "--primary", l.base.primary],
    ["Light", "Secondary gold button label", "--secondary-foreground", l.base.text, "--secondary", l.base.secondary],
    ["Light", "Gold-tinted text on canvas", "--secondary-800", l.secondary["800"], "--background", l.base.background],
    ["Light", "Gold-tinted text on tint", "--secondary-800", l.secondary["800"], "--secondary-50", l.secondary["50"]],
    ["Light", "Muted text on canvas", "--text-700", l.text["700"], "--background", l.base.background],
    ["Light", "Muted text on muted surface", "--text-700", l.text["700"], "--background-100", l.background["100"]],
    ["Light (Avoid)", "Raw gold text on canvas", "--secondary", l.base.secondary, "--background", l.base.background],
    ["Light (Avoid)", "White text on raw gold", "--background", l.base.background, "--secondary", l.base.secondary],
    ["Dark", "Body text on canvas", "--text", d.base.text, "--background", d.base.background],
    ["Dark", "Body text on card", "--text", d.base.text, "--background-950", d.background["950"]],
    ["Dark", "Primary on canvas", "--primary", d.base.primary, "--background", d.base.background],
    ["Dark", "Primary button label", "--primary-foreground", d.base.background, "--primary", d.base.primary],
    ["Dark", "Gold text on canvas", "--secondary", d.base.secondary, "--background", d.base.background],
    ["Dark", "Gold button label", "--secondary-foreground", d.base.background, "--secondary", d.base.secondary],
    ["Dark", "Muted text on canvas", "--text-300", d.text["300"], "--background", d.base.background],
  ];

  return raw.map(([theme, label, fgName, fgHex, bgName, bgHex]) => {
    const ratio = contrastRatio(fgHex, bgHex);
    return {
      theme,
      label,
      fgName,
      fgHex,
      bgName,
      bgHex,
      ratio,
      classification: classifyContrast(ratio),
    };
  });
}

export interface ExplorerToken {
  id: string;
  category:
    | "color"
    | "typography"
    | "spacing"
    | "radius"
    | "shadow"
    | "breakpoint"
    | "transition"
    | "zIndex";
  name: string;
  cssVar?: string;
  lightValue: string;
  darkValue: string;
  rgbLight?: string;
  rgbDark?: string;
  oklchLight?: string;
  oklchDark?: string;
  previewHexLight?: string;
  previewHexDark?: string;
}

export function getAllExplorerTokens(): ExplorerToken[] {
  const list: ExplorerToken[] = [];

  for (const fam of COLOR_FAMILIES) {
    for (const step of COLOR_STEPS) {
      const cssVar = step === "base" ? `--${fam}` : `--${fam}-${step}`;
      const hexL = getColorValue("hex", "light", fam, step);
      const hexD = getColorValue("hex", "dark", fam, step);
      list.push({
        id: `color-${fam}-${step}`,
        category: "color",
        name: step === "base" ? `color.${fam}.base` : `color.${fam}.${step}`,
        cssVar,
        lightValue: hexL,
        darkValue: hexD,
        rgbLight: getColorValue("rgb", "light", fam, step),
        rgbDark: getColorValue("rgb", "dark", fam, step),
        oklchLight: getColorValue("oklch", "light", fam, step),
        oklchDark: getColorValue("oklch", "dark", fam, step),
        previewHexLight: hexL,
        previewHexDark: hexD,
      });
    }
  }

  for (const [k, v] of Object.entries(tokens.typography.family)) {
    list.push({
      id: `typo-family-${k}`,
      category: "typography",
      name: `typography.family.${k}`,
      cssVar: `--font-${k}`,
      lightValue: v,
      darkValue: v,
    });
  }
  for (const [k, v] of Object.entries(tokens.typography.size)) {
    list.push({
      id: `typo-size-${k}`,
      category: "typography",
      name: `typography.size.${k}`,
      lightValue: v,
      darkValue: v,
    });
  }
  for (const [k, v] of Object.entries(tokens.typography.weight)) {
    list.push({
      id: `typo-weight-${k}`,
      category: "typography",
      name: `typography.weight.${k}`,
      lightValue: String(v),
      darkValue: String(v),
    });
  }
  for (const [k, v] of Object.entries(tokens.typography.lineHeight)) {
    list.push({
      id: `typo-lh-${k}`,
      category: "typography",
      name: `typography.lineHeight.${k}`,
      lightValue: String(v),
      darkValue: String(v),
    });
  }
  for (const [k, v] of Object.entries(tokens.typography.letterSpacing)) {
    list.push({
      id: `typo-ls-${k}`,
      category: "typography",
      name: `typography.letterSpacing.${k}`,
      lightValue: v,
      darkValue: v,
    });
  }

  for (const [k, v] of Object.entries(tokens.spacing)) {
    list.push({
      id: `spacing-${k}`,
      category: "spacing",
      name: `spacing.${k}`,
      lightValue: v,
      darkValue: v,
    });
  }
  for (const [k, v] of Object.entries(tokens.radius)) {
    list.push({
      id: `radius-${k}`,
      category: "radius",
      name: `radius.${k}`,
      cssVar: k === "md" ? "--radius" : undefined,
      lightValue: v,
      darkValue: v,
    });
  }
  for (const [k, v] of Object.entries(tokens.shadow)) {
    list.push({
      id: `shadow-${k}`,
      category: "shadow",
      name: `shadow.${k}`,
      lightValue: v,
      darkValue: v,
    });
  }
  for (const [k, v] of Object.entries(tokens.breakpoint)) {
    list.push({
      id: `bp-${k}`,
      category: "breakpoint",
      name: `breakpoint.${k}`,
      lightValue: v,
      darkValue: v,
    });
  }
  for (const [k, v] of Object.entries(tokens.transition)) {
    list.push({
      id: `tr-${k}`,
      category: "transition",
      name: `transition.${k}`,
      lightValue: v,
      darkValue: v,
    });
  }
  for (const [k, v] of Object.entries(tokens.zIndex)) {
    list.push({
      id: `z-${k}`,
      category: "zIndex",
      name: `zIndex.${k}`,
      lightValue: String(v),
      darkValue: String(v),
    });
  }

  return list;
}

export { tokens };
