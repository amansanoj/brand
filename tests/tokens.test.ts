import { describe, expect, test } from 'bun:test';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import tokens from '../tokens.json';
import tailwindConfig from '../tailwind.config';
import * as pkgExports from '../index';

const rootDir = join(import.meta.dir, '..');
const globalsCss = readFileSync(join(rootDir, 'globals.css'), 'utf8');
const tailwindTs = readFileSync(join(rootDir, 'tailwind.config.ts'), 'utf8');
const tokensRaw = readFileSync(join(rootDir, 'tokens.json'), 'utf8');

const AUTHORITATIVE_SCALES = {
  text: {
    '50':  { hex: '#f2f2f2', rgb: 'rgb(242, 242, 242)', oklch: 'oklch(96.12% 0.000 89.88)' },
    '100': { hex: '#e6e6e6', rgb: 'rgb(230, 230, 230)', oklch: 'oklch(92.49% 0.000 89.88)' },
    '200': { hex: '#cccccc', rgb: 'rgb(204, 204, 204)', oklch: 'oklch(84.52% 0.000 89.88)' },
    '300': { hex: '#b3b3b3', rgb: 'rgb(179, 179, 179)', oklch: 'oklch(76.68% 0.000 89.88)' },
    '400': { hex: '#999999', rgb: 'rgb(153, 153, 153)', oklch: 'oklch(68.30% 0.000 89.88)' },
    '500': { hex: '#808080', rgb: 'rgb(128, 128, 128)', oklch: 'oklch(59.99% 0.000 89.88)' },
    '600': { hex: '#666666', rgb: 'rgb(102, 102, 102)', oklch: 'oklch(51.03% 0.000 89.88)' },
    '700': { hex: '#4d4d4d', rgb: 'rgb(77, 77, 77)',    oklch: 'oklch(42.02% 0.000 89.88)' },
    '800': { hex: '#333333', rgb: 'rgb(51, 51, 51)',    oklch: 'oklch(32.11% 0.000 89.88)' },
    '900': { hex: '#1a1a1a', rgb: 'rgb(26, 26, 26)',    oklch: 'oklch(21.78% 0.000 89.88)' },
    '950': { hex: '#0d0d0d', rgb: 'rgb(13, 13, 13)',    oklch: 'oklch(15.91% 0.000 89.88)' },
  },
  background: {
    '50':  { hex: '#f2f2f2', rgb: 'rgb(242, 242, 242)', oklch: 'oklch(96.12% 0.000 89.88)' },
    '100': { hex: '#e6e6e6', rgb: 'rgb(230, 230, 230)', oklch: 'oklch(92.49% 0.000 89.88)' },
    '200': { hex: '#cccccc', rgb: 'rgb(204, 204, 204)', oklch: 'oklch(84.52% 0.000 89.88)' },
    '300': { hex: '#b3b3b3', rgb: 'rgb(179, 179, 179)', oklch: 'oklch(76.68% 0.000 89.88)' },
    '400': { hex: '#999999', rgb: 'rgb(153, 153, 153)', oklch: 'oklch(68.30% 0.000 89.88)' },
    '500': { hex: '#808080', rgb: 'rgb(128, 128, 128)', oklch: 'oklch(59.99% 0.000 89.88)' },
    '600': { hex: '#666666', rgb: 'rgb(102, 102, 102)', oklch: 'oklch(51.03% 0.000 89.88)' },
    '700': { hex: '#4d4d4d', rgb: 'rgb(77, 77, 77)',    oklch: 'oklch(42.02% 0.000 89.88)' },
    '800': { hex: '#333333', rgb: 'rgb(51, 51, 51)',    oklch: 'oklch(32.11% 0.000 89.88)' },
    '900': { hex: '#1a1a1a', rgb: 'rgb(26, 26, 26)',    oklch: 'oklch(21.78% 0.000 89.88)' },
    '950': { hex: '#0d0d0d', rgb: 'rgb(13, 13, 13)',    oklch: 'oklch(15.91% 0.000 89.88)' },
  },
  primary: {
    '50':  { hex: '#eef1f7', rgb: 'rgb(238, 241, 247)', oklch: 'oklch(95.76% 0.009 264.52)' },
    '100': { hex: '#dce2ef', rgb: 'rgb(220, 226, 239)', oklch: 'oklch(91.21% 0.019 265.98)' },
    '200': { hex: '#bac6de', rgb: 'rgb(186, 198, 222)', oklch: 'oklch(82.50% 0.036 264.36)' },
    '300': { hex: '#97a9ce', rgb: 'rgb(151, 169, 206)', oklch: 'oklch(73.38% 0.058 264.62)' },
    '400': { hex: '#748dbe', rgb: 'rgb(116, 141, 190)', oklch: 'oklch(64.32% 0.079 263.42)' },
    '500': { hex: '#5270ad', rgb: 'rgb(82, 112, 173)',  oklch: 'oklch(54.96% 0.102 263.50)' },
    '600': { hex: '#415a8b', rgb: 'rgb(65, 90, 139)',   oklch: 'oklch(47.05% 0.086 262.94)' },
    '700': { hex: '#314368', rgb: 'rgb(49, 67, 104)',   oklch: 'oklch(38.55% 0.068 263.77)' },
    '800': { hex: '#212d45', rgb: 'rgb(33, 45, 69)',    oklch: 'oklch(29.82% 0.047 263.48)' },
    '900': { hex: '#101623', rgb: 'rgb(16, 22, 35)',    oklch: 'oklch(20.10% 0.028 264.97)' },
    '950': { hex: '#080b11', rgb: 'rgb(8, 11, 17)',     oklch: 'oklch(14.92% 0.014 263.23)' },
  },
  secondary: {
    '50':  { hex: '#fdf4e7', rgb: 'rgb(253, 244, 231)', oklch: 'oklch(97.07% 0.020 77.32)' },
    '100': { hex: '#fbe9d0', rgb: 'rgb(251, 233, 208)', oklch: 'oklch(94.19% 0.038 76.19)' },
    '200': { hex: '#f8d3a0', rgb: 'rgb(248, 211, 160)', oklch: 'oklch(88.63% 0.078 75.38)' },
    '300': { hex: '#f4bd71', rgb: 'rgb(244, 189, 113)', oklch: 'oklch(83.24% 0.113 74.12)' },
    '400': { hex: '#f1a841', rgb: 'rgb(241, 168, 65)',  oklch: 'oklch(78.46% 0.143 71.77)' },
    '500': { hex: '#ed9212', rgb: 'rgb(237, 146, 18)',  oklch: 'oklch(73.79% 0.161 65.94)' },
    '600': { hex: '#be750e', rgb: 'rgb(190, 117, 14)',  oklch: 'oklch(62.69% 0.136 66.43)' },
    '700': { hex: '#8e570b', rgb: 'rgb(142, 87, 11)',   oklch: 'oklch(50.76% 0.108 66.72)' },
    '800': { hex: '#5f3a07', rgb: 'rgb(95, 58, 7)',     oklch: 'oklch(38.42% 0.080 67.90)' },
    '900': { hex: '#2f1d04', rgb: 'rgb(47, 29, 4)',     oklch: 'oklch(24.84% 0.047 72.09)' },
    '950': { hex: '#180f02', rgb: 'rgb(24, 15, 2)',     oklch: 'oklch(17.64% 0.031 79.40)' },
  },
  accent: {
    '50':  { hex: '#eef1f7', rgb: 'rgb(238, 241, 247)', oklch: 'oklch(95.76% 0.009 264.52)' },
    '100': { hex: '#dce2ef', rgb: 'rgb(220, 226, 239)', oklch: 'oklch(91.21% 0.019 265.98)' },
    '200': { hex: '#bac6de', rgb: 'rgb(186, 198, 222)', oklch: 'oklch(82.50% 0.036 264.36)' },
    '300': { hex: '#97a9ce', rgb: 'rgb(151, 169, 206)', oklch: 'oklch(73.38% 0.058 264.62)' },
    '400': { hex: '#748dbe', rgb: 'rgb(116, 141, 190)', oklch: 'oklch(64.32% 0.079 263.42)' },
    '500': { hex: '#5270ad', rgb: 'rgb(82, 112, 173)',  oklch: 'oklch(54.96% 0.102 263.50)' },
    '600': { hex: '#415a8b', rgb: 'rgb(65, 90, 139)',   oklch: 'oklch(47.05% 0.086 262.94)' },
    '700': { hex: '#314368', rgb: 'rgb(49, 67, 104)',   oklch: 'oklch(38.55% 0.068 263.77)' },
    '800': { hex: '#212d45', rgb: 'rgb(33, 45, 69)',    oklch: 'oklch(29.82% 0.047 263.48)' },
    '900': { hex: '#101623', rgb: 'rgb(16, 22, 35)',    oklch: 'oklch(20.10% 0.028 264.97)' },
    '950': { hex: '#080b11', rgb: 'rgb(8, 11, 17)',     oklch: 'oklch(14.92% 0.014 263.23)' },
  },
} as const;

