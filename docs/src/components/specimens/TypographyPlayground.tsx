import { useState } from "react";
import { ArrowCounterClockwise } from "@phosphor-icons/react";
import { getAllExplorerTokens, tokens } from "@/lib/tokens";
import {
  CopyActionButton,
  SegmentedControl,
  SpecimenFigure,
  SpecimenSlider,
} from "@/components/specimens/ui";

type FontKey = "display" | "body" | "mono";

const FONT_OPTIONS = [
  { value: "display", label: "Instrument Sans" },
  { value: "body", label: "Geist" },
  { value: "mono", label: "Geist Mono" },
] as const;

const FONT_META: Record<
  FontKey,
  {
    name: string;
    role: string;
    stack: string;
    cssVar: string;
    defaults: { size: number; weight: number; lineHeight: number; tracking: number };
  }
> = {
  display: {
    name: "Instrument Sans",
    role: "Headings & display",
    stack: tokens.typography.family.display,
    cssVar: "var(--font-display)",
    defaults: { size: 30, weight: 600, lineHeight: 1.2, tracking: -0.03 },
  },
  body: {
    name: "Geist",
    role: "Body & UI controls",
    stack: tokens.typography.family.body,
    cssVar: "var(--font-body)",
    defaults: { size: 16, weight: 400, lineHeight: 1.5, tracking: 0 },
  },
  mono: {
    name: "Geist Mono",
    role: "Code & tabular values",
    stack: tokens.typography.family.mono,
    cssVar: "var(--font-mono)",
    defaults: { size: 14, weight: 400, lineHeight: 1.5, tracking: 0 },
  },
};

