import { describe, expect, test } from 'bun:test';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import tokens from '../tokens.json';

const css = readFileSync(join(import.meta.dir, '..', 'globals.css'), 'utf8');

const linear = (value: number) =>
  value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;

function luminance(color: string): number {
  if (color.startsWith('#')) {
    const rgb = [1, 3, 5].map((i) => linear(parseInt(color.slice(i, i + 2), 16) / 255));
    return rgb[0]! * 0.2126 + rgb[1]! * 0.7152 + rgb[2]! * 0.0722;
  }
  const [light, chroma, hue] = color.match(/[\d.]+/g)!.map(Number);
  const L = light! / 100;
  const a = chroma! * Math.cos((hue! * Math.PI) / 180);
  const b = chroma! * Math.sin((hue! * Math.PI) / 180);
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  const rgb = [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ].map((value) => Math.max(0, Math.min(1, value)));
  return rgb[0]! * 0.2126 + rgb[1]! * 0.7152 + rgb[2]! * 0.0722;
}

export const contrast = (a: string, b: string): number => {
  const x = luminance(a);
  const y = luminance(b);
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
};

function getCssVar(theme: 'light' | 'dark', name: string): string {
  const block =
    theme === 'light'
      ? css.split(':root {')[1]!.split('\n.dark {')[0]!
      : css.split('\n.dark {')[1]!;
  const match = block.match(new RegExp(`--${name}:\\s*([^;]+);`));
  if (!match?.[1]) throw new Error(`Missing --${name} in ${theme} theme`);
  return match[1].trim();
}

