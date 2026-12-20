import { useState } from "react";
import { DownloadSimple } from "@phosphor-icons/react";
import {
  DoDontComparison,
  SegmentedControl,
  SpecimenFigure,
} from "@/components/specimens/ui";

const PRODUCTS = [
  { slug: "brand", name: "Brand", lines: "1 line", note: "Short single word" },
  { slug: "og-studio", name: "OG Studio", lines: "2 lines", note: "Multiword product name" },
  { slug: "portfolio", name: "Portfolio", lines: "1 line", note: "Longer single word (790 / 816px)" },
  { slug: "big-bad-barry", name: "Big Bad Barry", lines: "2 lines", note: "Balanced multiline + descender" },
] as const;

const THEME_OPTIONS = [
  { value: "dark", label: "Dark (default)" },
  { value: "light", label: "Light" },
] as const;

const GUIDE_OPTIONS = [
  { value: "grid", label: "Shared grid" },
  { value: "maskable", label: "80% maskable circle" },
] as const;

export function AppIconSpecimens() {
  const [downloadTheme, setDownloadTheme] = useState<"dark" | "light">("dark");
  const [guideMode, setGuideMode] = useState<"grid" | "maskable">("grid");

  // Editorial Signature Grid (1:2:2) line box coordinates on 1024 × 1024 master
  const lineH = 208 * 1.04; // 216.32
  const line2Top = 1024 - 104 - lineH; // 703.68
  const line1Top = line2Top - lineH; // 487.36
  const baselineOffset = (lineH - 208) / 2 + 208 * 0.8;
  const bl1 = line1Top + baselineOffset;
  const bl2 = line2Top + baselineOffset;

  return (
    <div className="not-prose my-6 space-y-8">
      {/* 1. Comparative Family Grid (4 columns × 8 rows) */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="font-display text-sm font-semibold text-fd-foreground">
            Comparative product family grid
          </h2>
          <span className="font-mono text-[11px] tabular-nums text-fd-muted-foreground">
            Shared 1:2:2 grid · 208px Instrument Sans 600
          </span>
        </div>

        <div className="overflow-x-auto rounded-xl border border-fd-border bg-fd-card/40">
          <table className="w-full min-w-[560px] border-collapse text-center text-xs">
            <thead>
              <tr className="border-b border-fd-border bg-fd-muted/50">
                <th className="px-3.5 py-2.5 text-left font-medium text-fd-muted-foreground">
                  Variant
                </th>
                {PRODUCTS.map((p) => (
                  <th key={p.slug} className="px-2.5 py-2.5 font-display text-xs font-semibold text-fd-foreground">
                    {p.name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-fd-border/70 bg-fd-background">
              {(
                [
                  {
                    label: "Dark standard",
                    render: (slug: string) => (
                      <img
                        src={`/icons/${slug}-dark-512.png`}
                        alt={`${slug} dark standard icon`}
                        width={92}
                        height={92}
                        className="mx-auto block h-[92px] w-[92px] border border-fd-border/40"
                        loading="lazy"
                      />
                    ),
                  },
                  {
                    label: "Light standard",
                    render: (slug: string) => (
                      <img
                        src={`/icons/${slug}-light-512.png`}
                        alt={`${slug} light standard icon`}
                        width={92}
                        height={92}
                        className="mx-auto block h-[92px] w-[92px] border border-fd-border/70"
                        loading="lazy"
                      />
                    ),
                  },
                  {
                    label: "Dark rounded preview*",
                    render: (slug: string) => (
                      <img
                        src={`/icons/${slug}-dark-512.png`}
                        alt={`${slug} dark rounded preview`}
                        width={92}
                        height={92}
                        className="mx-auto block h-[92px] w-[92px] rounded-[20.6px] ring-1 ring-black/15 dark:ring-white/15"
                        loading="lazy"
                      />
                    ),
                  },
                  {
                    label: "Light rounded preview*",
                    render: (slug: string) => (
                      <img
                        src={`/icons/${slug}-light-512.png`}
                        alt={`${slug} light rounded preview`}
                        width={92}
                        height={92}
                        className="mx-auto block h-[92px] w-[92px] rounded-[20.6px] ring-1 ring-black/10 dark:ring-white/10"
                        loading="lazy"
                      />
                    ),
                  },
                  {
                    label: "Dark maskable (80% circle)",
                    render: (slug: string) => (
                      <div className="mx-auto h-[92px] w-[92px] overflow-hidden rounded-full ring-1 ring-black/15 dark:ring-white/15">
                        <img
                          src={`/icons/${slug}-dark-maskable-512.png`}
                          alt={`${slug} dark maskable circular preview`}
                          width={92}
                          height={92}
                          className="block h-full w-full"
                          loading="lazy"
                        />
                      </div>
                    ),
                  },
                  {
                    label: "Light maskable (80% circle)",
                    render: (slug: string) => (
                      <div className="mx-auto h-[92px] w-[92px] overflow-hidden rounded-full ring-1 ring-black/10 dark:ring-white/10">
                        <img
                          src={`/icons/${slug}-light-maskable-512.png`}
                          alt={`${slug} light maskable circular preview`}
                          width={92}
                          height={92}
                          className="block h-full w-full"
                          loading="lazy"
                        />
                      </div>
                    ),
                  },
                  {
                    label: "Actual 60px (dark / light)",
                    render: (slug: string) => (
                      <div className="inline-flex items-center gap-1.5">
                        <img
                          src={`/icons/${slug}-dark-192.png`}
                          alt={`${slug} dark 60px`}
                          width={60}
                          height={60}
                          className="block h-[60px] w-[60px] rounded-[13.4px] ring-1 ring-black/15 dark:ring-white/15"
                          loading="lazy"
                        />
                        <img
                          src={`/icons/${slug}-light-192.png`}
                          alt={`${slug} light 60px`}
                          width={60}
                          height={60}
                          className="block h-[60px] w-[60px] rounded-[13.4px] ring-1 ring-black/10 dark:ring-white/10"
                          loading="lazy"
                        />
                      </div>
                    ),
                  },
                  {
                    label: "Actual 48px (dark / light)",
                    render: (slug: string) => (
                      <div className="inline-flex items-center gap-1.5">
                        <img
                          src={`/icons/${slug}-dark-192.png`}
                          alt={`${slug} dark 48px`}
                          width={48}
                          height={48}
                          className="block h-12 w-12 rounded-[10.7px] ring-1 ring-black/15 dark:ring-white/15"
                          loading="lazy"
                        />
                        <img
                          src={`/icons/${slug}-light-192.png`}
                          alt={`${slug} light 48px`}
                          width={48}
                          height={48}
                          className="block h-12 w-12 rounded-[10.7px] ring-1 ring-black/10 dark:ring-white/10"
                          loading="lazy"
                        />
                      </div>
                    ),
                  },
                ]
              ).map((r) => (
                <tr key={r.label}>
                  <td className="whitespace-nowrap px-3.5 py-2.5 text-left text-[11px] font-medium text-fd-muted-foreground">
                    {r.label}
                  </td>
                  {PRODUCTS.map((p) => (
                    <td key={p.slug} className="px-2.5 py-2.5">
                      {r.render(p.slug)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-[11px] text-fd-muted-foreground">
          *Rounded previews are illustrative approximations of home screen corners, not an official Apple masking specification. Production assets remain full-bleed opaque squares.
        </p>
      </section>

      {/* 2. Annotated Shared-Baseline Construction Diagram */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-sm font-semibold text-fd-foreground">
            Annotated construction diagram (1:2:2)
          </h2>
          <SegmentedControl
            ariaLabel="Construction overlay"
            options={GUIDE_OPTIONS}
            value={guideMode}
            onChange={setGuideMode}
          />
        </div>

        <SpecimenFigure stageClassName="space-y-4">
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {PRODUCTS.map((p) => (
              <div key={p.slug} className="space-y-1.5 text-center">
                <div className="relative mx-auto aspect-square w-full overflow-hidden border border-fd-border/70">
                  <img
                    src={
                      guideMode === "maskable"
                        ? `/icons/${p.slug}-dark-maskable-512.png`
                        : `/icons/${p.slug}-dark-512.png`
                    }
                    alt={`${p.name} annotated construction`}
                    width={200}
                    height={200}
                    className="block h-full w-full"
                    loading="lazy"
                  />
                  {guideMode === "grid" ? (
                    <svg
                      viewBox="0 0 1024 1024"
                      className="pointer-events-none absolute inset-0 h-full w-full"
                      aria-hidden="true"
                    >
                      {/* Shared 816 × 816 layout box (104px inset) */}
                      <rect
                        x="104"
                        y="104"
                        width="816"
                        height="816"
                        fill="none"
                        stroke="#f0a133"
                        strokeWidth="4"
                        strokeDasharray="16 10"
                      />
                      {/* AS monogram box (208 × 115.79) */}
                      <rect
                        x="104"
                        y="104"
                        width="208"
                        height="115.79"
                        fill="none"
                        stroke="#afbdd9"
                        strokeWidth="3"
                      />
                      {/* Shared Line 1 & Line 2 baselines */}
                      <line
                        x1="0"
                        y1={bl1}
                        x2="1024"
                        y2={bl1}
                        stroke="#f0a133"
                        strokeWidth="3"
                        strokeOpacity="0.65"
                      />
                      <line
                        x1="0"
                        y1={bl2}
                        x2="1024"
                        y2={bl2}
                        stroke="#f0a133"
                        strokeWidth="4"
                      />
                    </svg>
                  ) : (
                    <svg
                      viewBox="0 0 1024 1024"
                      className="pointer-events-none absolute inset-0 h-full w-full"
                      aria-hidden="true"
                    >
                      <circle
                        cx="512"
                        cy="512"
                        r="409.6"
                        fill="none"
                        stroke="#f0a133"
                        strokeWidth="6"
                        strokeDasharray="18 12"
                      />
                      <circle
                        cx="512"
                        cy="512"
                        r="391.5"
                        fill="none"
                        stroke="#afbdd9"
                        strokeWidth="3"
                        strokeDasharray="10 8"
                      />
                    </svg>
                  )}
                </div>
                <div className="font-mono text-[11px] text-fd-muted-foreground">
                  {p.name} · {p.lines}
                </div>
              </div>
            ))}
          </div>

          <dl className="grid grid-cols-2 gap-x-6 gap-y-2 border-t border-fd-border/60 pt-4 text-xs sm:grid-cols-4">
            <div>
              <dt className="text-fd-muted-foreground">Layout inset</dt>
              <dd className="font-mono font-medium tabular-nums text-fd-foreground">104 px (13 × 8)</dd>
            </div>
            <div>
              <dt className="text-fd-muted-foreground">AS monogram (1:2)</dt>
              <dd className="font-mono font-medium tabular-nums text-fd-foreground">208 × 115.8 px</dd>
            </div>
            <div>
              <dt className="text-fd-muted-foreground">Shared title (1:1)</dt>
              <dd className="font-mono font-medium tabular-nums text-fd-foreground">208 px · lh 1.04</dd>
            </div>
            <div>
              <dt className="text-fd-muted-foreground">Maskable transform</dt>
              <dd className="font-mono font-medium tabular-nums text-fd-foreground">0.72 · (+9, -4)</dd>
            </div>
          </dl>
        </SpecimenFigure>
      </section>

      {/* 3. Home Screen Family Preview (64px) */}
      <section className="space-y-3">
        <h2 className="font-display text-sm font-semibold text-fd-foreground">
          Home screen context preview (64px)
        </h2>
        <div className="grid gap-4 md:grid-cols-2">
          <div
            className="rounded-2xl border border-fd-border/60 p-5"
            style={{ background: "linear-gradient(155deg, #1c2331 0%, #0f131b 100%)" }}
          >
            <div className="grid grid-cols-4 gap-3 text-center">
              {PRODUCTS.map((p) => (
                <div key={p.slug} className="flex flex-col items-center gap-1.5">
                  <img
                    src={`/icons/${p.slug}-dark-192.png`}
                    alt={`${p.name} dark home screen icon`}
                    width={64}
                    height={64}
                    className="block h-16 w-16 rounded-[14.3px] shadow-md"
                    loading="lazy"
                  />
                  <span className="truncate text-[11px] font-medium text-[#f4f4f5]">{p.name}</span>
                </div>
              ))}
            </div>
          </div>

          <div
            className="rounded-2xl border border-fd-border/60 p-5"
            style={{ background: "linear-gradient(155deg, #e5e7eb 0%, #cbd5e1 100%)" }}
          >
            <div className="grid grid-cols-4 gap-3 text-center">
              {PRODUCTS.map((p) => (
                <div key={p.slug} className="flex flex-col items-center gap-1.5">
                  <img
                    src={`/icons/${p.slug}-light-192.png`}
                    alt={`${p.name} light home screen icon`}
                    width={64}
                    height={64}
                    className="block h-16 w-16 rounded-[14.3px] shadow-sm"
                    loading="lazy"
                  />
                  <span className="truncate text-[11px] font-medium text-[#18181b]">{p.name}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 4. Asset Downloads */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-sm font-semibold text-fd-foreground">
            Reference asset downloads
          </h2>
          <SegmentedControl
            ariaLabel="Download theme"
            options={THEME_OPTIONS}
            value={downloadTheme}
            onChange={setDownloadTheme}
          />
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          {PRODUCTS.map((p) => (
            <div
              key={p.slug}
              className="flex flex-col gap-2.5 rounded-xl border border-fd-border bg-fd-card/40 p-3.5"
            >
              <div className="flex items-baseline justify-between gap-2">
                <span className="font-display text-sm font-semibold text-fd-foreground">
                  {p.name}
                </span>
                <span className="text-[11px] text-fd-muted-foreground">{p.note}</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {[
                  { label: "SVG", file: `${p.slug}-${downloadTheme}.svg` },
                  { label: "1024", file: `${p.slug}-${downloadTheme}-1024.png` },
                  { label: "512", file: `${p.slug}-${downloadTheme}-512.png` },
                  { label: "192", file: `${p.slug}-${downloadTheme}-192.png` },
                  { label: "180", file: `${p.slug}-${downloadTheme}-180.png` },
                  { label: "Maskable", file: `${p.slug}-${downloadTheme}-maskable-512.png` },
                ].map((dl) => (
                  <a
                    key={dl.file}
                    href={`/icons/${dl.file}`}
                    download={dl.file}
                    className="inline-flex items-center gap-1 rounded-md border border-fd-border bg-fd-background px-2 py-1 font-mono text-[11px] text-fd-foreground transition-colors hover:border-fd-primary/60 focus-visible:outline-2 focus-visible:outline-fd-ring"
                  >
                    <DownloadSimple size={11} weight="regular" className="text-fd-primary" aria-hidden="true" />
                    <span>{dl.label}</span>
                  </a>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 5. Do / Don't Comparison */}
      <DoDontComparison
        doItem={{
          description: "Export full-bleed opaque squares and supply the separate padded maskable asset for circular masks.",
          preview: (
            <div className="flex items-center gap-4">
              <img
                src="/icons/brand-dark-512.png"
                alt="Full-bleed square master"
                width={76}
                height={76}
                className="block h-[76px] w-[76px] border border-fd-border/40"
              />
              <div className="h-[76px] w-[76px] overflow-hidden rounded-full border border-fd-border/40">
                <img
                  src="/icons/brand-dark-maskable-512.png"
                  alt="Properly padded maskable icon"
                  width={76}
                  height={76}
                  className="block h-full w-full"
                />
              </div>
            </div>
          ),
        }}
        dontItem={{
          description: "Never bake rounded corners into masters, resize individual products independently, or use standard unpadded icons as maskable.",
          preview: (
            <div className="flex items-center gap-4">
              <div className="h-[76px] w-[76px] rounded-2xl bg-[#050505] ring-1 ring-dashed ring-[var(--destructive)]">
                <img
                  src="/icons/brand-dark-512.png"
                  alt="Baked rounded corners example"
                  width={76}
                  height={76}
                  className="block h-full w-full rounded-2xl opacity-70"
                />
              </div>
              <div className="h-[76px] w-[76px] overflow-hidden rounded-full ring-2 ring-[var(--destructive)]">
                <img
                  src="/icons/brand-dark-512.png"
                  alt="Unpadded standard icon clipped by circle mask"
                  width={76}
                  height={76}
                  className="block h-full w-full"
                />
              </div>
            </div>
          ),
        }}
      />
    </div>
  );
}
