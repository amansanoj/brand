import { DownloadSimple } from "@phosphor-icons/react";
import { BrandLogo } from "@/components/BrandLogo";
import {
  DoDontComparison,
  SpecimenCanvas,
  SpecimenFigure,
} from "@/components/specimens/ui";

export function LogoSpecimens() {
  return (
    <div className="not-prose my-6 space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div className="flex flex-col overflow-hidden rounded-xl border border-fd-border bg-fd-card/40">
          <div className="p-3.5">
            <SpecimenCanvas theme="light" className="flex h-28 items-center justify-center">
              <BrandLogo className="h-12 w-auto text-[#263450]" />
            </SpecimenCanvas>
          </div>
          <div className="mt-auto flex items-baseline justify-between border-t border-fd-border px-4 py-2.5 text-xs">
            <span className="font-medium text-fd-foreground">Light Surface</span>
            <span className="font-mono text-fd-muted-foreground">#263450</span>
          </div>
        </div>

        <div className="flex flex-col overflow-hidden rounded-xl border border-fd-border bg-fd-card/40">
          <div className="p-3.5">
            <SpecimenCanvas theme="dark" className="flex h-28 items-center justify-center">
              <BrandLogo className="h-12 w-auto text-[#afbdd9]" />
            </SpecimenCanvas>
          </div>
          <div className="mt-auto flex items-baseline justify-between border-t border-fd-border px-4 py-2.5 text-xs">
            <span className="font-medium text-fd-foreground">Dark Surface</span>
            <span className="font-mono text-fd-muted-foreground">#afbdd9</span>
          </div>
        </div>

        <div className="flex flex-col overflow-hidden rounded-xl border border-fd-border bg-fd-card/40 sm:col-span-2 lg:col-span-1">
          <div className="p-3.5">
            <div className="flex h-28 items-center justify-center gap-6 rounded-lg border border-fd-border bg-fd-background text-fd-foreground">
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
          </div>
          <div className="mt-auto flex items-baseline justify-between border-t border-fd-border px-4 py-2.5 text-xs">
            <span className="font-medium text-fd-foreground">Favicon &amp; Small Scale</span>
            <span className="font-mono text-fd-muted-foreground">currentColor</span>
          </div>
        </div>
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
      <DoDontComparison
        doItem={{
          title: "Primary blue on light canvas",
          description:
            "Use --primary (#263450) on #fafafa light surfaces for 11.91:1 AAA contrast and crisp monogram legibility.",
          metric: "11.91:1 AAA",
          canvasTheme: "light",
          preview: <BrandLogo className="h-9 w-auto text-[#263450]" />,
        }}
        dontItem={{
          title: "Low-contrast gold on light canvas",
          description:
            "Never render the AS monogram in raw --secondary (#f0a133) on #fafafa; 2.04:1 contrast fails non-text UI boundaries.",
          metric: "2.04:1 Fail",
          canvasTheme: "light",
          preview: <BrandLogo className="h-9 w-auto text-[#f0a133]" />,
        }}
      />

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
            className="inline-flex items-center gap-2 rounded-md border border-fd-border bg-fd-background px-3 py-2 text-xs font-medium text-fd-foreground transition-colors duration-150 hover:border-fd-primary focus-visible:outline-2 focus-visible:outline-fd-ring"
          >
            <DownloadSimple size={14} weight="regular" className="text-fd-primary" aria-hidden="true" />
            <span>{item.label}</span>
          </a>
        ))}
      </div>
    </div>
  );
}
