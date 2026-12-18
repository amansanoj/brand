import { useEffect, useState } from "react";
import { Check, Copy } from "lucide-react";
import { copyToClipboard } from "@/lib/clipboard";
import {
  COLOR_FAMILIES,
  COLOR_STEPS,
  getColorValue,
  tokens,
  type ColorFamily,
  type ColorFormat,
  type ColorStep,
  type Theme,
} from "@/lib/tokens";

const FAMILY_LABELS: Record<ColorFamily, { title: string; role: string }> = {
  primary: {
    title: "Primary (Blue)",
    role: "Core brand identity, primary actions, links, focus rings, active states (~80% emphasis)",
  },
  secondary: {
    title: "Secondary (Gold)",
    role: "Deliberate supporting emphasis, highlights, complementary graphics (~20% emphasis)",
  },
  accent: {
    title: "Accent",
    role: "Independent token family matching primary blue; retained for consumer compatibility without adding a 3rd chromatic hue",
  },
  text: {
    title: "Text",
    role: "Foreground typography, metadata, and ink hierarchy",
  },
  background: {
    title: "Background",
    role: "Canvas, elevated surfaces, borders, and dividers",
  },
};

function isLightHex(hex: string): boolean {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return (r * 299 + g * 587 + b * 114) / 1000 > 142;
}

export function ColorPalette() {
  const [format, setFormat] = useState<ColorFormat>("hex");
  const [view, setView] = useState<"light" | "dark" | "compare">("light");
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  useEffect(() => {
    const syncTheme = () => {
      const isDark = document.documentElement.classList.contains("dark");
      setView((prev) => (prev === "compare" ? prev : isDark ? "dark" : "light"));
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

  async function handleCopy(key: string, value: string, el?: HTMLElement | null) {
    const ok = await copyToClipboard(value, el);
    if (ok) {
      setCopiedKey(key);
      setTimeout(() => setCopiedKey((prev) => (prev === key ? null : prev)), 1200);
    }
  }

  const themesToRender: Theme[] = view === "compare" ? ["light", "dark"] : [view];

  return (
    <div className="not-prose my-6 space-y-6">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-fd-border pb-3">
        <div className="flex flex-wrap items-center gap-1" role="group" aria-label="Color format">
          {(["hex", "rgb", "oklch", "css"] as const).map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setFormat(f)}
              className={`rounded-md px-2.5 py-1 font-mono text-xs transition-colors ${
                format === f
                  ? "bg-fd-primary text-fd-primary-foreground"
                  : "border border-fd-border bg-fd-background text-fd-muted-foreground hover:text-fd-foreground"
              }`}
            >
              {f === "css" ? "CSS var" : f.toUpperCase()}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1" role="group" aria-label="Theme preview">
          {(["light", "dark", "compare"] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setView(m)}
              className={`rounded-md px-2.5 py-1 text-xs font-medium capitalize transition-colors ${
                view === m
                  ? "bg-fd-secondary text-fd-foreground ring-1 ring-fd-border"
                  : "text-fd-muted-foreground hover:text-fd-foreground"
              }`}
            >
              {m === "compare" ? "Side-by-side" : m}
            </button>
          ))}
        </div>
      </div>

      {/* Core Brand Spotlight */}
      <div className="grid gap-3 sm:grid-cols-2">
        {(
          [
            { family: "primary", label: "Primary — Blue", ratio: "~80% visual share" },
            { family: "secondary", label: "Secondary — Gold", ratio: "~20% visual share" },
          ] as const
        ).map(({ family, label, ratio }) => (
          <div key={family} className="rounded-xl border border-fd-border bg-fd-card/50 p-3.5">
            <div className="mb-2.5 flex items-baseline justify-between gap-2">
              <span className="font-display text-sm font-semibold text-fd-foreground">{label}</span>
              <span className="font-mono text-[11px] text-fd-muted-foreground">{ratio}</span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {(["light", "dark"] as const).map((t) => {
                const hex = getColorValue("hex", t, family, "base");
                const val = getColorValue(format, t, family, "base");
                const key = `spot-${family}-${t}`;
                return (
                  <button
                    key={t}
                    type="button"
                    onClick={(e) => handleCopy(key, val, e.currentTarget)}
                    className="group flex flex-col items-start gap-1.5 rounded-md border border-fd-border p-2.5 text-left transition-colors hover:border-fd-primary"
                    style={{
                      backgroundColor: hex,
                      color: isLightHex(hex) ? "#1a1a1a" : "#fafafa",
                    }}
                    title={`Copy ${val}`}
                  >
                    <div className="flex w-full items-center justify-between text-[11px] font-medium opacity-80">
                      <span className="capitalize">{t}</span>
                      {copiedKey === key ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3 opacity-60 group-hover:opacity-100" />}
                    </div>
                    <span className="w-full truncate font-mono text-xs font-medium">{val}</span>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* Complete 5-Family Shade Scales */}
      <div className="space-y-6">
        {COLOR_FAMILIES.map((family) => {
          const meta = FAMILY_LABELS[family];
          return (
            <section key={family} className="space-y-2.5">
              <div className="flex flex-col gap-0.5 sm:flex-row sm:items-baseline sm:justify-between">
                <h3 className="font-display text-sm font-semibold text-fd-foreground">
                  {meta.title}
                </h3>
                <p className="text-xs text-fd-muted-foreground">{meta.role}</p>
              </div>

              <div className={view === "compare" ? "grid gap-3 lg:grid-cols-2" : "space-y-2"}>
                {themesToRender.map((t) => (
                  <div
                    key={t}
                    className="rounded-lg border border-fd-border p-2.5"
                    style={{
                      backgroundColor: t === "dark" ? "#050505" : "#fafafa",
                      color: t === "dark" ? "#e6e6e6" : "#1a1a1a",
                    }}
                  >
                    {view === "compare" && (
                      <div className="mb-2 font-mono text-[11px] uppercase tracking-wider opacity-70">
                        {t} theme
                      </div>
                    )}
                    <div className="grid grid-cols-4 gap-1 sm:grid-cols-6 md:grid-cols-12">
                      {COLOR_STEPS.map((step: ColorStep) => {
                        const hex = getColorValue("hex", t, family, step);
                        const val = getColorValue(format, t, family, step);
                        const key = `${t}-${family}-${step}`;
                        const lightText = !isLightHex(hex);
                        const isBase = step === "base";
                        return (
                          <button
                            key={step}
                            type="button"
                            onClick={(e) => handleCopy(key, val, e.currentTarget)}
                            title={`--${family}${isBase ? "" : `-${step}`}: ${val}`}
                            className={`group relative flex h-16 flex-col justify-between rounded p-1.5 text-left transition-transform focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-fd-ring ${
                              isBase ? "ring-1 ring-current/40" : ""
                            }`}
                            style={{
                              backgroundColor: hex,
                              color: lightText ? "#fafafa" : "#1a1a1a",
                            }}
                          >
                            <span className="flex w-full items-center justify-between font-mono text-[10px] font-semibold leading-none">
                              <span>{isBase ? "base" : step}</span>
                              {copiedKey === key && <Check className="h-2.5 w-2.5" />}
                            </span>
                            <span className="w-full truncate font-mono text-[10px] opacity-85">
                              {format === "hex" ? hex : step === "base" ? `--${family}` : step}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
