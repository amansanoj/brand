![OG Image](https://repo-og-generator.vercel.app/brand?description=Personal%20brand%20system%20-%20shadcn%2Fui-%20compatible%20design%20tokens%2C%20logos%2C%20fonts%2C%20headshots%2C%20and%20shared%20assets&variant=primary&scale=2)

# `@amansanoj/brand` — v4.0.0

Personal brand system — shadcn/ui-compatible CSS tokens, Tailwind config, logos, typography, and design guidelines used across Aman Sanoj's websites and applications.

**Live Brand Showcase:** https://amansanoj.github.io/brand/

## Visual Identity (v4.0.0)

Version 4.0.0 simplifies the brand to **two independent brand colors** — **Primary (blue)** and **Secondary (gold)** — retiring the v3 burgundy/rose accent palette.

- **Approximate 80/20 Balance:** ~80% Primary blue (identity, headings where appropriate, primary actions, links, interactive states, technical diagrams) / ~20% Secondary gold (deliberate emphasis, highlights, complementary graphics, secondary surfaces). Neutral backgrounds, surfaces, borders, and body text are excluded from this ratio.
- **Independent Token Families:** All five token families (`text`, `background`, `primary`, `secondary`, `accent`) and their 50–950 scales are stored explicitly and independently with no CSS `var()` aliasing and no dark-mode shade inversion. `accent` uses the explicit blue values for backwards compatibility and is not a third independent brand color.
- **Realtime Colors Previews:**
  - Light mode: https://www.realtimecolors.com/?colors=1a1a1a-fafafa-263450-f0a133-263450&fonts=Instrument%20Sans-Geist
  - Dark mode: https://www.realtimecolors.com/?colors=e6e6e6-050505-afbdd9-f0a133-afbdd9&fonts=Instrument%20Sans-Geist

### Approved Base Colors

| Token | Light Mode | Dark Mode |
|---|---|---|
| `--text` | `#1a1a1a` · `oklch(21.78% 0.000 89.88)` | `#e6e6e6` · `oklch(92.49% 0.000 89.88)` |
| `--background` | `#fafafa` · `oklch(98.51% 0.000 89.88)` | `#050505` · `oklch(11.49% 0.000 89.88)` |
| `--primary` | `#263450` · `oklch(32.65% 0.053 263.43)` | `#afbdd9` · `oklch(79.67% 0.043 264.30)` |
| `--secondary` | `#f0a133` · `oklch(76.97% 0.150 70.06)` | `#f0a133` · `oklch(76.97% 0.150 70.06)` |
| `--accent` | `#263450` · `oklch(32.65% 0.053 263.43)` | `#afbdd9` · `oklch(79.67% 0.043 264.30)` |

## Installation & Usage

```sh
bun add @amansanoj/brand@4.0.0
# or
npm install @amansanoj/brand@4.0.0
```

### 1. Import CSS Variables

**Via Bundler / Framework:**

```css
@import '@amansanoj/brand/globals.css';
```

**Via CDN (Plain HTML):**

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@amansanoj/brand@4.0.0/globals.css">
<link rel="stylesheet" href="https://unpkg.com/@amansanoj/brand@4.0.0/globals.css">
```

*(Note: `globals.css` imports `Instrument Sans`, `Geist`, and `Geist Mono` from Google Fonts.)*

### 2. Add the Tailwind Config

```typescript
import type { Config } from 'tailwindcss'
import brand from '@amansanoj/brand/tailwind'

const config: Config = {
  ...brand,
  content: ['./src/**/*.{ts,tsx,svelte}'],
  theme: {
    ...brand.theme,
    extend: {
      ...brand.theme?.extend,
    },
  },
}

export default config
```

### 3. Import Tokens or Assets

```typescript
import { tokens, tailwindConfig, globalsCss } from '@amansanoj/brand'
```

## Accessibility & Contrast

Approved foreground/background pairings target **WCAG 2.2 AAA** (minimum `7.0:1` for normal text). The bright gold `--secondary` (`#f0a133`) is intentionally retained without darkening:
- **Light-mode gold text:** use `--secondary-800` (`#5f3a07`, **9.60:1 AAA** on `#fafafa`).
- **Gold-filled surfaces:** use dark foreground `--secondary-foreground` (`#1a1a1a`, **8.16:1 AAA** on `#f0a133`).
- **Dark-mode gold text:** use `--secondary` (`#f0a133`, **9.56:1 AAA** on `#050505`).

| Theme | Pairing | Ratio |
|---|---|---|
| Light | `text` (`#1a1a1a`) on `background` (`#fafafa`) | **16.67:1** (AAA) |
| Light | `primary` (`#263450`) on `background` (`#fafafa`) | **11.91:1** (AAA) |
| Light | `primary-foreground` (`#fafafa`) on `primary` (`#263450`) | **11.91:1** (AAA) |
| Light | `secondary-foreground` (`#1a1a1a`) on `secondary` (`#f0a133`) | **8.17:1** (AAA) |
| Light | `secondary-800` (`#5f3a07`) on `background` (`#fafafa`) | **9.60:1** (AAA) |
| Light | `muted-foreground` (`#4d4d4d`) on `background` (`#fafafa`) | **8.10:1** (AAA) |
| Light | `muted-foreground` (`#4d4d4d`) on `muted` (`#f2f2f2`) | **7.55:1** (AAA) |
| Dark | `text` (`#e6e6e6`) on `background` (`#050505`) | **16.33:1** (AAA) |
| Dark | `primary` (`#afbdd9`) on `background` (`#050505`) | **10.78:1** (AAA) |
| Dark | `primary-foreground` (`#050505`) on `primary` (`#afbdd9`) | **10.78:1** (AAA) |
| Dark | `secondary` (`#f0a133`) on `background` (`#050505`) | **9.56:1** (AAA) |
| Dark | `secondary-foreground` (`#050505`) on `secondary` (`#f0a133`) | **9.56:1** (AAA) |
| Dark | `muted-foreground` (`#b3b3b3`) on `background` (`#050505`) | **9.72:1** (AAA) |
| Dark | `muted-foreground` (`#b3b3b3`) on `card` (`#0d0d0d`) | **9.27:1** (AAA) |

*Note: Automated contrast checks (`bun test`) verify approved color pairings and do not by themselves constitute full WCAG 2.2 AAA conformance.*

## Migration from v3 to v4.0.0

1. **Retired burgundy/rose accent:** `--accent` and `--accent-50`..`--accent-950` now contain the Primary blue values instead of burgundy/rose. Update any UI that relied on `--accent` being red/rose.
2. **Light-mode `--secondary` restored to `#f0a133`:** `--secondary-foreground` in light mode is now dark (`#1a1a1a`) instead of `#fafafa`. For gold text on light backgrounds, switch from `text-secondary` to `text-secondary-800` (`#5f3a07`).
3. **Functional status tokens:** `--success`, `--warning`, `--destructive`, `--info` (and their `-foreground` pairs) are now defined in `globals.css` and `tailwind.config.ts` with AAA contrast.
4. **Visual hierarchy:** Shift from 60/30/10 to an approximate 80/20 Primary-to-Secondary balance.

## License

**Proprietary & Closed Source**

This repository and all of its contents—including but not limited to icons, headshots, logos, and specific design assets—are the sole property of the author. **This is not an open-source project.**