describe('WCAG 2.2 AAA contrast verification (normal text >= 7.0:1)', () => {
  test('light theme approved foreground/background pairings meet WCAG 2.2 AAA (>= 7.0:1)', () => {
    const pairings: Array<[string, string, string, number]> = [
      ['text on background', getCssVar('light', 'text'), getCssVar('light', 'background'), 7.0],
      ['primary on background', getCssVar('light', 'primary'), getCssVar('light', 'background'), 7.0],
      ['accent on background', getCssVar('light', 'accent'), getCssVar('light', 'background'), 7.0],
      ['primary-foreground on primary', getCssVar('light', 'primary-foreground'), getCssVar('light', 'primary'), 7.0],
      ['accent-foreground on accent', getCssVar('light', 'accent-foreground'), getCssVar('light', 'accent'), 7.0],
      ['secondary-foreground on secondary (#f0a133)', getCssVar('light', 'secondary-foreground'), getCssVar('light', 'secondary'), 7.0],
      ['secondary-800 on background', getCssVar('light', 'secondary-800'), getCssVar('light', 'background'), 7.0],
      ['secondary-800 on secondary-50', getCssVar('light', 'secondary-800'), getCssVar('light', 'secondary-50'), 7.0],
      ['secondary-800 on secondary-100', getCssVar('light', 'secondary-800'), getCssVar('light', 'secondary-100'), 7.0],
      ['muted-foreground on background', getCssVar('light', 'muted-foreground'), getCssVar('light', 'background'), 7.0],
      ['muted-foreground on muted', getCssVar('light', 'muted-foreground'), getCssVar('light', 'muted'), 7.0],
      ['primary on primary-50', getCssVar('light', 'primary'), getCssVar('light', 'primary-50'), 7.0],
      ['primary-800 on primary-100', getCssVar('light', 'primary-800'), getCssVar('light', 'primary-100'), 7.0],
      ['success on background', getCssVar('light', 'success'), getCssVar('light', 'background'), 7.0],
      ['success-foreground on success', getCssVar('light', 'success-foreground'), getCssVar('light', 'success'), 7.0],
      ['warning on background', getCssVar('light', 'warning'), getCssVar('light', 'background'), 7.0],
      ['warning-foreground on warning', getCssVar('light', 'warning-foreground'), getCssVar('light', 'warning'), 7.0],
      ['destructive on background', getCssVar('light', 'destructive'), getCssVar('light', 'background'), 7.0],
      ['destructive-foreground on destructive', getCssVar('light', 'destructive-foreground'), getCssVar('light', 'destructive'), 7.0],
      ['info on background', getCssVar('light', 'info'), getCssVar('light', 'background'), 7.0],
      ['info-foreground on info', getCssVar('light', 'info-foreground'), getCssVar('light', 'info'), 7.0],
    ];

    for (const [label, fg, bg, min] of pairings) {
      const ratio = contrast(fg, bg);
      console.log(`light | ${label.padEnd(42)} | ${ratio.toFixed(2)}:1`);
      expect(ratio, `light: ${label}`).toBeGreaterThanOrEqual(min);
    }

    // Verify HEX values match the same AAA guarantees
    expect(contrast(tokens.color.hex.light.base.text, tokens.color.hex.light.base.background)).toBeGreaterThanOrEqual(7.0);
    expect(contrast(tokens.color.hex.light.base.primary, tokens.color.hex.light.base.background)).toBeGreaterThanOrEqual(7.0);
    expect(contrast(tokens.color.hex.light.secondary['800'], tokens.color.hex.light.base.background)).toBeGreaterThanOrEqual(7.0);
    expect(contrast(tokens.color.hex.light.base.text, tokens.color.hex.light.base.secondary)).toBeGreaterThanOrEqual(7.0);
  });

  test('dark theme approved foreground/background pairings meet WCAG 2.2 AAA (>= 7.0:1)', () => {
    const pairings: Array<[string, string, string, number]> = [
      ['text on background', getCssVar('dark', 'text'), getCssVar('dark', 'background'), 7.0],
      ['text on card', getCssVar('dark', 'text'), getCssVar('dark', 'card'), 7.0],
      ['primary on background', getCssVar('dark', 'primary'), getCssVar('dark', 'background'), 7.0],
      ['primary on card', getCssVar('dark', 'primary'), getCssVar('dark', 'card'), 7.0],
      ['accent on background', getCssVar('dark', 'accent'), getCssVar('dark', 'background'), 7.0],
      ['primary-foreground on primary', getCssVar('dark', 'primary-foreground'), getCssVar('dark', 'primary'), 7.0],
      ['accent-foreground on accent', getCssVar('dark', 'accent-foreground'), getCssVar('dark', 'accent'), 7.0],
      ['secondary on background', getCssVar('dark', 'secondary'), getCssVar('dark', 'background'), 7.0],
      ['secondary on card', getCssVar('dark', 'secondary'), getCssVar('dark', 'card'), 7.0],
      ['secondary-foreground on secondary', getCssVar('dark', 'secondary-foreground'), getCssVar('dark', 'secondary'), 7.0],
      ['secondary-300 on secondary-950', getCssVar('dark', 'secondary-300'), getCssVar('dark', 'secondary-950'), 7.0],
      ['muted-foreground on background', getCssVar('dark', 'muted-foreground'), getCssVar('dark', 'background'), 7.0],
      ['muted-foreground on card', getCssVar('dark', 'muted-foreground'), getCssVar('dark', 'card'), 7.0],
      ['muted-foreground on muted', getCssVar('dark', 'muted-foreground'), getCssVar('dark', 'muted'), 7.0],
      ['primary on primary-950', getCssVar('dark', 'primary'), getCssVar('dark', 'primary-950'), 7.0],
      ['primary-200 on primary-900', getCssVar('dark', 'primary-200'), getCssVar('dark', 'primary-900'), 7.0],
      ['success on background', getCssVar('dark', 'success'), getCssVar('dark', 'background'), 7.0],
      ['success on card', getCssVar('dark', 'success'), getCssVar('dark', 'card'), 7.0],
      ['success-foreground on success', getCssVar('dark', 'success-foreground'), getCssVar('dark', 'success'), 7.0],
      ['warning on background', getCssVar('dark', 'warning'), getCssVar('dark', 'background'), 7.0],
      ['warning on card', getCssVar('dark', 'warning'), getCssVar('dark', 'card'), 7.0],
      ['warning-foreground on warning', getCssVar('dark', 'warning-foreground'), getCssVar('dark', 'warning'), 7.0],
      ['destructive on background', getCssVar('dark', 'destructive'), getCssVar('dark', 'background'), 7.0],
      ['destructive on card', getCssVar('dark', 'destructive'), getCssVar('dark', 'card'), 7.0],
      ['destructive-foreground on destructive', getCssVar('dark', 'destructive-foreground'), getCssVar('dark', 'destructive'), 7.0],
      ['info on background', getCssVar('dark', 'info'), getCssVar('dark', 'background'), 7.0],
      ['info on card', getCssVar('dark', 'info'), getCssVar('dark', 'card'), 7.0],
      ['info-foreground on info', getCssVar('dark', 'info-foreground'), getCssVar('dark', 'info'), 7.0],
    ];

    for (const [label, fg, bg, min] of pairings) {
      const ratio = contrast(fg, bg);
      console.log(`dark  | ${label.padEnd(42)} | ${ratio.toFixed(2)}:1`);
      expect(ratio, `dark: ${label}`).toBeGreaterThanOrEqual(min);
    }

    // Verify HEX values match the same AAA guarantees
    expect(contrast(tokens.color.hex.dark.base.text, tokens.color.hex.dark.base.background)).toBeGreaterThanOrEqual(7.0);
    expect(contrast(tokens.color.hex.dark.base.primary, tokens.color.hex.dark.base.background)).toBeGreaterThanOrEqual(7.0);
    expect(contrast(tokens.color.hex.dark.base.secondary, tokens.color.hex.dark.base.background)).toBeGreaterThanOrEqual(7.0);
    expect(contrast(tokens.color.hex.dark.base.background, tokens.color.hex.dark.base.secondary)).toBeGreaterThanOrEqual(7.0);
  });
});
