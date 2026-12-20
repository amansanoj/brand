import { useState } from "react";
import { DownloadSimple } from "@phosphor-icons/react";
import {
  DoDontComparison,
  SegmentedControl,
  SpecimenFigure,
} from "@/components/specimens/ui";

const REFERENCES = [
  { slug: "brand", name: "Brand", meta: "272px · 1 line", note: "Short single word" },
  { slug: "og-studio", name: "OG Studio", meta: "272px · 2 lines", note: "Multiword product name" },
  { slug: "portfolio", name: "Portfolio", meta: "200px · 1 line", note: "Longer single word" },
  { slug: "big-bad-barry", name: "Big Bad Barry", meta: "232px · 2 lines", note: "Balanced multiline composition" },
] as const;

const THEME_OPTIONS = [
  { value: "dark", label: "Dark (default)" },
  { value: "light", label: "Light" },
  { value: "compare", label: "Compare" },
] as const;

export function AppIconSpecimens() {
  const [themeView, setThemeView] = useState<"dark" | "light" | "compare">("dark");
  const [showGuides, setShowGuides] = useState(true);
  const [showMaskableGuide, setShowMaskableGuide] = useState(false);

  const activeTheme: "dark" | "light" = themeView === "light" ? "light" : "dark";
  const themes: Array<"dark" | "light"> = themeView === "compare" ? ["dark", "light"] : [activeTheme];

  return (
    <div className="not-prose my-6 space-y-8">
      {/* 1. Reference Products Gallery */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-sm font-semibold text-fd-foreground">
            Reference products
          </h2>
          <SegmentedControl
            ariaLabel="Application icon theme"
            options={THEME_OPTIONS}
            value={themeView}
            onChange={setThemeView}
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {REFERENCES.map((item) => (
            <div
              key={item.slug}
              className="flex flex-col gap-3 rounded-xl border border-fd-border bg-fd-card/50 p-4"
            >
              <div className={`grid gap-3 ${themeView === "compare" ? "grid-cols-2" : "grid-cols-1"}`}>
                {themes.map((t) => (
                  <div
                    key={t}
                    className="flex items-center justify-center rounded-lg border border-fd-border/60 bg-fd-background p-4"
                  >
                    <img
                      src={`/icons/${item.slug}-${t}-512.png`}
                      alt={`${item.name} application icon (${t})`}
                      width={180}
                      height={180}
                      className="block aspect-square w-full max-w-[168px] border border-fd-border/50"
                      loading="lazy"
                    />
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <div>
                  <div className="font-display text-sm font-semibold text-fd-foreground">
                    {item.name}
                  </div>
                  <div className="text-xs text-fd-muted-foreground">{item.note}</div>
                </div>
                <span className="font-mono text-[11px] tabular-nums text-fd-muted-foreground">
                  {item.meta}
                </span>
              </div>

              <div className="flex flex-wrap gap-1.5 border-t border-fd-border/70 pt-2.5">
                {[
                  { label: "SVG", file: `${item.slug}-${activeTheme}.svg` },
                  { label: "1024", file: `${item.slug}-${activeTheme}-1024.png` },
                  { label: "512", file: `${item.slug}-${activeTheme}-512.png` },
                  { label: "192", file: `${item.slug}-${activeTheme}-192.png` },
                  { label: "180", file: `${item.slug}-${activeTheme}-180.png` },
                  { label: "Maskable", file: `${item.slug}-${activeTheme}-maskable-512.png` },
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

      {/* 2. Annotated Mathematical Construction Specimen */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-sm font-semibold text-fd-foreground">
            Construction geometry (1024 × 1024 master)
          </h2>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              aria-pressed={showGuides}
              onClick={() => setShowGuides((v) => !v)}
              className={`rounded-md border px-2.5 py-1 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-fd-ring ${
                showGuides
                  ? "border-fd-primary bg-fd-accent text-fd-accent-foreground"
                  : "border-fd-border bg-fd-background text-fd-muted-foreground hover:text-fd-foreground"
              }`}
            >
              Safe grid
            </button>
            <button
              type="button"
              aria-pressed={showMaskableGuide}
              onClick={() => setShowMaskableGuide((v) => !v)}
              className={`rounded-md border px-2.5 py-1 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-fd-ring ${
                showMaskableGuide
                  ? "border-fd-primary bg-fd-accent text-fd-accent-foreground"
                  : "border-fd-border bg-fd-background text-fd-muted-foreground hover:text-fd-foreground"
              }`}
            >
              80% maskable circle
            </button>
          </div>
        </div>

        <SpecimenFigure stageClassName="grid gap-6 md:grid-cols-[minmax(0,300px)_1fr] md:items-center">
          <div className="relative mx-auto aspect-square w-full max-w-[300px] overflow-hidden border border-fd-border">
            <img
              src={
                showMaskableGuide
                  ? `/icons/brand-${activeTheme}-maskable-512.png`
                  : `/icons/brand-${activeTheme}-512.png`
              }
              alt="Annotated Brand application icon construction geometry"
              width={300}
              height={300}
              className="block h-full w-full"
            />
            {showGuides && !showMaskableGuide && (
              <svg
                viewBox="0 0 1024 1024"
                className="pointer-events-none absolute inset-0 h-full w-full"
                aria-hidden="true"
              >
                {/* 816 × 816 safe box */}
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
                {/* Monogram bounding box */}
                <rect
                  x="104"
                  y="104"
                  width="272"
                  height="151.41"
                  fill="none"
                  stroke="#afbdd9"
                  strokeWidth="3"
                />
                {/* Minimum gap line */}
                <rect
                  x="104"
                  y="255.41"
                  width="816"
                  height="64"
                  fill="#f0a133"
                  fillOpacity="0.14"
                />
                <text
                  x="120"
                  y="98"
                  fill="#f0a133"
                  fontFamily="monospace"
                  fontSize="30"
                >
                  pad 104
                </text>
                <text
                  x="390"
                  y="190"
                  fill="#afbdd9"
                  fontFamily="monospace"
                  fontSize="28"
                >
                  272 × 151.4
                </text>
                <text
                  x="120"
                  y="297"
                  fill="#f0a133"
                  fontFamily="monospace"
                  fontSize="26"
                >
                  min gap 64
                </text>
              </svg>
            )}
            {showMaskableGuide && (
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
                <rect
                  x="224"
                  y="224"
                  width="576"
                  height="576"
                  fill="none"
                  stroke="#afbdd9"
                  strokeWidth="4"
                  strokeDasharray="12 8"
                />
              </svg>
            )}
          </div>

          <dl className="grid grid-cols-2 gap-x-6 gap-y-3 text-xs">
            <div>
              <dt className="text-fd-muted-foreground">Master canvas</dt>
              <dd className="font-mono font-medium tabular-nums text-fd-foreground">1024 × 1024 px</dd>
            </div>
            <div>
              <dt className="text-fd-muted-foreground">Outer padding</dt>
              <dd className="font-mono font-medium tabular-nums text-fd-foreground">104 px (13 × 8)</dd>
            </div>
            <div>
              <dt className="text-fd-muted-foreground">Inner safe box</dt>
              <dd className="font-mono font-medium tabular-nums text-fd-foreground">816 × 816 px</dd>
            </div>
            <div>
              <dt className="text-fd-muted-foreground">AS monogram</dt>
              <dd className="font-mono font-medium tabular-nums text-fd-foreground">272 × 151.4 px</dd>
            </div>
            <div>
              <dt className="text-fd-muted-foreground">Minimum gap</dt>
              <dd className="font-mono font-medium tabular-nums text-fd-foreground">64 px (8 × 8)</dd>
            </div>
            <div>
              <dt className="text-fd-muted-foreground">Maskable padding</dt>
              <dd className="font-mono font-medium tabular-nums text-fd-foreground">224 px (28 × 8)</dd>
            </div>
            <div>
              <dt className="text-fd-muted-foreground">Title typeface</dt>
              <dd className="font-mono font-medium text-fd-foreground">Instrument Sans 600</dd>
            </div>
            <div>
              <dt className="text-fd-muted-foreground">Line height / tracking</dt>
              <dd className="font-mono font-medium tabular-nums text-fd-foreground">1.02 / -0.035em</dd>
            </div>
          </dl>
        </SpecimenFigure>
      </section>

      {/* 3. Actual-size Home Screen & Platform Masking Previews */}
      <section className="space-y-3">
        <h2 className="font-display text-sm font-semibold text-fd-foreground">
          Platform masks and home screen sizes
        </h2>
        <SpecimenFigure stageClassName="space-y-6">
          <div className="flex flex-wrap items-end gap-6">
            <div className="flex flex-col items-center gap-2">
              <img
                src={`/icons/brand-${activeTheme}-512.png`}
                alt="Unmasked square master icon"
                width={96}
                height={96}
                className="block h-24 w-24 border border-fd-border/60"
              />
              <span className="text-[11px] text-fd-muted-foreground">Square master</span>
            </div>
            <div className="flex flex-col items-center gap-2">
              <img
                src={`/icons/brand-${activeTheme}-512.png`}
                alt="iOS squircle preview"
                width={96}
                height={96}
                className="block h-24 w-24 rounded-[21.5px] ring-1 ring-black/10 dark:ring-white/10"
              />
              <span className="text-[11px] text-fd-muted-foreground">iOS squircle</span>
            </div>
            <div className="flex flex-col items-center gap-2">
              <div className="h-24 w-24 overflow-hidden rounded-full ring-1 ring-black/10 dark:ring-white/10">
                <img
                  src={`/icons/brand-${activeTheme}-maskable-512.png`}
                  alt="Android circular maskable preview"
                  width={96}
                  height={96}
                  className="block h-full w-full"
                />
              </div>
              <span className="text-[11px] text-fd-muted-foreground">Android circle</span>
            </div>
            <div className="flex flex-col items-center gap-2">
              <img
                src={`/icons/brand-${activeTheme}-512.png`}
                alt="Desktop rounded shortcut preview"
                width={96}
                height={96}
                className="block h-24 w-24 rounded-xl ring-1 ring-black/10 dark:ring-white/10"
              />
              <span className="text-[11px] text-fd-muted-foreground">Desktop shortcut</span>
            </div>
          </div>

          <div className="flex flex-wrap items-end gap-6 border-t border-fd-border/60 pt-5">
            {[
              { size: 180, radius: "40px", label: "180px (iOS @3x)" },
              { size: 64, radius: "14px", label: "64px" },
              { size: 60, radius: "13px", label: "60px" },
              { size: 48, radius: "11px", label: "48px" },
            ].map((s) => (
              <div key={s.size} className="flex flex-col items-center gap-2">
                <img
                  src={`/icons/brand-${activeTheme}-${s.size === 180 ? "180" : "192"}.png`}
                  alt={`Brand icon at ${s.size}px`}
                  width={s.size}
                  height={s.size}
                  style={{ width: s.size, height: s.size, borderRadius: s.radius }}
                  className="block ring-1 ring-black/10 dark:ring-white/10"
                />
                <span className="font-mono text-[11px] tabular-nums text-fd-muted-foreground">
                  {s.label}
                </span>
              </div>
            ))}
          </div>
        </SpecimenFigure>
      </section>

      {/* 4. Do / Don't Comparison */}
      <DoDontComparison
        doItem={{
          description: "Export a full-bleed square master and use the padded maskable variant inside circular Android masks.",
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
          description: "Never bake rounded corners into masters or declare the standard unpadded icon as maskable (corners clip).",
          preview: (
            <div className="flex items-center gap-4">
              <div className="h-[76px] w-[76px] rounded-2xl bg-[#050505] ring-1 ring-dashed ring-[var(--destructive)]">
                <img
                  src="/icons/brand-dark-512.png"
                  alt="Unwanted baked corners illustration"
                  width={76}
                  height={76}
                  className="block h-full w-full rounded-2xl opacity-70"
                />
              </div>
              <div className="h-[76px] w-[76px] overflow-hidden rounded-full ring-2 ring-[var(--destructive)]">
                <img
                  src="/icons/brand-dark-512.png"
                  alt="Clipped standard icon inside circular mask"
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
