import { BrandLogo } from "@/components/BrandLogo";
import { tokens } from "@/lib/tokens";
import { SpecimenFigure } from "@/components/specimens/ui";

export function BrandSnapshot() {
  const light = tokens.color.hex.light.base;
  const dark = tokens.color.hex.dark.base;

  return (
    <SpecimenFigure stageClassName="grid gap-5 md:grid-cols-3 md:items-center">
      {/* Monogram */}
      <div className="flex items-center gap-3.5">
        <div className="flex h-11 w-14 shrink-0 items-center justify-center rounded-lg border border-fd-border bg-fd-muted/40 text-fd-primary">
          <BrandLogo className="h-5 w-auto" />
        </div>
        <div className="min-w-0">
          <div className="font-display text-sm font-semibold text-fd-foreground">
            AS Monogram
          </div>
          <div className="text-xs tabular-nums text-fd-muted-foreground">
            300:167 SVG
          </div>
        </div>
      </div>

      {/* Core Brand Swatches & 80:20 Chromatic Ratio */}
      <div className="space-y-2">
        <div
          className="flex h-2 w-full overflow-hidden rounded-full ring-1 ring-inset ring-black/10 dark:ring-white/15"
          role="img"
          aria-label="80 percent primary blue to 20 percent secondary gold brand distribution"
        >
          <span
            className="h-full w-[80%]"
            style={{ backgroundColor: light.primary }}
          />
          <span
            className="h-full w-[20%]"
            style={{ backgroundColor: light.secondary }}
          />
        </div>
        <div className="flex items-center gap-2">
          <span
            className="h-5 w-5 rounded-md ring-1 ring-inset ring-black/15 dark:ring-white/20"
            style={{ backgroundColor: light.primary }}
            title={`Light primary ${light.primary}`}
          />
          <span
            className="h-5 w-5 rounded-md ring-1 ring-inset ring-black/15 dark:ring-white/20"
            style={{ backgroundColor: dark.primary }}
            title={`Dark primary ${dark.primary}`}
          />
          <span
            className="h-5 w-5 rounded-md ring-1 ring-inset ring-black/15 dark:ring-white/20"
            style={{ backgroundColor: light.secondary }}
            title={`Secondary gold ${light.secondary}`}
          />
          <span
            className="h-5 w-5 rounded-md ring-1 ring-inset ring-black/15 dark:ring-white/20"
            style={{ backgroundColor: light.background }}
            title={`Light background ${light.background}`}
          />
          <span
            className="h-5 w-5 rounded-md ring-1 ring-inset ring-black/15 dark:ring-white/20"
            style={{ backgroundColor: dark.background }}
            title={`Dark background ${dark.background}`}
          />
        </div>
        <div className="text-xs tabular-nums text-fd-muted-foreground">
          80:20 Blue &amp; Gold · 4 families
        </div>
      </div>

      {/* Typefaces */}
      <div className="space-y-0.5">
        <div
          className="text-sm font-semibold text-fd-foreground"
          style={{ fontFamily: tokens.typography.family.display }}
        >
          Instrument Sans
        </div>
        <div className="flex flex-wrap items-baseline gap-x-2.5 text-xs text-fd-muted-foreground">
          <span style={{ fontFamily: tokens.typography.family.body }}>Geist</span>
          <span>·</span>
          <span className="font-mono text-[11px]">Geist Mono</span>
        </div>
      </div>
    </SpecimenFigure>
  );
}
