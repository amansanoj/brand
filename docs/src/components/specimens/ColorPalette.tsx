import { useEffect, useState } from "react";
import { Check } from "@phosphor-icons/react";
import { copyToClipboard } from "@/lib/clipboard";
import {
  COLOR_FAMILIES,
  COLOR_STEPS,
  contrastRatio,
  getColorValue,
  tokens,
  type ColorFamily,
  type ColorFormat,
  type ColorStep,
  type Theme,
} from "@/lib/tokens";
import {
  ContrastBadge,
  CopyActionButton,
  DoDontComparison,
  SegmentedControl,
  SpecimenFigure,
  getSpecimenCanvasStyle,
  readableInk,
} from "@/components/specimens/ui";

const SHADE_STEPS = COLOR_STEPS.filter((s): s is Exclude<ColorStep, "base"> => s !== "base");

const FORMAT_OPTIONS = [
  { value: "hex", label: "HEX" },
  { value: "rgb", label: "RGB" },
  { value: "oklch", label: "OKLCH" },
  { value: "css", label: "CSS" },
] as const;

const PREVIEW_OPTIONS = [
  { value: "light", label: "Light" },
  { value: "dark", label: "Dark" },
  { value: "compare", label: "Compare" },
] as const;

interface TokenSelection {
  theme: Theme;
  family: ColorFamily;
  step: ColorStep;
}

function getTooltipAlignClass(index: number, total: number): string {
  if (index <= 1) return "left-0";
  if (index >= total - 2) return "right-0";
  return "left-1/2 -translate-x-1/2";
}

