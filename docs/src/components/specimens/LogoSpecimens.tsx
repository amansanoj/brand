import { Download } from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { SpecimenFigure } from "@/components/specimens/ui";

export function LogoSpecimens() {
  return (
    <div className="not-prose my-6 space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <SpecimenFigure themeOverride="light" className="my-0" stageClassName="flex flex-col justify-between p-5">
          <div className="flex h-24 items-center justify-center text-[#263450]">
            <BrandLogo className="h-12 w-auto" />
          </div>
          <div className="mt-4 flex items-baseline justify-between border-t border-[#cccccc]/60 pt-2.5 text-xs">
            <span className="font-medium text-[#1a1a1a]">Light Surface</span>
            <span className="font-mono text-[#4d4d4d]">#263450</span>
          </div>
        </SpecimenFigure>

        <SpecimenFigure themeOverride="dark" className="my-0" stageClassName="flex flex-col justify-between p-5">
          <div className="flex h-24 items-center justify-center text-[#afbdd9]">
            <BrandLogo className="h-12 w-auto" />
          </div>
          <div className="mt-4 flex items-baseline justify-between border-t border-[#333333] pt-2.5 text-xs">
            <span className="font-medium text-[#e6e6e6]">Dark Surface</span>
            <span className="font-mono text-[#b3b3b3]">#afbdd9</span>
          </div>
        </SpecimenFigure>

        <SpecimenFigure className="my-0 sm:col-span-2 lg:col-span-1" stageClassName="flex flex-col justify-between p-5">
          <div className="flex h-24 items-center justify-center gap-6 text-fd-foreground">
            <div className="flex flex-col items-center gap-1.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-md border border-fd-border bg-fd-background">
                <BrandLogo className="h-4 w-auto" />
              </div>
              <span className="font-mono text-[10px] text-fd-muted-foreground">32px</span>
            </div>
            <div className="flex flex-col items-center gap-1.5">
              <div className="flex h-7 w-7 items-center justify-center rounded border border-fd-border bg-fd-background">
                <BrandLogo className="h-2.5 w-auto" />
              </div>
              <span className="font-mono text-[10px] text-fd-muted-foreground">16px</span>
            </div>
          </div>
          <div className="mt-4 flex items-baseline justify-between border-t border-fd-border pt-2.5 text-xs">
            <span className="font-medium text-fd-foreground">Favicon &amp; Small Scale</span>
            <span className="font-mono text-fd-muted-foreground">currentColor</span>
          </div>
        </SpecimenFigure>
      </div>

      {/* Clear Space with Tailwind-style hatched margin */}
      <SpecimenFigure stageClassName="space-y-3">
        <div className="flex items-baseline justify-between gap-2">
          <span className="font-display text-sm font-semibold text-fd-foreground">
            Clear Space Specification
          </span>
          <span className="font-mono text-xs text-fd-muted-foreground">
            Minimum 0.5x mark height on all sides
          </span>
        </div>
        <div className="flex items-center justify-center rounded-lg border border-fd-border/70 py-8">
          <div className="ds-hatch rounded-md p-6 ring-1 ring-dashed ring-[var(--primary)]/50">
            <div className="rounded-xs bg-fd-background p-1">
              <BrandLogo className="h-12 w-auto text-fd-primary" />
            </div>
          </div>
        </div>
      </SpecimenFigure>

      {/* Do / Don't Visual Comparison */}
      <div className="grid gap-4 sm:grid-cols-2">
        <SpecimenFigure themeOverride="light" className="my-0" stageClassName="space-y-3 p-4">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-[#1b5e3a]">Do — Primary blue on light</span>
            <span className="font-mono text-[11px] text-[#4d4d4d]">11.91:1</span>
          </div>
          <div className="flex h-20 items-center justify-center rounded-md border border-[#cccccc]/60 text-[#263450]">
            <BrandLogo className="h-9 w-auto" />
          </div>
        </SpecimenFigure>

        <SpecimenFigure themeOverride="light" className="my-0" stageClassName="space-y-3 p-4">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-[#9f1d28]">Don&apos;t — Low-contrast gold on light</span>
            <span className="font-mono text-[11px] text-[#4d4d4d]">2.04:1</span>
          </div>
          <div className="flex h-20 items-center justify-center rounded-md border border-[#cccccc]/60 text-[#f0a133]">
            <BrandLogo className="h-9 w-auto" />
          </div>
        </SpecimenFigure>
      </div>

      {/* Downloads */}
      <div className="flex flex-wrap gap-2.5">
        {[
          { label: "AS Monogram (SVG)", href: "/brand/assets/logo.svg", download: "logo.svg" },
          { label: "Canonical Tokens (JSON)", href: "/brand/tokens.json", download: "tokens.json" },
          { label: "CSS Variables (CSS)", href: "/brand/globals.css", download: "globals.css" },
        ].map((item) => (
          <a
            key={item.href}
            href={item.href}
            download={item.download}
            className="inline-flex items-center gap-2 rounded-md border border-fd-border bg-fd-background px-3 py-2 text-xs font-medium text-fd-foreground transition-colors duration-150 hover:border-fd-primary"
          >
            <Download className="h-3.5 w-3.5 text-fd-primary" />
            <span>{item.label}</span>
          </a>
        ))}
      </div>
    </div>
  );
}
