export const AGENT_INSTRUCTIONS = `# @amansanoj/brand — Agent Instructions

Authoritative design-system instructions for AI coding and design agents building Aman Sanoj's digital products.

## 1. Canonical Package & Files
- Package: \`@amansanoj/brand\` (framework-independent, zero runtime dependencies)
- Exports:
  - \`@amansanoj/brand/globals.css\` — CSS custom properties (\`:root\` light, \`.dark\` dark) in OKLCH + Google Fonts \`@import\` + \`--radius\` + functional status tokens
  - \`@amansanoj/brand/tailwind\` — Tailwind CSS v3 \`Config\` preset (\`darkMode: 'class'\`)
  - \`@amansanoj/brand/tokens\` — Canonical JSON (\`tokens.json\`) with OKLCH, HEX, RGB, typography, spacing, radius, shadow, breakpoint, transition, and zIndex
  - \`@amansanoj/brand\` — TypeScript entry exporting \`tokens\`, \`tailwindConfig\`, \`globalsCss\`
  - \`@amansanoj/brand/assets/logo.svg\` — Official AS monogram (\`300:167\` viewBox)
- The package does **not** export React UI components. Style native HTML or project components using the exported tokens.

## 2. Mandatory Brand Requirements
- **Two Brand Colors (~80/20 Emphasis):**
  - Primary Blue: \`#263450\` (light) / \`#afbdd9\` (dark) — owns identity, navigation, primary actions, links, focus rings, and selected controls (~80% chromatic share).
  - Secondary Gold: \`#f0a133\` (both themes) — owns orientation, index markers, and editorial emphasis (~20% chromatic share). Include persistent resting-state roles (section taxonomy labels, sequential step/list markers, tabular spec/index metadata, blockquote rules, \`<mark>\`, \`idea\` callouts) alongside transient states (\`::selection\`, search highlights, link hover underlines) using \`--secondary-800\` on light canvases and \`--secondary\` on dark canvases.
- **Four Canonical Color Families:** \`text\`, \`background\`, \`primary\`, and \`secondary\`. Do **not** reintroduce removed \`accent\` tokens and **never** invert \`50–950\` shade scales in dark mode.
- **No Retired v3 Colors:** Never introduce the retired v3 burgundy/rose palette or darkened light-mode secondary amber.
- **Typography:**
  - Headings / display: \`Instrument Sans\` (\`--font-display\`)
  - Body / UI controls: \`Geist\` (\`--font-body\`)
  - Code / tokens / tabular metrics: \`Geist Mono\` (\`--font-mono\`)
- **Theming:** Light tokens live on \`:root\`; dark tokens live on \`.dark\` on \`<html>\`. Always include a pre-paint \`<head>\` script to prevent theme flash.

## 3. Accessibility & Contrast Rules
- Target **WCAG 2.2 AAA** for normal text (\`>= 7.0:1\`) and large text (\`>= 4.5:1\`), and **>= 3.0:1** for non-text UI boundaries.
- **Gold contrast rule:**
  - Light canvas (\`#fafafa\`): Raw \`#f0a133\` yields \`2.04:1\` (Fail). Use \`--secondary-800\` (\`#5f3a07\`, \`9.60:1\` AAA) for gold-tinted text on light surfaces.
  - Gold-filled surfaces (\`#f0a133\`): Pair with \`--secondary-foreground\` (\`#1a1a1a\` light \`8.16:1\` AAA / \`#050505\` dark \`9.56:1\` AAA). Never place white text on \`#f0a133\`.
  - Dark canvas (\`#050505\`): Raw \`#f0a133\` yields \`9.56:1\` AAA and is safe for text and icons.
- Always preserve visible \`:focus-visible\` outlines (\`--ring\`: \`#263450\` light / \`#afbdd9\` dark), pair color with text/icons for status (\`--success\`, \`--warning\`, \`--destructive\`, \`--info\`), and honor \`prefers-reduced-motion: reduce\`.

## 4. Prohibited Modifications
- Do **not** alter, interpolate, or regenerate any of the 288 canonical color values in \`tokens.json\` or \`globals.css\`.
- Modify \`assets/logo.svg\` only with explicit design approval, preserve its canonical geometry, and release asset changes as a package version. For theme-aware inline use, set path fills to \`currentColor\`; the distributed SVG keeps its approved static light-primary fill. Never invent unapproved logo variants or add new brand color families.
- Do **not** publish a new npm version for documentation-only changes.

## 5. Machine-Readable Endpoints
- Index: \`https://brand.amansanoj.com/llms.txt\`
- Full corpus: \`https://brand.amansanoj.com/llms-full.txt\`
- Section bundles: \`https://brand.amansanoj.com/<section>/llms-full.txt\`
- Canonical JSON: \`https://brand.amansanoj.com/tokens.json\`
`;