const AUTHORITATIVE_BASE = {
  light: {
    text:       { hex: '#1a1a1a', rgb: 'rgb(26, 26, 26)',    oklch: 'oklch(21.78% 0.000 89.88)' },
    background: { hex: '#fafafa', rgb: 'rgb(250, 250, 250)', oklch: 'oklch(98.51% 0.000 89.88)' },
    primary:    { hex: '#263450', rgb: 'rgb(38, 52, 80)',    oklch: 'oklch(32.65% 0.053 263.43)' },
    secondary:  { hex: '#f0a133', rgb: 'rgb(240, 161, 51)',  oklch: 'oklch(76.97% 0.150 70.06)' },
    accent:     { hex: '#263450', rgb: 'rgb(38, 52, 80)',    oklch: 'oklch(32.65% 0.053 263.43)' },
  },
  dark: {
    text:       { hex: '#e6e6e6', rgb: 'rgb(230, 230, 230)', oklch: 'oklch(92.49% 0.000 89.88)' },
    background: { hex: '#050505', rgb: 'rgb(5, 5, 5)',       oklch: 'oklch(11.49% 0.000 89.88)' },
    primary:    { hex: '#afbdd9', rgb: 'rgb(175, 189, 217)', oklch: 'oklch(79.67% 0.043 264.30)' },
    secondary:  { hex: '#f0a133', rgb: 'rgb(240, 161, 51)',  oklch: 'oklch(76.97% 0.150 70.06)' },
    accent:     { hex: '#afbdd9', rgb: 'rgb(175, 189, 217)', oklch: 'oklch(79.67% 0.043 264.30)' },
  },
} as const;

