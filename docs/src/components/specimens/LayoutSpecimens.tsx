import { useState } from "react";
import { tokens } from "@/lib/tokens";
import { copyToClipboard } from "@/lib/clipboard";
import {
  CopyActionButton,
  SegmentedControl,
  SpecimenFigure,
} from "@/components/specimens/ui";

const PADDING_STEPS = [
  { value: "2", label: "spacing.2 (0.5rem)" },
  { value: "4", label: "spacing.4 (1rem)" },
  { value: "6", label: "spacing.6 (1.5rem)" },
  { value: "8", label: "spacing.8 (2rem)" },
] as const;

type PaddingStep = (typeof PADDING_STEPS)[number]["value"];

export function LayoutSpecimens({
  section = "all",
}: {
  section?: "all" | "spacing" | "radius" | "layering";
} = {}) {
  const [padKey, setPadKey] = useState<PaddingStep>("4");
  const [marginKey, setMarginKey] = useState<PaddingStep>("4");
  const [gapKey, setGapKey] = useState<PaddingStep>("4");

  if (!tokens?.spacing || !tokens?.radius || !tokens?.zIndex) {
    return null;
  }

  const padVal = tokens.spacing[padKey];
  const marginVal = tokens.spacing[marginKey];
  const gapVal = tokens.spacing[gapKey];

  const showSpacing = section === "all" || section === "spacing";
  const showRadius = section === "all" || section === "radius";
  const showLayering = section === "all" || section === "layering";

  return (
    <div className="not-prose my-6 space-y-8">
      {/* Padding, Margin & Gap Visual Diagrams */}
      {showSpacing && (
      <div className="grid gap-6 lg:grid-cols-3">
        <section className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-display text-sm font-semibold text-fd-foreground">
              Padding
            </h3>
            <SegmentedControl
              ariaLabel="Padding token"
              options={PADDING_STEPS.map((s) => ({ value: s.value, label: `${s.value}` }))}
              value={padKey}
              onChange={setPadKey}
            />
          </div>
          <SpecimenFigure code={`padding: ${padVal}; /* spacing.${padKey} */`}>
            <div className="flex h-28 items-center justify-center">
              <div
                className="ds-hatch rounded-lg ring-1 ring-inset ring-[var(--primary)]/35 transition-[padding] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)]"
                style={{ padding: padVal }}
              >
                <div className="rounded-md bg-[var(--primary)] px-3 py-1.5 font-mono text-xs font-medium text-[var(--primary-foreground)]">
                  p: {padVal}
                </div>
              </div>
            </div>
          </SpecimenFigure>
        </section>

        <section className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-display text-sm font-semibold text-fd-foreground">
              Margin
            </h3>
            <SegmentedControl
              ariaLabel="Margin token"
              options={PADDING_STEPS.map((s) => ({ value: s.value, label: `${s.value}` }))}
              value={marginKey}
              onChange={setMarginKey}
            />
          </div>
          <SpecimenFigure code={`margin-inline: ${marginVal}; /* spacing.${marginKey} */`}>
            <div className="flex h-28 items-center justify-center">
              <div className="ds-hatch flex items-center rounded-lg p-1 ring-1 ring-inset ring-[var(--primary)]/35">
                <div className="rounded-md bg-fd-muted px-2 py-1.5 font-mono text-[11px] text-fd-muted-foreground">
                  A
                </div>
                <div
                  className="rounded-md bg-[var(--primary)] px-3 py-1.5 font-mono text-xs font-medium text-[var(--primary-foreground)] transition-[margin] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)]"
                  style={{ marginInline: marginVal }}
                >
                  mx: {marginVal}
                </div>
                <div className="rounded-md bg-fd-muted px-2 py-1.5 font-mono text-[11px] text-fd-muted-foreground">
                  B
                </div>
              </div>
            </div>
          </SpecimenFigure>
        </section>

        <section className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-display text-sm font-semibold text-fd-foreground">
              Flex &amp; Grid Gap
            </h3>
            <SegmentedControl
              ariaLabel="Gap token"
              options={PADDING_STEPS.map((s) => ({ value: s.value, label: `${s.value}` }))}
              value={gapKey}
              onChange={setGapKey}
            />
          </div>
          <SpecimenFigure code={`gap: ${gapVal}; /* spacing.${gapKey} */`}>
            <div className="flex h-28 items-center justify-center">
              <div
                className="ds-hatch grid grid-cols-3 rounded-lg p-2 ring-1 ring-inset ring-[var(--primary)]/35 transition-[gap] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)]"
                style={{ gap: gapVal }}
              >
                {["01", "02", "03"].map((n) => (
                  <div
                    key={n}
                    className="flex h-9 w-10 items-center justify-center rounded-md bg-[var(--primary)] font-mono text-xs font-medium text-[var(--primary-foreground)]"
                  >
                    {n}
                  </div>
                ))}
              </div>
            </div>
          </SpecimenFigure>
        </section>
      </div>
      )}

      {/* Border Radius Visual Showcase */}
      {showRadius && (
      <section className="space-y-3">
        <h3 className="font-display text-sm font-semibold text-fd-foreground">
          Border Radius (radius.*)
        </h3>
        <SpecimenFigure code="border-radius: var(--radius); /* 0.5rem (radius.md) */">
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-7">
            {Object.entries(tokens.radius).map(([key, value]) => (
              <button
                key={key}
                type="button"
                onClick={(e) => copyToClipboard(value, e.currentTarget)}
                className="group flex flex-col items-center gap-2 rounded-lg p-2 text-center transition-colors hover:bg-fd-muted/60 focus-visible:outline-2 focus-visible:outline-fd-ring"
                title={`Copy ${value}`}
              >
                <div
                  className="h-14 w-14 bg-[var(--primary)]"
                  style={{ borderRadius: value }}
                />
                <div>
                  <div className="font-mono text-xs font-medium text-fd-foreground">
                    {key}
                  </div>
                  <div className="font-mono text-[11px] tabular-nums text-fd-muted-foreground">
                    {value}
                  </div>
                </div>
              </button>
            ))}
          </div>
        </SpecimenFigure>
      </section>
      )}

      {/* Z-Index Layering Visual Stack & Breakpoints */}
      {showLayering && (
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="space-y-3">
          <h3 className="font-display text-sm font-semibold text-fd-foreground">
            Layering Stack (zIndex.*)
          </h3>
          <SpecimenFigure>
            <div className="relative flex h-44 items-center justify-center">
              {Object.entries(tokens.zIndex).map(([key, value], idx) => {
                const offset = (idx - 2) * 26;
                return (
                  <div
                    key={key}
                    className="absolute flex h-14 w-28 flex-col items-center justify-center rounded-lg border border-fd-border bg-fd-background px-2 font-mono text-xs shadow-sm"
                    style={{
                      zIndex: idx + 1,
                      transform: `translate(${offset}px, ${-offset * 0.45}px)`,
                    }}
                  >
                    <span className="font-semibold text-fd-foreground">{key}</span>
                    <span className="text-[11px] tabular-nums text-fd-muted-foreground">
                      z: {value}
                    </span>
                  </div>
                );
              })}
            </div>
          </SpecimenFigure>
        </section>

        <section className="space-y-3">
          <h3 className="font-display text-sm font-semibold text-fd-foreground">
            Breakpoints (breakpoint.*)
          </h3>
          <div className="overflow-hidden rounded-xl border border-fd-border">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-fd-border bg-fd-muted/60 font-mono text-fd-muted-foreground">
                  <th className="px-3.5 py-2.5 font-medium">Token</th>
                  <th className="px-3.5 py-2.5 font-medium">Min Width</th>
                  <th className="px-3.5 py-2.5 text-right font-medium">Copy</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-fd-border bg-fd-background">
                {Object.entries(tokens.breakpoint).map(([key, value]) => (
                  <tr key={key}>
                    <td className="px-3.5 py-2.5 font-mono text-fd-foreground">
                      breakpoint.{key}
                    </td>
                    <td className="px-3.5 py-2.5 font-mono tabular-nums text-fd-muted-foreground">
                      {value}
                    </td>
                    <td className="px-3.5 py-2 text-right">
                      <CopyActionButton value={value} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
      )}

      {/* Complete Spacing Scale */}
      {showSpacing && (
      <section className="space-y-3">
        <h3 className="font-display text-sm font-semibold text-fd-foreground">
          Canonical Spacing Scale (spacing.*)
        </h3>
        <div className="overflow-x-auto rounded-xl border border-fd-border">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-fd-border bg-fd-muted/60 font-mono text-fd-muted-foreground">
                <th className="px-3.5 py-2.5 font-medium">Token</th>
                <th className="px-3.5 py-2.5 font-medium">Value</th>
                <th className="px-3.5 py-2.5 font-medium">Preview</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-fd-border bg-fd-background">
              {Object.entries(tokens.spacing).map(([key, value]) => (
                <tr key={key}>
                  <td className="whitespace-nowrap px-3.5 py-2 font-mono text-fd-foreground">
                    spacing.{key}
                  </td>
                  <td className="whitespace-nowrap px-3.5 py-2 font-mono tabular-nums text-fd-muted-foreground">
                    {value}
                  </td>
                  <td className="w-full px-3.5 py-2">
                    <div
                      className="h-2.5 rounded-xs bg-[var(--primary)]"
                      style={{ width: value }}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      )}
    </div>
  );
}
