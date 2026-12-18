![@amansanoj/brand design system](https://raw.githubusercontent.com/amansanoj/brand/main/.github/assets/banner.png)

# @amansanoj/brand

Design tokens, typography definitions, Tailwind preset, and official monogram assets for Aman Sanoj's digital products. Framework-independent with zero runtime dependencies.

[Documentation](https://amansanoj.github.io/brand/) · [npm package](https://www.npmjs.com/package/@amansanoj/brand) · [Canonical tokens](https://amansanoj.github.io/brand/tokens.json)

## Installation

```sh
bun add @amansanoj/brand
# or
npm install @amansanoj/brand
```

## Usage

### CSS custom properties

Import the canonical stylesheet to load light (`:root`) and dark (`.dark`) OKLCH tokens, functional status colors, radius tokens, and the `Instrument Sans`, `Geist`, and `Geist Mono` fonts:

```css
@import "@amansanoj/brand/globals.css";
```

### TypeScript and JSON

```ts
import { tokens, tailwindConfig, globalsCss } from "@amansanoj/brand";
```

### Tailwind CSS

The `@amansanoj/brand/tailwind` export provides a Tailwind CSS v3 `Config` preset (`darkMode: "class"`). Spread or preset it in `tailwind.config.ts` and supply your project `content` globs. For Tailwind CSS v4 integration patterns, see the [Tailwind CSS guide](https://amansanoj.github.io/brand/integrations/tailwind/).

## Package Exports

| Export | Description |
|---|---|
| `@amansanoj/brand` | TypeScript entry exporting `tokens`, `tailwindConfig`, and `globalsCss` |
| `@amansanoj/brand/globals.css` | OKLCH custom properties for light and dark themes, plus font imports |
| `@amansanoj/brand/tailwind` | Tailwind CSS v3 preset configuration |
| `@amansanoj/brand/tokens` | Canonical JSON containing OKLCH, HEX, RGB, typography, spacing, radius, shadow, breakpoint, transition, and z-index values |
| `@amansanoj/brand/assets/logo.svg` | Official AS monogram (`300:167` viewBox) |

The package exports design tokens and brand assets only, not UI components.

## Documentation

- [Overview](https://amansanoj.github.io/brand/)
- [Colors](https://amansanoj.github.io/brand/foundations/colors/)
- [Typography](https://amansanoj.github.io/brand/foundations/typography/)
- [Monogram & Logo Usage](https://amansanoj.github.io/brand/identity/logo/)
- [Accessibility](https://amansanoj.github.io/brand/guidelines/accessibility/)
- [Token Explorer](https://amansanoj.github.io/brand/reference/tokens/)
- [Package Exports & Changelog](https://amansanoj.github.io/brand/reference/exports-changelog/)

## AI Agent Resources

- [Agent instructions (repository)](./AGENTS.md)
- [Documentation index (`llms.txt`)](https://amansanoj.github.io/brand/llms.txt)
- [Full documentation corpus (`llms-full.txt`)](https://amansanoj.github.io/brand/llms-full.txt)
- [Machine-readable resources directory](https://amansanoj.github.io/brand/agents/machine-readable/)

## Development

Run the token, contrast, and documentation verification test suite from the repository root:

```sh
bun test
```

Build and verify the documentation site inside `docs/`:

```sh
cd docs
bun run build
node scripts/verify-dist.mjs
```

## License

Proprietary and closed source. This repository and its contents, including design assets and the AS monogram, are the sole property of Aman Sanoj. This is not an open-source project.