export function ColorPalette() {
  const [format, setFormat] = useState<ColorFormat>("hex");
  const [preview, setPreview] = useState<"light" | "dark" | "compare">("light");
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [hoveredKey, setHoveredKey] = useState<string | null>(null);
  const [pinned, setPinned] = useState<TokenSelection>({
    theme: "light",
    family: "primary",
    step: "base",
  });

  useEffect(() => {
    const syncTheme = () => {
      const isDark = document.documentElement.classList.contains("dark");
      setPreview((prev) => (prev === "compare" ? prev : isDark ? "dark" : "light"));
      setPinned((prev) => ({ ...prev, theme: isDark ? "dark" : "light" }));
    };
    syncTheme();
    const obs = new MutationObserver(syncTheme);
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    return () => obs.disconnect();
  }, []);

  if (!tokens?.color?.hex) {
    return (
      <div className="not-prose rounded-lg border border-fd-border p-4 text-sm text-fd-muted-foreground">
        Canonical token data could not be loaded. Download{" "}
        <a href="/brand/tokens.json" className="underline">
          tokens.json
        </a>{" "}
        directly.
      </div>
    );
  }

  async function handleCopySwatch(
    t: Theme,
    family: ColorFamily,
    step: ColorStep,
    el: HTMLElement,
  ) {
    setPinned({ theme: t, family, step });
    const val = getColorValue(format, t, family, step);
    const key = `${t}-${family}-${step}`;
    const ok = await copyToClipboard(val, el);
    if (ok) {
      setCopiedKey(key);
      setTimeout(() => setCopiedKey((prev) => (prev === key ? null : prev)), 1200);
    }
  }

  const activeTheme: Theme = preview === "dark" ? "dark" : "light";
  const baseThemes: Theme[] = preview === "compare" ? ["light", "dark"] : [activeTheme];

  const pinnedHex = getColorValue("hex", pinned.theme, pinned.family, pinned.step);
  const pinnedVal = getColorValue(format, pinned.theme, pinned.family, pinned.step);
  const pinnedVar =
    pinned.step === "base" ? `--${pinned.family}` : `--${pinned.family}-${pinned.step}`;
  const lightRatio = contrastRatio(pinnedHex, tokens.color.hex.light.base.background);
  const darkRatio = contrastRatio(pinnedHex, tokens.color.hex.dark.base.background);

  const exampleTokens = tokens.color.hex[activeTheme];

  return (
    <div className="not-prose my-6 space-y-8">
      {/* Unified Controls (flat, un-nested) */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-fd-border pb-4">
        <SegmentedControl
          ariaLabel="Color value format"
          options={FORMAT_OPTIONS}
          value={format}
          onChange={setFormat}
        />
        <SegmentedControl
          ariaLabel="Palette preview theme"
          options={PREVIEW_OPTIONS}
          value={preview}
          onChange={(next) => {
            setPreview(next);
            if (next !== "compare") {
              setPinned((prev) => ({ ...prev, theme: next }));
            }
          }}
        />
      </div>

      {/* Part 1: Theme-Aware Base Tokens (doc chrome stays in doc theme; only canvas strip uses theme surface) */}
      <section className="space-y-3" aria-label="Theme Base Tokens">
        <div className="flex items-baseline justify-between gap-2">
          <h3 className="font-display text-sm font-semibold text-fd-foreground">
            Theme Base Tokens
          </h3>
          <span className="font-mono text-[11px] text-fd-muted-foreground">
            {preview === "compare" ? "Light vs. Dark canvas" : `${activeTheme} canvas`} · click to copy
          </span>
        </div>

        <div className="space-y-2.5">
          {baseThemes.map((t) => (
            <div
              key={t}
              className="rounded-lg border p-3 sm:p-3.5"
              style={getSpecimenCanvasStyle(t)}
            >
              {preview === "compare" && (
                <div className="mb-2 font-mono text-[10px] uppercase tracking-wider opacity-70">
                  {t}
                </div>
              )}
              <div className="grid grid-cols-5 gap-2 sm:gap-3">
                {COLOR_FAMILIES.map((family, idx) => {
                  const hex = getColorValue("hex", t, family, "base");
                  const val = getColorValue(format, t, family, "base");
                  const key = `${t}-${family}-base`;
                  const ink = readableInk(hex);
                  const isPinned =
                    pinned.theme === t && pinned.family === family && pinned.step === "base";
                  const isHovered = hoveredKey === key;
                  const isCopied = copiedKey === key;

                  return (
                    <div key={family} className="space-y-1.5">
                      <div className="relative">
                        {(isHovered || isCopied) && (
                          <div
                            role="tooltip"
                            className={`pointer-events-none absolute bottom-full z-30 mb-2 w-max max-w-[260px] rounded-md border border-fd-border bg-fd-popover px-2.5 py-1.5 text-left shadow-md ${getTooltipAlignClass(idx, COLOR_FAMILIES.length)}`}
                          >
                            <div className="font-mono text-[11px] font-semibold text-fd-foreground">
                              {isCopied ? "Copied" : `--${family}`}
                            </div>
                            <div className="break-all font-mono text-[11px] text-fd-muted-foreground">
                              {val}
                            </div>
                          </div>
                        )}
                        <button
                          type="button"
                          onMouseEnter={() => setHoveredKey(key)}
                          onMouseLeave={() => setHoveredKey((prev) => (prev === key ? null : prev))}
                          onFocus={() => setHoveredKey(key)}
                          onBlur={() => setHoveredKey((prev) => (prev === key ? null : prev))}
                          onClick={(e) => handleCopySwatch(t, family, "base", e.currentTarget)}
                          aria-label={`Copy --${family} (${t}): ${val}`}
                          className={`relative flex h-11 w-full items-center justify-center rounded-md ring-1 ring-inset ring-black/15 transition-colors duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fd-ring sm:h-12 dark:ring-white/20 ${
                            isPinned ? "outline-2 outline-offset-2 outline-fd-primary" : ""
                          }`}
                          style={{ backgroundColor: hex, color: ink }}
                        >
                          {isCopied && <Check size={16} weight="bold" aria-hidden="true" />}
                        </button>
                      </div>
                      <div className="text-center font-mono text-[11px] font-medium capitalize">
                        {family}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Part 2: Tailwind-Style 50-950 Shade Matrix (un-nested, clean whitespace & alignment) */}
      <section className="space-y-3 border-t border-fd-border pt-6" aria-label="50 to 950 Shade Matrix">
        <div className="flex items-baseline justify-between gap-2">
          <h3 className="font-display text-sm font-semibold text-fd-foreground">
            50–950 Shade Scales
          </h3>
          <span className="font-mono text-[11px] text-fd-muted-foreground">
            Identical in light &amp; dark · click any swatch to copy
          </span>
        </div>

        <div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-3 gap-y-2.5 sm:gap-x-5 sm:gap-y-3">
          <div className="text-xs font-medium text-fd-muted-foreground">Scale</div>
          <div className="grid grid-cols-11 justify-items-center gap-1 font-mono text-[11px] font-medium text-fd-muted-foreground max-sm:py-1 max-sm:*:rotate-180 max-sm:*:[writing-mode:vertical-lr] sm:gap-2">
            {SHADE_STEPS.map((s) => (
              <div key={s}>{s}</div>
            ))}
          </div>

          {COLOR_FAMILIES.map((family) => (
            <div key={family} className="contents">
              <div className="pr-1 text-xs font-medium capitalize text-fd-foreground sm:pr-3 sm:text-sm">
                {family}
              </div>
              <div className="grid grid-cols-11 gap-1 sm:gap-2">
                {SHADE_STEPS.map((step, idx) => {
                  const hex = getColorValue("hex", activeTheme, family, step);
                  const val = getColorValue(format, activeTheme, family, step);
                  const key = `${activeTheme}-${family}-${step}`;
                  const ink = readableInk(hex);
                  const isPinned =
                    pinned.family === family && pinned.step === step;
                  const isHovered = hoveredKey === key;
                  const isCopied = copiedKey === key;

                  return (
                    <div key={step} className="relative">
                      {(isHovered || isCopied) && (
                        <div
                          role="tooltip"
                          className={`pointer-events-none absolute bottom-full z-30 mb-2 w-max max-w-[260px] rounded-md border border-fd-border bg-fd-popover px-2.5 py-1.5 text-left shadow-md ${getTooltipAlignClass(idx, SHADE_STEPS.length)}`}
                        >
                          <div className="font-mono text-[11px] font-semibold text-fd-foreground">
                            {isCopied ? "Copied" : `--${family}-${step}`}
                          </div>
                          <div className="break-all font-mono text-[11px] text-fd-muted-foreground">
                            {val}
                          </div>
                        </div>
                      )}
                      <button
                        type="button"
                        onMouseEnter={() => setHoveredKey(key)}
                        onMouseLeave={() => setHoveredKey((prev) => (prev === key ? null : prev))}
                        onFocus={() => setHoveredKey(key)}
                        onBlur={() => setHoveredKey((prev) => (prev === key ? null : prev))}
                        onClick={(e) => handleCopySwatch(activeTheme, family, step, e.currentTarget)}
                        aria-label={`Copy --${family}-${step}: ${val}`}
                        className={`relative flex aspect-square w-full min-h-8 items-center justify-center rounded-sm ring-1 ring-inset ring-black/15 transition-colors duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fd-ring sm:rounded-md dark:ring-white/20 ${
                          isPinned ? "outline-2 outline-offset-2 outline-fd-primary" : ""
                        }`}
                        style={{ backgroundColor: hex, color: ink }}
                      >
                        {isCopied && <Check size={14} weight="bold" aria-hidden="true" />}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        {/* Pinned Selection Bar (click-only, never overwritten by hover) */}
        <div
          aria-live="polite"
          className="flex flex-col gap-3 border-t border-fd-border pt-4 sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex min-w-0 items-center gap-3">
            <span
              className="h-8 w-8 shrink-0 rounded-md ring-1 ring-inset ring-black/15 dark:ring-white/20"
              style={{ backgroundColor: pinnedHex }}
            />
            <div className="min-w-0 space-y-0.5">
              <div className="flex flex-wrap items-baseline gap-2">
                <span className="font-mono text-xs font-semibold text-fd-foreground">
                  {pinnedVar}
                </span>
                <span className="font-mono text-[11px] text-fd-muted-foreground">
                  {pinned.theme} · {pinned.family}.{pinned.step}
                </span>
              </div>
              <div className="break-all font-mono text-xs text-fd-muted-foreground">
                {pinnedVal}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 sm:shrink-0">
            <div className="flex items-center gap-1.5 text-[11px] text-fd-muted-foreground">
              <span className="font-mono">Light</span>
              <ContrastBadge ratio={lightRatio} showRatio />
            </div>
            <div className="flex items-center gap-1.5 text-[11px] text-fd-muted-foreground">
              <span className="font-mono">Dark</span>
              <ContrastBadge ratio={darkRatio} showRatio />
            </div>
            <CopyActionButton value={pinnedVal} label={`Copy ${format.toUpperCase()}`} />
          </div>
        </div>
      </section>

      {/* Part 3: Practical Interface Color Application (outer chrome follows doc theme; inner stage uses specimen theme) */}
      <SpecimenFigure
        themeOverride={activeTheme}
        stageClassName="space-y-4"
        code={
          activeTheme === "light"
            ? `/* Light accessible gold text uses --secondary-800 (9.60:1 AAA) */\ncolor: var(--secondary-800);`
            : `/* Dark mode gold text uses --secondary (9.56:1 AAA) */\ncolor: var(--secondary);`
        }
      >
        <div
          className="flex flex-wrap items-center justify-between gap-2 border-b pb-3"
          style={{
            borderColor:
              activeTheme === "dark"
                ? exampleTokens.background["800"]
                : exampleTokens.background["200"],
          }}
        >
          <div className="space-y-0.5">
            <div className="font-display text-sm font-semibold" style={{ color: exampleTokens.base.text }}>
              Interface Application ({activeTheme})
            </div>
            <div
              className="text-xs"
              style={{
                color:
                  activeTheme === "dark"
                    ? exampleTokens.text["300"]
                    : exampleTokens.text["700"],
              }}
            >
              Muted metadata on {activeTheme} canvas
            </div>
          </div>
          <span
            className="rounded px-2 py-0.5 font-mono text-[11px] font-semibold"
            style={{
              backgroundColor:
                activeTheme === "dark"
                  ? exampleTokens.secondary["950"]
                  : exampleTokens.secondary["50"],
              color:
                activeTheme === "dark"
                  ? exampleTokens.base.secondary
                  : exampleTokens.secondary["800"],
            }}
          >
            {activeTheme === "dark" ? "--secondary (9.56:1 AAA)" : "--secondary-800 (9.60:1 AAA)"}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <span
            className="rounded-md px-3 py-1.5 text-xs font-medium"
            style={{
              backgroundColor: exampleTokens.base.primary,
              color: exampleTokens.base.background,
            }}
          >
            Primary Action
          </span>
          <span
            className="rounded-md px-3 py-1.5 text-xs font-semibold"
            style={{
              backgroundColor: exampleTokens.base.secondary,
              color: "#1a1a1a",
            }}
          >
            Secondary Gold Surface
          </span>
          <span
            className="rounded-md px-3 py-1.5 text-xs font-medium"
            style={{
              backgroundColor:
                activeTheme === "dark"
                  ? exampleTokens.background["950"]
                  : exampleTokens.background["50"],
              color: exampleTokens.base.text,
              outline: `2px solid ${exampleTokens.base.primary}`,
              outlineOffset: "2px",
            }}
          >
            Focus Ring (--primary)
          </span>
        </div>
      </SpecimenFigure>

      {/* Accessible Gold Usage (Do / Don't) */}
      <DoDontComparison
        doItem={{
          title: "Use --secondary-800 for gold-tinted text on light surfaces",
          description:
            "On #fafafa light canvases, --secondary-800 (#5f3a07) achieves 9.60:1 AAA contrast while preserving the warm amber hue.",
          metric: "9.60:1 AAA",
          canvasTheme: "light",
          preview: (
            <span className="font-display text-sm font-semibold" style={{ color: "#5f3a07" }}>
              Gold-tinted label on light canvas
            </span>
          ),
        }}
        dontItem={{
          title: "Never place raw #f0a133 text on light surfaces",
          description:
            "Raw --secondary (#f0a133) yields only 2.04:1 on #fafafa, failing WCAG contrast requirements for text and icons.",
          metric: "2.04:1 Fail",
          canvasTheme: "light",
          preview: (
            <span className="font-display text-sm font-semibold" style={{ color: "#f0a133" }}>
              Raw #f0a133 text on light canvas
            </span>
          ),
        }}
      />
    </div>
  );
}