function getCssBlock(theme: 'light' | 'dark'): string {
  return theme === 'light'
    ? globalsCss.split(':root {')[1]!.split('\n.dark {')[0]!
    : globalsCss.split('\n.dark {')[1]!;
}

function getCssVar(block: string, name: string): string {
  const match = block.match(new RegExp(`--${name}:\\s*([^;]+);`));
  if (!match?.[1]) throw new Error(`Missing CSS variable --${name}`);
  return match[1].trim();
}

describe('tokens.json & globals.css — exact 360-value verification', () => {
  for (const theme of ['light', 'dark'] as const) {
    test(`${theme}: all 5 base tokens match exact HEX, RGB, OKLCH in tokens.json and globals.css`, () => {
      const cssBlock = getCssBlock(theme);
      for (const family of ['text', 'background', 'primary', 'secondary', 'accent'] as const) {
        const expected = AUTHORITATIVE_BASE[theme][family];
        expect(tokens.color.hex[theme].base[family]).toBe(expected.hex);
        expect(tokens.color.rgb[theme].base[family]).toBe(expected.rgb);
        expect(tokens.color[theme].base[family]).toBe(expected.oklch);
        expect(getCssVar(cssBlock, family)).toBe(expected.oklch);
      }
    });

    test(`${theme}: all 55 shade tokens (5 families x 11 shades) match exact HEX, RGB, OKLCH`, () => {
      const cssBlock = getCssBlock(theme);
      for (const family of ['text', 'background', 'primary', 'secondary', 'accent'] as const) {
        const shades = AUTHORITATIVE_SCALES[family];
        for (const [shade, expected] of Object.entries(shades)) {
          const shadeKey = shade as keyof typeof shades;
          expect(tokens.color.hex[theme][family][shadeKey]).toBe(expected.hex);
          expect(tokens.color.rgb[theme][family][shadeKey]).toBe(expected.rgb);
          expect(tokens.color[theme][family][shadeKey]).toBe(expected.oklch);
          expect(getCssVar(cssBlock, `${family}-${shade}`)).toBe(expected.oklch);
        }
      }
    });
  }
});

