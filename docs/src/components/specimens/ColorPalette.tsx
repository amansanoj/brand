import { useEffect, useState } from "react";
import { Check } from "lucide-react";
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
  CopyActionButton,
  SegmentedControl,
  SpecimenFigure,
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

interface InspectedToken {
  theme: Theme;
  family: ColorFamily;
  step: ColorStep;
}

export function ColorPalette() {
  const [format, setFormat] = useState<ColorFormat>("hex");
  const [preview, setPreview] = useState<"light" | "dark" | "compare">("light");
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [inspected, setInspected] = useState<InspectedToken>({
    theme: "light",
    family: "primary",
    step: "base",
  });

  useEffect(() => {
    const syncTheme = () => {
      const isDark = document.documentElement.classList.contains("dark");
      setPreview((prev) => (prev === "compare" ? prev : isDark ? "dark" : "light"));
      setInspected((prev) => ({ ...prev, theme: isDark ? "dark" : "light" }));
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

  async function handleSelect(t: Theme, family: ColorFamily, step: ColorStep, el: HTMLElement) {
    setInspected({ theme: t, family, step });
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

  const inspectedHex = getColorValue("hex", inspected.theme, inspected.family, inspected.step);
  const inspectedVal = getColorValue(format, inspected.theme, inspected.family, inspected.step);
  const inspectedVar =
    inspected.step === "base" ? `--${inspected.family}` : `--${inspected.family}-${inspected.step}`;
  const lightRatio = contrastRatio(inspectedHex, tokens.color.hex.light.base.background);
  const darkRatio = contrastRatio(inspectedHex, tokens.color.hex.dark.base.background);

  return (
    <div className="not-prose my-6 space-y-5">
      {/* Unified Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3">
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
              setInspected((prev) => ({ ...prev, theme: next }));
            }
          }}
        />
      </div>

      {/* Part 1: Theme-Aware Base Tokens */}
      <SpecimenFigure
        themeOverride={preview === "compare" ? undefined : activeTheme}
        stageClassName="space-y-3"
      >
        <div className="flex items-baseline justify-between gap-2">
          <span className="text-xs font-medium opacity-75">
            Theme Base Tokens
          </span>
          <span className="font-mono text-[11px] opacity-60">
            {preview === "compare" ? "Light vs. Dark" : `${activeTheme} canvas`}
          </span>
        </div>

        <div className="space-y-2.5">
          {baseThemes.map((t) => (
            <div
              key={t}
              className="rounded-lg p-2.5 ring-1 ring-inset ring-black/10 dark:ring-white/10"
              style={{
                backgroundColor: t === "dark" ? "#050505" : "#fafafa",
                color: t === "dark" ? "#e6e6e6" : "#1a1a1a",
              }}
            >
              {preview === "compare" && (
                <div className="mb-2 font-mono text-[10px] uppercase tracking-wider opacity-65">
                  {t}
                </div>
              )}
              <div className="grid grid-cols-5 gap-2 sm:gap-3">
                {COLOR_FAMILIES.map((family) => {
                  const hex = getColorValue("hex", t, family, "base");
                  const val = getColorValue(format, t, family, "base");
                  const key = `${t}-${family}-base`;
                  const ink = readableInk(hex);
                  const isActive =
                    inspected.theme === t &&
                    inspected.family === family &&
                    inspected.step === "base";

                  return (
                    <div key={family} className="space-y-1.5">
                      <button
                        type="button"
                        onMouseEnter={() => setInspected({ theme: t, family, step: "base" })}
                        onFocus={() => setInspected({ theme: t, family, step: "base" })}
                        onClick={(e) => handleSelect(t, family, "base", e.currentTarget)}
                        aria-label={`Copy --${family} (${t}): ${val}`}
                        className={`relative flex h-11 w-full items-center justify-center rounded-md ring-1 ring-inset ring-black/12 transition-transform duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] hover:scale-[1.02] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fd-ring sm:h-12 ${
                          isActive ? "ring-2 ring-fd-primary" : ""
                        }`}
                        style={{ backgroundColor: hex, color: ink }}
                      >
                        {copiedKey === key && <Check className="h-4 w-4" />}
                      </button>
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
      </SpecimenFigure>

      {/* Part 2: Tailwind-Style 50-950 Shade Matrix */}
      <SpecimenFigure
        themeOverride={preview === "compare" ? undefined : activeTheme}
        stageClassName="space-y-4"
      >
        <div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-3 gap-y-2.5 sm:gap-x-5 sm:gap-y-3">
          <div className="text-xs font-medium opacity-70">Scale</div>
          <div className="grid grid-cols-11 justify-items-center gap-1 font-mono text-[11px] font-medium opacity-75 max-sm:py-1 max-sm:*:rotate-180 max-sm:*:[writing-mode:vertical-lr] sm:gap-2">
            {SHADE_STEPS.map((s) => (
              <div key={s}>{s}</div>
            ))}
          </div>

          {COLOR_FAMILIES.map((family) => (
            <div key={family} className="contents">
              <div className="pr-1 text-xs font-medium capitalize sm:pr-3 sm:text-sm">
                {family}
              </div>
              <div className="grid grid-cols-11 gap-1 sm:gap-2">
                {SHADE_STEPS.map((step) => {
                  const hex = getColorValue("hex", activeTheme, family, step);
                  const val = getColorValue(format, activeTheme, family, step);
                  const key = `${activeTheme}-${family}-${step}`;
                  const ink = readableInk(hex);
                  const isActive =
                    inspected.family === family && inspected.step === step;

                  return (
                    <button
                      key={step}
                      type="button"
                      onMouseEnter={() => setInspected({ theme: activeTheme, family, step })}
                      onFocus={() => setInspected({ theme: activeTheme, family, step })}
                      onClick={(e) => handleSelect(activeTheme, family, step, e.currentTarget)}
                      aria-label={`Copy --${family}-${step}: ${val}`}
                      className={`relative flex aspect-square w-full min-h-8 items-center justify-center rounded-sm ring-1 ring-inset ring-black/10 transition-transform duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fd-ring sm:rounded-md dark:ring-white/10 ${
                        isActive ? "ring-2 ring-fd-primary" : ""
                      }`}
                      style={{ backgroundColor: hex, color: ink }}
                    >
                      {copiedKey === key && <Check className="h-3.5 w-3.5" />}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        <p className="text-center text-xs opacity-65">
          Hover, focus, or tap any swatch to inspect its full value. Click to copy.
        </p>
      </SpecimenFigure>

      {/* Live Token Inspector (Full Un-truncated Value + Touch Copy + Contrast) */}
      <div className="flex flex-col gap-3 rounded-xl border border-fd-border bg-fd-card/50 p-3.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 items-center gap-3">
          <span
            className="h-9 w-9 shrink-0 rounded-md ring-1 ring-inset ring-black/15 dark:ring-white/15"
            style={{ backgroundColor: inspectedHex }}
          />
          <div className="min-w-0 space-y-0.5">
            <div className="flex flex-wrap items-baseline gap-2">
              <span className="font-mono text-xs font-semibold text-fd-foreground">
                {inspectedVar}
              </span>
              <span className="font-mono text-[11px] text-fd-muted-foreground">
                ({inspected.theme} · {inspected.family}.{inspected.step})
              </span>
            </div>
            <div className="break-all font-mono text-xs text-fd-foreground">
              {inspectedVal}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 sm:shrink-0">
          <div className="flex items-center gap-2 font-mono text-[11px] tabular-nums text-fd-muted-foreground">
            <span>Light {lightRatio.toFixed(2)}:1</span>
            <span>·</span>
            <span>Dark {darkRatio.toFixed(2)}:1</span>
          </div>
          <CopyActionButton value={inspectedVal} label={`Copy ${format.toUpperCase()}`} />
        </div>
      </div>
    </div>
  );
}
