import { useState } from "react";
import { RotateCcw } from "lucide-react";
import { tokens } from "@/lib/tokens";
import {
  CopyActionButton,
  SegmentedControl,
  SpecimenFigure,
} from "@/components/specimens/ui";

type FontKey = "display" | "body" | "mono";

const FONT_OPTIONS = [
  { value: "display", label: "Instrument Sans" },
  { value: "body", label: "Geist" },
  { value: "mono", label: "Geist Mono" },
] as const;

const FONT_META: Record<FontKey, { stack: string; cssVar: string; defaults: { size: number; weight: number; lineHeight: number; tracking: number } }> = {
  display: {
    stack: tokens.typography.family.display,
    cssVar: "var(--font-display)",
    defaults: { size: 30, weight: 600, lineHeight: 1.2, tracking: -0.03 },
  },
  body: {
    stack: tokens.typography.family.body,
    cssVar: "var(--font-body)",
    defaults: { size: 16, weight: 400, lineHeight: 1.5, tracking: 0 },
  },
  mono: {
    stack: tokens.typography.family.mono,
    cssVar: "var(--font-mono)",
    defaults: { size: 14, weight: 400, lineHeight: 1.5, tracking: 0 },
  },
};

export function TypographyPlayground() {
  const [family, setFamily] = useState<FontKey>("display");
  const [sizePx, setSizePx] = useState(30);
  const [weight, setWeight] = useState(600);
  const [lineHeight, setLineHeight] = useState(1.2);
  const [tracking, setTracking] = useState(-0.03);
  const [sample, setSample] = useState(
    "The quick brown fox jumps over the lazy dog.",
  );

  if (!tokens?.typography) {
    return (
      <div className="not-prose rounded-lg border border-fd-border p-4 text-sm text-fd-muted-foreground">
        Typography tokens unavailable.
      </div>
    );
  }

  const meta = FONT_META[family];
  const isCanonical =
    sizePx === meta.defaults.size &&
    weight === meta.defaults.weight &&
    Math.abs(lineHeight - meta.defaults.lineHeight) < 0.001 &&
    Math.abs(tracking - meta.defaults.tracking) < 0.001;

  function selectFamily(next: FontKey) {
    setFamily(next);
    const d = FONT_META[next].defaults;
    setSizePx(d.size);
    setWeight(d.weight);
    setLineHeight(d.lineHeight);
    setTracking(d.tracking);
  }

  function resetToCanonical() {
    const d = FONT_META[family].defaults;
    setSizePx(d.size);
    setWeight(d.weight);
    setLineHeight(d.lineHeight);
    setTracking(d.tracking);
  }

  const cssSnippet = `font-family: ${meta.cssVar}; font-size: ${(sizePx / 16).toFixed(3).replace(/\.?0+$/, "")}rem; font-weight: ${weight}; line-height: ${lineHeight}; letter-spacing: ${tracking}em;`;

  return (
    <div className="not-prose my-6 space-y-8">
      {/* Interactive Typography Tool */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <SegmentedControl
            ariaLabel="Font family"
            options={FONT_OPTIONS}
            value={family}
            onChange={selectFamily}
          />
          <div className="flex items-center gap-2">
            <span className="font-mono text-[11px] text-fd-muted-foreground">
              {isCanonical ? "Canonical preset" : "Custom playground"}
            </span>
            {!isCanonical && (
              <button
                type="button"
                onClick={resetToCanonical}
                className="inline-flex items-center gap-1 rounded-md border border-fd-border bg-fd-background px-2 py-1 text-xs font-medium text-fd-foreground transition-colors hover:border-fd-primary/50"
              >
                <RotateCcw className="h-3 w-3" />
                Reset
              </button>
            )}
          </div>
        </div>

        <SpecimenFigure code={cssSnippet} stageClassName="space-y-5">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <label className="space-y-1.5 text-xs text-fd-muted-foreground">
              <span className="flex justify-between font-mono">
                <span>Size</span>
                <span className="tabular-nums text-fd-foreground">{sizePx}px</span>
              </span>
              <input
                type="range"
                min={12}
                max={60}
                value={sizePx}
                onChange={(e) => setSizePx(Number(e.target.value))}
                className="w-full accent-[var(--primary)]"
              />
            </label>

            <label className="space-y-1.5 text-xs text-fd-muted-foreground">
              <span className="flex justify-between font-mono">
                <span>Weight</span>
                <span className="tabular-nums text-fd-foreground">{weight}</span>
              </span>
              <input
                type="range"
                min={400}
                max={700}
                step={100}
                value={weight}
                onChange={(e) => setWeight(Number(e.target.value))}
                className="w-full accent-[var(--primary)]"
              />
            </label>

            <label className="space-y-1.5 text-xs text-fd-muted-foreground">
              <span className="flex justify-between font-mono">
                <span>Line height</span>
                <span className="tabular-nums text-fd-foreground">{lineHeight.toFixed(2)}</span>
              </span>
              <input
                type="range"
                min={1.0}
                max={2.0}
                step={0.05}
                value={lineHeight}
                onChange={(e) => setLineHeight(Number(e.target.value))}
                className="w-full accent-[var(--primary)]"
              />
            </label>

            <label className="space-y-1.5 text-xs text-fd-muted-foreground">
              <span className="flex justify-between font-mono">
                <span>Tracking</span>
                <span className="tabular-nums text-fd-foreground">{tracking.toFixed(2)}em</span>
              </span>
              <input
                type="range"
                min={-0.05}
                max={0.12}
                step={0.01}
                value={tracking}
                onChange={(e) => setTracking(Number(e.target.value))}
                className="w-full accent-[var(--primary)]"
              />
            </label>
          </div>

          <input
            type="text"
            value={sample}
            onChange={(e) => setSample(e.target.value)}
            aria-label="Editable specimen text"
            className="w-full rounded-md border border-fd-border bg-fd-background px-3 py-2 text-xs text-fd-foreground focus-visible:outline-2 focus-visible:outline-fd-ring"
          />

          <div
            className="min-h-[4.5rem] break-words border-t border-fd-border/60 pt-4 text-fd-foreground"
            style={{
              fontFamily: meta.stack,
              fontSize: `${sizePx}px`,
              fontWeight: weight,
              lineHeight,
              letterSpacing: `${tracking}em`,
            }}
          >
            {sample || "Type sample text above"}
          </div>
        </SpecimenFigure>
      </div>

      {/* Font Weight & Letter Spacing Comparisons */}
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="space-y-2">
          <h3 className="font-display text-sm font-semibold text-fd-foreground">
            Weights (typography.weight)
          </h3>
          <SpecimenFigure stageClassName="space-y-4">
            {Object.entries(tokens.typography.weight).map(([name, val]) => (
              <div key={name} className="space-y-0.5">
                <div className="flex justify-between font-mono text-[11px] text-fd-muted-foreground">
                  <span>weight.{name}</span>
                  <span className="tabular-nums">{val}</span>
                </div>
                <p
                  className="truncate text-base text-fd-foreground"
                  style={{ fontFamily: tokens.typography.family.body, fontWeight: val }}
                >
                  The quick brown fox jumps over the lazy dog.
                </p>
              </div>
            ))}
          </SpecimenFigure>
        </section>

        <section className="space-y-2">
          <h3 className="font-display text-sm font-semibold text-fd-foreground">
            Tracking (typography.letterSpacing)
          </h3>
          <SpecimenFigure stageClassName="space-y-4">
            {Object.entries(tokens.typography.letterSpacing).map(([name, val]) => (
              <div key={name} className="space-y-0.5">
                <div className="flex justify-between font-mono text-[11px] text-fd-muted-foreground">
                  <span>letterSpacing.{name}</span>
                  <span className="tabular-nums">{val}</span>
                </div>
                <p
                  className="truncate text-sm font-medium text-fd-foreground"
                  style={{
                    fontFamily: tokens.typography.family.display,
                    letterSpacing: val,
                  }}
                >
                  DESIGN TOKENS &amp; SYSTEM HIERARCHY
                </p>
              </div>
            ))}
          </SpecimenFigure>
        </section>
      </div>

      {/* Line Height Comparison */}
      <section className="space-y-2">
        <h3 className="font-display text-sm font-semibold text-fd-foreground">
          Line Height (typography.lineHeight)
        </h3>
        <SpecimenFigure stageClassName="grid gap-5 md:grid-cols-3">
          {Object.entries(tokens.typography.lineHeight).map(([name, val]) => (
            <div key={name} className="space-y-1.5">
              <div className="flex justify-between font-mono text-[11px] text-fd-muted-foreground">
                <span>lineHeight.{name}</span>
                <span className="tabular-nums">{val}</span>
              </div>
              <p
                className="text-sm text-fd-foreground"
                style={{ fontFamily: tokens.typography.family.body, lineHeight: val }}
              >
                Consistent leading keeps multi-line interface copy scannable without crowding ascenders and descenders.
              </p>
            </div>
          ))}
        </SpecimenFigure>
      </section>

      {/* Canonical Type Scale */}
      <section className="space-y-2">
        <h3 className="font-display text-sm font-semibold text-fd-foreground">
          Canonical Type Scale (typography.size)
        </h3>
        <SpecimenFigure stageClassName="divide-y divide-fd-border/60 p-0 sm:p-0">
          {Object.entries(tokens.typography.size).map(([name, val]) => (
            <div
              key={name}
              className="flex flex-col gap-2 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-6"
            >
              <div className="flex items-center gap-3 font-mono text-xs">
                <span className="w-24 font-medium text-fd-foreground">size.{name}</span>
                <span className="tabular-nums text-fd-muted-foreground">{val}</span>
              </div>
              <div className="flex min-w-0 flex-1 items-center justify-between gap-3 sm:justify-end">
                <span
                  className="truncate font-display font-semibold text-fd-foreground"
                  style={{ fontSize: `min(${val}, 2.25rem)`, lineHeight: 1.2 }}
                >
                  @amansanoj/brand
                </span>
                <CopyActionButton value={val} label="Copy" />
              </div>
            </div>
          ))}
        </SpecimenFigure>
      </section>
    </div>
  );
}