export function TypographyPlayground() {
  const totalTokenCount = getAllExplorerTokens().length;
  const [family, setFamily] = useState<FontKey>("display");
  const [sizePx, setSizePx] = useState(30);
  const [weight, setWeight] = useState(600);
  const [lineHeight, setLineHeight] = useState(1.2);
  const [tracking, setTracking] = useState(-0.03);
  const [sample, setSample] = useState(
    "Sphinx of black quartz, judge my vow. 0123456789.",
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
                className="inline-flex items-center gap-1 rounded-md border border-fd-border bg-fd-background px-2 py-1 text-xs font-medium text-fd-foreground transition-colors duration-150 hover:border-fd-primary/50"
              >
                <ArrowCounterClockwise size={12} weight="regular" aria-hidden="true" />
                Reset
              </button>
            )}
          </div>
        </div>

        <SpecimenFigure code={cssSnippet} stageClassName="space-y-5">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <SpecimenSlider
              label="Size"
              valueDisplay={`${sizePx}px`}
              min={12}
              max={60}
              value={sizePx}
              onChange={setSizePx}
            />
            <SpecimenSlider
              label="Weight"
              valueDisplay={String(weight)}
              min={400}
              max={700}
              step={100}
              value={weight}
              onChange={setWeight}
            />
            <SpecimenSlider
              label="Line height"
              valueDisplay={lineHeight.toFixed(2)}
              min={1.0}
              max={2.0}
              step={0.05}
              value={lineHeight}
              onChange={setLineHeight}
            />
            <SpecimenSlider
              label="Tracking"
              valueDisplay={`${tracking.toFixed(2)}em`}
              min={-0.05}
              max={0.12}
              step={0.01}
              value={tracking}
              onChange={setTracking}
            />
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

      {/* Typeface Comparison */}
      <section className="space-y-2">
        <h3 className="font-display text-sm font-semibold text-fd-foreground">
          Typeface comparison
        </h3>
        <SpecimenFigure stageClassName="divide-y divide-fd-border/60 p-0 sm:p-0">
          {(Object.keys(FONT_META) as FontKey[]).map((key) => {
            const item = FONT_META[key];
            return (
              <div key={key} className="space-y-1.5 px-4 py-4 sm:px-6">
                <div className="flex flex-wrap items-baseline justify-between gap-2 font-mono text-[11px] text-fd-muted-foreground">
                  <span>{item.cssVar}: {item.name}</span>
                  <span>{item.role}</span>
                </div>
                <p
                  className="text-lg text-fd-foreground"
                  style={{ fontFamily: item.stack }}
                >
                  Design tokens align typography across {totalTokenCount} canonical definitions: 0123456789.
                </p>
              </div>
            );
          })}
        </SpecimenFigure>
      </section>

      {/* Realistic Editorial & Interface Hierarchy */}
      <section className="space-y-2">
        <h3 className="font-display text-sm font-semibold text-fd-foreground">
          Editorial and interface hierarchy
        </h3>
        <SpecimenFigure stageClassName="space-y-4">
          <div className="space-y-1.5">
            <div
              className="text-xs font-medium uppercase text-fd-muted-foreground"
              style={{
                fontFamily: tokens.typography.family.body,
                letterSpacing: tokens.typography.letterSpacing.wider,
              }}
            >
              Release note
            </div>
            <h4
              className="text-2xl font-semibold text-fd-foreground"
              style={{
                fontFamily: tokens.typography.family.display,
                lineHeight: tokens.typography.lineHeight.tight,
                letterSpacing: tokens.typography.letterSpacing.tight,
              }}
            >
              Two brand colors, zero token aliasing
            </h4>
            <p
              className="max-w-prose text-base text-fd-muted-foreground"
              style={{
                fontFamily: tokens.typography.family.body,
                lineHeight: tokens.typography.lineHeight.normal,
              }}
            >
              Instrument Sans anchors the headline with tight tracking, while Geist carries body copy at 1rem and 1.5 line height for comfortable reading.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-4 border-t border-fd-border/60 pt-3 font-mono text-xs tabular-nums text-fd-muted-foreground">
            <span>Contrast: 16.67:1 AAA</span>
            <span>·</span>
            <span>Scale: 10 steps</span>
            <span>·</span>
            <span>--font-mono</span>
          </div>
        </SpecimenFigure>
      </section>

      {/* Font Weight & Letter Spacing Comparisons (zero truncation) */}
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
                  className="text-base text-fd-foreground"
                  style={{ fontFamily: tokens.typography.family.body, fontWeight: val }}
                >
                  Restrained interfaces rely on weight contrast rather than decorative borders.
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
                  className="text-sm font-medium text-fd-foreground"
                  style={{
                    fontFamily: tokens.typography.family.display,
                    letterSpacing: val,
                  }}
                >
                  DESIGN SYSTEM TOKENS &amp; SCALE
                </p>
              </div>
            ))}
          </SpecimenFigure>
        </section>
      </div>

      {/* Line Height Comparison */}
      <section className="space-y-2">
        <h3 className="font-display text-sm font-semibold text-fd-foreground">
          Line height (typography.lineHeight)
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

      {/* Canonical Type Scale — rendered at ACTUAL intended sizes, zero ellipses */}
      <section className="space-y-2">
        <h3 className="font-display text-sm font-semibold text-fd-foreground">
          Canonical type scale (typography.size)
        </h3>
        <SpecimenFigure stageClassName="divide-y divide-fd-border/60 p-0 sm:p-0">
          {Object.entries(tokens.typography.size).map(([name, val]) => (
            <div key={name} className="space-y-2 px-4 py-3.5 sm:px-6">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 font-mono text-xs">
                  <span className="w-20 font-medium text-fd-foreground">size.{name}</span>
                  <span className="tabular-nums text-fd-muted-foreground">{val}</span>
                </div>
                <CopyActionButton value={val} label="Copy" />
              </div>
              <div className="overflow-x-auto pb-1">
                <span
                  className="inline-block whitespace-nowrap font-display font-semibold text-fd-foreground"
                  style={{ fontSize: val, lineHeight: 1.15 }}
                >
                  @amansanoj/brand
                </span>
              </div>
            </div>
          ))}
        </SpecimenFigure>
      </section>
    </div>
  );
}