describe('Token independence, non-aliasing & non-inversion', () => {
  test('globals.css defines every core token explicitly without var() aliasing', () => {
    for (const theme of ['light', 'dark'] as const) {
      const block = getCssBlock(theme);
      for (const family of ['text', 'background', 'primary', 'secondary', 'accent']) {
        const baseVal = getCssVar(block, family);
        expect(baseVal.startsWith('oklch(')).toBe(true);
        expect(baseVal.includes('var(')).toBe(false);
        for (const shade of ['50', '100', '200', '300', '400', '500', '600', '700', '800', '900', '950']) {
          const val = getCssVar(block, `${family}-${shade}`);
          expect(val.startsWith('oklch(')).toBe(true);
          expect(val.includes('var(')).toBe(false);
        }
      }
      // Also verify semantic/status/chart tokens don't alias between families
      for (const sem of ['foreground', 'card', 'primary-foreground', 'secondary-foreground', 'accent-foreground', 'success', 'warning', 'destructive', 'info', 'chart-1', 'chart-2']) {
        const val = getCssVar(block, sem);
        expect(val.includes('var(')).toBe(false);
      }
    }
  });

  test('50-950 shade scales are identical (not inverted) between light and dark themes', () => {
    const lightBlock = getCssBlock('light');
    const darkBlock = getCssBlock('dark');
    for (const family of ['text', 'background', 'primary', 'secondary', 'accent'] as const) {
      for (const shade of ['50', '100', '200', '300', '400', '500', '600', '700', '800', '900', '950'] as const) {
        expect(getCssVar(lightBlock, `${family}-${shade}`)).toBe(getCssVar(darkBlock, `${family}-${shade}`));
        expect(tokens.color.hex.light[family][shade]).toBe(tokens.color.hex.dark[family][shade]);
      }
    }
  });
});

describe('Retired burgundy/rose palette removal', () => {
  const retiredPatterns = [
    /#652023/i, /#df9a9e/i, /#f9ecec/i, /#f3d8da/i, /#e7b1b4/i,
    /#da8b8f/i, /#ce6469/i, /#c23d44/i, /#9b3136/i, /#742529/i,
    /#4e181b/i, /#270c0e/i, /#130607/i,
    /35\.18%\s+0\.099\s+21\.34/,
    /75\.46%\s+0\.083\s+15\.41/,
    /rgb\(101,\s*32,\s*35\)/,
    /rgb\(223,\s*154,\s*158\)/,
    /#8f5d14/i,
    /52\.00%\s+0\.105\s+70\.06/,
  ];

  test('retired v3 burgundy/rose and darkened light secondary do not appear in distributed files', () => {
    const filesToCheck = [
      ['tokens.json', tokensRaw],
      ['globals.css', globalsCss],
      ['tailwind.config.ts', tailwindTs],
      ['docs/src/styles/custom.css', readFileSync(join(rootDir, 'docs/src/styles/custom.css'), 'utf8')],
    ] as const;

    for (const [name, content] of filesToCheck) {
      for (const pattern of retiredPatterns) {
        expect(pattern.test(content), `${name} matched retired pattern ${pattern}`).toBe(false);
      }
    }
  });
});

describe('Package exports & Tailwind config integrity', () => {
  test('index.ts exports tokens, tailwindConfig, and globalsCss', () => {
    expect(pkgExports.tokens).toBeDefined();
    expect(pkgExports.tailwindConfig).toBeDefined();
    expect(pkgExports.globalsCss).toBe('@amansanoj/brand/globals.css');
    expect(existsSync(join(rootDir, 'assets/logo.svg'))).toBe(true);
  });

  test('tailwind.config.ts exposes all 5 color families and semantic status colors', () => {
    const colors = tailwindConfig.theme?.extend?.colors as Record<string, any>;
    for (const key of ['background', 'foreground', 'text', 'primary', 'secondary', 'accent', 'success', 'warning', 'destructive', 'info', 'muted', 'card', 'popover', 'border', 'input', 'ring']) {
      expect(colors[key]).toBeDefined();
    }
    expect(colors.background.DEFAULT).toBe('var(--background)');
    expect(colors.background['50']).toBe('var(--background-50)');
    expect(colors.text.DEFAULT).toBe('var(--text)');
    expect(colors.text['500']).toBe('var(--text-500)');
    expect(colors.accent.DEFAULT).toBe('var(--accent)');
    expect(colors.accent['500']).toBe('var(--accent-500)');
  });
});
