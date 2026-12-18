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
        <div className="flex flex-col overflow-hidden rounded-xl border border-fd-border bg-fd-card/50 p-3">
          <SpecimenCanvas theme="light" className="flex h-28 items-center justify-center">
            <BrandLogo className="h-12 w-auto text-[#263450]" />
          </SpecimenCanvas>
          <div className="mt-2.5 flex items-baseline justify-between px-0.5 text-xs">
            <span className="font-medium text-fd-foreground">Light Surface</span>
            <span className="font-mono text-fd-muted-foreground">#263450</span>
          </div>
        </div>

        <div className="flex flex-col overflow-hidden rounded-xl border border-fd-border bg-fd-card/50 p-3">
          <SpecimenCanvas theme="dark" className="flex h-28 items-center justify-center">
            <BrandLogo className="h-12 w-auto text-[#afbdd9]" />
          </SpecimenCanvas>
          <div className="mt-2.5 flex items-baseline justify-between px-0.5 text-xs">
            <span className="font-medium text-fd-foreground">Dark Surface</span>
            <span className="font-mono text-fd-muted-foreground">#afbdd9</span>
          </div>
        </div>

        <div className="flex flex-col overflow-hidden rounded-xl border border-fd-border bg-fd-card/50 p-3 sm:col-span-2 lg:col-span-1">
          <div className="flex h-28 items-center justify-center gap-6 rounded-lg border border-fd-border bg-fd-background text-fd-foreground">
            <div className="flex flex-col items-center gap-1.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-md border border-fd-border bg-fd-background">
                <BrandLogo className="h-4 w-auto" />
              </div>
              <span className="text-[11px] tabular-nums text-fd-muted-foreground">32px</span>
            </div>
            <div className="flex flex-col items-center gap-1.5">
              <div className="flex h-7 w-7 items-center justify-center rounded border border-fd-border bg-fd-background">
                <BrandLogo className="h-2.5 w-auto" />
              </div>
              <span className="text-[11px] tabular-nums text-fd-muted-foreground">16px</span>
            </div>
          </div>
          <div className="mt-2.5 flex items-baseline justify-between px-0.5 text-xs">
            <span className="font-medium text-fd-foreground">Favicon &amp; Small Scale</span>
            <span className="font-mono text-fd-muted-foreground">currentColor</span>
          </div>
        </div>
      </div>

      {/* Clear Space Specification */}
      <SpecimenFigure stageClassName="space-y-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <span className="font-display text-sm font-semibold text-fd-foreground">
            Clear Space Specification
          </span>
          <span className="text-xs text-fd-muted-foreground">
            Minimum 0.5× mark height on all sides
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

      {/* Do / Don't Visual Comparison — matches corporate reference layout */}
      <DoDontComparison
        doItem={{
          description: "Use the approved color and preserve proportions.",
          metric: "11.91:1 AAA",
          canvasTheme: "light",
          preview: <BrandLogo className="h-10 w-auto text-[#263450]" />,
        }}
        dontItem={{
          description: "Use unauthorized, low-contrast color treatments.",
          metric: "2.04:1 Fail",
          canvasStyle: { backgroundColor: "#f0a133", borderColor: "#be750e" },
          preview: <BrandLogo className="h-10 w-auto text-[#fafafa]" />,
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
