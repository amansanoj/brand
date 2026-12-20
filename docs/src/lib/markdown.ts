import {
  COLOR_FAMILIES,
  COLOR_STEPS,
  getAllExplorerTokens,
  getColorValue,
  getDocumentedPairings,
  tokens,
} from "@/lib/tokens";
import { AGENT_INSTRUCTIONS } from "@/lib/agent-instructions";

function renderColorPaletteMarkdown(): string {
  const rows: string[] = [
    "| Token | CSS Variable | Light HEX | Dark HEX | Light OKLCH | Dark OKLCH |",
    "| --- | --- | --- | --- | --- | --- |",
  ];
  for (const fam of COLOR_FAMILIES) {
    for (const step of COLOR_STEPS) {
      const cssVar = step === "base" ? `--${fam}` : `--${fam}-${step}`;
      rows.push(
        `| \`color.${fam}.${step}\` | \`${cssVar}\` | \`${getColorValue("hex", "light", fam, step)}\` | \`${getColorValue("hex", "dark", fam, step)}\` | \`${getColorValue("oklch", "light", fam, step)}\` | \`${getColorValue("oklch", "dark", fam, step)}\` |`,
      );
    }
  }
  return rows.join("\n");
}

function renderTypographyMarkdown(): string {
  const lines: string[] = [
    "| Category | Token | Value |",
    "| --- | --- | --- |",
  ];
  for (const [k, v] of Object.entries(tokens.typography.family)) {
    lines.push(`| family | \`typography.family.${k}\` | \`${v}\` |`);
  }
  for (const [k, v] of Object.entries(tokens.typography.size)) {
    lines.push(`| size | \`typography.size.${k}\` | \`${v}\` |`);
  }
  for (const [k, v] of Object.entries(tokens.typography.weight)) {
    lines.push(`| weight | \`typography.weight.${k}\` | \`${v}\` |`);
  }
  for (const [k, v] of Object.entries(tokens.typography.lineHeight)) {
    lines.push(`| lineHeight | \`typography.lineHeight.${k}\` | \`${v}\` |`);
  }
  for (const [k, v] of Object.entries(tokens.typography.letterSpacing)) {
    lines.push(`| letterSpacing | \`typography.letterSpacing.${k}\` | \`${v}\` |`);
  }
  return lines.join("\n");
}

function renderLayoutMarkdown(section = "all"): string {
  const blocks: string[] = [];
  if (section === "all" || section === "spacing") {
    blocks.push(
      "| Token | Value |\n| --- | --- |\n" +
        Object.entries(tokens.spacing)
          .map(([k, v]) => `| \`spacing.${k}\` | \`${v}\` |`)
          .join("\n"),
    );
  }
  if (section === "all" || section === "radius") {
    blocks.push(
      "| Token | Value |\n| --- | --- |\n" +
        Object.entries(tokens.radius)
          .map(([k, v]) => `| \`radius.${k}\` | \`${v}\` |`)
          .join("\n"),
    );
  }
  if (section === "all" || section === "layering") {
    blocks.push(
      "| Breakpoint | Min Width |\n| --- | --- |\n" +
        Object.entries(tokens.breakpoint)
          .map(([k, v]) => `| \`breakpoint.${k}\` | \`${v}\` |`)
          .join("\n") +
        "\n\n| Layer | zIndex |\n| --- | --- |\n" +
        Object.entries(tokens.zIndex)
          .map(([k, v]) => `| \`zIndex.${k}\` | \`${v}\` |`)
          .join("\n"),
    );
  }
  return blocks.join("\n\n");
}

function renderElevationMotionMarkdown(section = "all"): string {
  const blocks: string[] = [];
  if (section === "all" || section === "elevation") {
    blocks.push(
      "| Shadow | CSS Value |\n| --- | --- |\n" +
        Object.entries(tokens.shadow)
          .map(([k, v]) => `| \`shadow.${k}\` | \`${v}\` |`)
          .join("\n"),
    );
  }
  if (section === "all" || section === "motion") {
    blocks.push(
      "| Transition | Value |\n| --- | --- |\n" +
        Object.entries(tokens.transition)
          .map(([k, v]) => `| \`transition.${k}\` | \`${v}\` |`)
          .join("\n"),
    );
  }
  return blocks.join("\n\n");
}

function renderContrastMarkdown(): string {
  const rows = [
    "| Theme | Context | Foreground | Background | Ratio | Classification |",
    "| --- | --- | --- | --- | --- | --- |",
  ];
  for (const p of getDocumentedPairings()) {
    rows.push(
      `| ${p.theme} | ${p.label} | \`${p.fgName}\` (\`${p.fgHex}\`) | \`${p.bgName}\` (\`${p.bgHex}\`) | ${p.ratio.toFixed(2)}:1 | ${p.classification.label} |`,
    );
  }
  return rows.join("\n");
}

