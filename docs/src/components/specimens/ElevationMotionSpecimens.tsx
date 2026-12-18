import { useEffect, useState } from "react";
import { ArrowCounterClockwise, CaretDown } from "@phosphor-icons/react";
import { tokens } from "@/lib/tokens";
import { copyToClipboard } from "@/lib/clipboard";
import {
  SegmentedControl,
  SpecimenFigure,
} from "@/components/specimens/ui";

const SHADOW_THEMES = [
  { value: "light", label: "Light surface" },
  { value: "dark", label: "Dark surface" },
] as const;

export function ElevationMotionSpecimens({
  section = "all",
}: {
  section?: "all" | "elevation" | "motion";
} = {}) {
  const [shadowTheme, setShadowTheme] = useState<"light" | "dark">("light");
  const [replaying, setReplaying] = useState(false);
  const [disclosureOpen, setDisclosureOpen] = useState(false);
  const [overlayOpen, setOverlayOpen] = useState(false);

  const showElevation = section === "all" || section === "elevation";
  const showMotion = section === "all" || section === "motion";

  useEffect(() => {
    const syncTheme = () => {
      setShadowTheme(document.documentElement.classList.contains("dark") ? "dark" : "light");
    };
    syncTheme();
    const obs = new MutationObserver(syncTheme);
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    return () => obs.disconnect();
  }, []);

  if (!tokens?.shadow || !tokens?.transition) {
    return null;
  }

  return (
    <div className="not-prose my-6 space-y-8">
      {/* Shadow Elevation Gallery */}
      {showElevation && (
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-display text-sm font-semibold text-fd-foreground">
            Elevation Shadows (shadow.*)
          </h3>
          <SegmentedControl
            ariaLabel="Shadow preview surface"
            options={SHADOW_THEMES}
            value={shadowTheme}
            onChange={setShadowTheme}
          />
        </div>

        <SpecimenFigure
          themeOverride={shadowTheme}
          code="box-shadow: 0 4px 12px rgba(0,0,0,0.10); /* shadow.md */"
        >
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {Object.entries(tokens.shadow).map(([key, value]) => (
              <button
                key={key}
                type="button"
                onClick={(e) => copyToClipboard(value, e.currentTarget)}
                className="flex h-24 flex-col items-start justify-between rounded-lg p-4 text-left ring-1 ring-inset transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-fd-ring"
                style={{
                  backgroundColor: shadowTheme === "dark" ? "#141414" : "#ffffff",
                  color: shadowTheme === "dark" ? "#e6e6e6" : "#1a1a1a",
                  boxShadow: value,
                  borderColor: shadowTheme === "dark" ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.06)",
                }}
                title={`Copy shadow.${key}: ${value}`}
              >
                <span className="font-mono text-xs font-semibold">shadow.{key}</span>
                <span className="font-mono text-[11px] opacity-60">Click to copy</span>
              </button>
            ))}
          </div>
        </SpecimenFigure>
      </section>
      )}

      {/* Motion & Real Interface Interactions */}
      {showMotion && (
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-display text-sm font-semibold text-fd-foreground">
            Duration &amp; Easing Comparison (transition.*)
          </h3>
          <button
            type="button"
            onClick={() => setReplaying((prev) => !prev)}
            className="inline-flex items-center gap-1.5 rounded-md border border-fd-border bg-fd-background px-2.5 py-1 text-xs font-medium text-fd-foreground transition-colors duration-150 hover:border-fd-primary/50 focus-visible:outline-2 focus-visible:outline-fd-ring"
          >
            <ArrowCounterClockwise size={12} weight="regular" aria-hidden="true" />
            {replaying ? "Reset" : "Play"}
          </button>
        </div>

        <SpecimenFigure
          code={`transition: transform ${tokens.transition.fast};`}
          stageClassName="space-y-5"
        >
          {/* Side-by-side identical travel distance tracks */}
          <div className="space-y-3">
            {Object.entries(tokens.transition).map(([key, value]) => (
              <div
                key={key}
                className="flex flex-col gap-2 rounded-lg border border-fd-border/70 p-3 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex items-baseline gap-2.5 font-mono text-xs">
                  <span className="font-semibold text-fd-foreground">transition.{key}</span>
                  <span className="text-fd-muted-foreground">{value}</span>
                </div>
                <div className="relative h-7 w-full overflow-hidden rounded-md bg-fd-muted p-1 sm:w-56">
                  <div
                    className="h-full w-6 rounded-sm bg-[var(--primary)]"
                    style={{
                      transition: `transform ${value}`,
                      transform: replaying ? "translateX(160px)" : "translateX(0px)",
                    }}
                  />
                </div>
              </div>
            ))}
          </div>

          {/* Realistic Interface Interactions */}
          <div className="grid gap-3 border-t border-fd-border/60 pt-4 sm:grid-cols-2">
            <div>
              <button
                type="button"
                aria-expanded={disclosureOpen}
                onClick={() => setDisclosureOpen((o) => !o)}
                className="flex w-full items-center justify-between rounded-lg border border-fd-border bg-fd-background px-3.5 py-2.5 text-left text-xs font-medium text-fd-foreground transition-colors duration-150 hover:border-fd-primary/50 focus-visible:outline-2 focus-visible:outline-fd-ring"
              >
                <span>Disclosure ({tokens.transition.normal})</span>
                <CaretDown
                  size={16}
                  weight="regular"
                  aria-hidden="true"
                  className={`h-4 w-4 text-fd-muted-foreground transition-transform duration-250 ease-in-out ${
                    disclosureOpen ? "rotate-180" : ""
                  }`}
                />
              </button>
              {disclosureOpen && (
                <div className="mt-2 rounded-lg border border-fd-border/70 bg-fd-muted/40 px-3.5 py-2.5 text-xs text-fd-muted-foreground">
                  Transitions collapse to 0.01ms under <code className="font-mono">prefers-reduced-motion: reduce</code>.
                </div>
              )}
            </div>

            <div className="relative">
              <button
                type="button"
                aria-expanded={overlayOpen}
                onClick={() => setOverlayOpen((o) => !o)}
                className="flex w-full items-center justify-between rounded-lg border border-fd-border bg-fd-background px-3.5 py-2.5 text-left text-xs font-medium text-fd-foreground transition-colors duration-150 hover:border-fd-primary/50 focus-visible:outline-2 focus-visible:outline-fd-ring"
              >
                <span>Overlay popover ({tokens.transition.fast})</span>
                <span className="font-mono text-[11px] text-fd-muted-foreground">
                  {overlayOpen ? "Open" : "Closed"}
                </span>
              </button>
              {overlayOpen && (
                <div className="mt-2 rounded-lg border border-fd-border bg-fd-popover p-3 text-xs text-fd-popover-foreground shadow-md">
                  Floating overlays use <code className="font-mono">zIndex.overlay</code> and <code className="font-mono">shadow.md</code>.
                </div>
              )}
            </div>
          </div>
        </SpecimenFigure>
      </section>
      )}
    </div>
  );
}