function renderTokenExplorerMarkdown(): string {
  const all = getAllExplorerTokens();
  const rows = [
    `Total canonical tokens: **${all.length}**`,
    "",
    "| Token | Category | CSS Variable | Light | Dark |",
    "| --- | --- | --- | --- | --- |",
  ];
  for (const t of all) {
    rows.push(
      `| \`${t.name}\` | ${t.category} | ${t.cssVar ? `\`${t.cssVar}\`` : "—"} | \`${t.lightValue}\` | \`${t.darkValue}\` |`,
    );
  }
  return rows.join("\n");
}

export function expandSpecimensToMarkdown(raw: string): string {
  return raw
    .replace(
      /<AppIconSpecimens\s*\/>/g,
      `- **Grid:** Editorial Signature Grid (\`1:2:2\` — layout inset \`104px\` : monogram width \`208px\` : shared title size \`208px\`)\n- **Master canvas:** \`1024 × 1024\` opaque square (no baked rounded corners)\n- **Shared layout box:** \`816 × 816\` (\`104px\` inset on all four sides)\n- **Monogram:** \`208 × 115.79px\` (\`300:167\` native viewBox), anchored at \`(104, 104)\`\n- **Product name:** Shared \`208px\` \`Instrument Sans 600\`, \`line-height: 1.04\`, \`letter-spacing: -0.035em\`, fixed two-line slot bottom-anchored at \`y = 920\` (\`~10px\` glyph descender allowance below \`920px\`)\n- **Maskable safe zone:** Single shared transform (\`scale 0.72\`, shift \`+9, -4\`) keeps every visible pixel inside the W3C centered \`80%\` circle (\`r = 409.6px\`, max ink radius \`391.5px\`)\n- **Colors:** Dark default (\`#050505\` bg, \`#afbdd9\` monogram, \`#e6e6e6\` text); Light (\`#fafafa\` bg, \`#263450\` monogram, \`#1a1a1a\` text)\n- **Reference specimens:** \`Brand\`, \`Asset Studio\`, \`Portfolio\`, \`Design Notes\` (\`SVG\`, \`1024\`, \`512\`, \`192\`, \`180\`, \`maskable-512\`)`,
    )
    .replace(
      /<BrandSnapshot\s*\/>/g,
      `- **Monogram:** \`@amansanoj/brand/assets/logo.svg\` (\`300:167\`)\n- **Primary Blue:** \`#263450\` (light) / \`#afbdd9\` (dark)\n- **Secondary Gold:** \`#f0a133\` (both themes)\n- **Typefaces:** \`Instrument Sans\`, \`Geist\`, \`Geist Mono\``,
    )
    .replace(/<ColorPalette\s*\/>/g, () => renderColorPaletteMarkdown())
    .replace(/<TypographyPlayground\s*\/>/g, () => renderTypographyMarkdown())
    .replace(/<LayoutSpecimens(?:\s+section="([^"]+)")?\s*\/>/g, (_, sec) =>
      renderLayoutMarkdown(sec || "all"),
    )
    .replace(/<ElevationMotionSpecimens(?:\s+section="([^"]+)")?\s*\/>/g, (_, sec) =>
      renderElevationMotionMarkdown(sec || "all"),
    )
    .replace(
      /<LogoSpecimens\s*\/>/g,
      `- Light surface: \`#263450\` on \`#fafafa\` (11.91:1)\n- Dark surface: \`#afbdd9\` on \`#050505\` (10.78:1)\n- Minimum clear space: \`0.5x\` mark height\n- Downloads: \`https://brand.amansanoj.com/assets/logo.svg\`, \`https://brand.amansanoj.com/tokens.json\`, \`https://brand.amansanoj.com/globals.css\``,
    )
    .replace(
      /<ComponentSpecimens(?:\s+section="([^"]+)")?\s*\/>/g,
      (_, sec) =>
        `*(Illustrative UI patterns for \`${sec || "all"}\` using \`--primary\`, \`--secondary\`, \`--background\`, \`--text\`, \`--border\`, \`--ring\`, and semantic status variables.)*`,
    )
    .replace(/<ContrastChecker(?:\s+headingLevel="h[23]")?\s*\/>/g, () => renderContrastMarkdown())
    .replace(/<TokenExplorer\s*\/>/g, () => renderTokenExplorerMarkdown())
    .replace(/<CopyAgentInstructions\s*\/>/g, () => AGENT_INSTRUCTIONS);
}
