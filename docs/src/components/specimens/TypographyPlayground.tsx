import { useState } from "react";
import { tokens } from "@/lib/tokens";

type FontKey = "display" | "body" | "mono";

const FONT_META: Record<FontKey, { label: string; stack: string; role: string }> = {
  display: {
    label: "Instrument Sans",
    stack: tokens.typography.family.display,
    role: "Headings & display hierarchy (--font-display)",
  },
  body: {
    label: "Geist",
    stack: tokens.typography.family.body,
    role: "Body copy & interface controls (--font-body)",
  },
  mono: {
    label: "Geist Mono",
    stack: tokens.typography.family.mono,
    role: "Code, CSS variables & tabular values (--font-mono)",
  },
};

export function TypographyPlayground() {
  const [family, setFamily] = useState<FontKey>("display");
  const [sizePx, setSizePx] = useState(28);
  const [weight, setWeight] = useState(600);
  const [lineHeight, setLineHeight] = useState(1.25);
  const [tracking, setTracking] = useState(-0.02);
  const [sample, setSample] = useState(
    "Precision engineering with restrained editorial typography.",
  );

  if (!tokens?.typography) {
    return (
      <div className="not-prose rounded-lg border border-fd-border p-4 text-sm text-fd-muted-foreground">
        Typography tokens unavailable.
      </div>
    );
  }

  return (
    <div className="not-prose my-6 space-y-6">
      <div className="rounded-xl border border-fd-border bg-fd-card/50 p-4 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-fd-border pb-3">
          <div className="flex flex-wrap gap-1" role="group" aria-label="Font family">
            {(Object.keys(FONT_META) as FontKey[]).map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => setFamily(key)}
                className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                  family === key
                    ? "bg-fd-primary text-fd-primary-foreground"
                    : "border border-fd-border bg-fd-background text-fd-muted-foreground hover:text-fd-foreground"
                }`}
              >
                {FONT_META[key].label}
              </button>
            ))}
          </div>
          <span className="font-mono text-xs text-fd-muted-foreground">
            {FONT_META[family].role}
          </span>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <label className="space-y-1 text-xs text-fd-muted-foreground">
            <span className="flex justify-between font-mono">
              <span>Size</span>
              <span className="tabular-nums text-fd-foreground">{sizePx}px</span>
            </span>
            <input
              type="range"
              min={12}
              max={64}
              value={sizePx}
              onChange={(e) => setSizePx(Number(e.target.value))}
              className="w-full accent-fd-primary"
            />
          </label>

          <label className="space-y-1 text-xs text-fd-muted-foreground">
            <span className="flex justify-between font-mono">
              <span>Weight</span>
              <span className="tabular-nums text-fd-foreground">{weight}</span>
            </span>
            <input
              type="range"
              min={400}
              max={700}
              step={100}
              value={weight}
              onChange={(e) => setWeight(Number(e.target.value))}
              className="w-full accent-fd-primary"
            />
          </label>

          <label className="space-y-1 text-xs text-fd-muted-foreground">
            <span className="flex justify-between font-mono">
              <span>Line height</span>
              <span className="tabular-nums text-fd-foreground">{lineHeight.toFixed(2)}</span>
            </span>
            <input
              type="range"
              min={1.0}
              max={2.0}
              step={0.05}
              value={lineHeight}
              onChange={(e) => setLineHeight(Number(e.target.value))}
              className="w-full accent-fd-primary"
            />
          </label>

          <label className="space-y-1 text-xs text-fd-muted-foreground">
            <span className="flex justify-between font-mono">
              <span>Tracking</span>
              <span className="tabular-nums text-fd-foreground">{tracking.toFixed(3)}em</span>
            </span>
            <input
              type="range"
              min={-0.05}
              max={0.1}
              step={0.005}
              value={tracking}
              onChange={(e) => setTracking(Number(e.target.value))}
              className="w-full accent-fd-primary"
            />
          </label>
        </div>

        <input
          type="text"
          value={sample}
          onChange={(e) => setSample(e.target.value)}
          aria-label="Editable specimen text"
          className="w-full rounded-md border border-fd-border bg-fd-background px-3 py-2 text-sm text-fd-foreground focus-visible:outline-2 focus-visible:outline-fd-ring"
        />

        <div
          className="min-h-[5rem] overflow-hidden break-words rounded-md border border-fd-border bg-fd-background p-4 text-fd-foreground"
          style={{
            fontFamily: FONT_META[family].stack,
            fontSize: `${sizePx}px`,
            fontWeight: weight,
            lineHeight,
            letterSpacing: `${tracking}em`,
          }}
        >
          {sample || "Type sample text above"}
        </div>
      </div>

      {/* Canonical Type Scale */}
      <div className="overflow-x-auto rounded-lg border border-fd-border">
        <table className="w-full border-collapse text-left text-xs">
          <thead>
            <tr className="border-b border-fd-border bg-fd-muted font-mono text-fd-muted-foreground">
              <th className="px-3 py-2 font-medium">Token</th>
              <th className="px-3 py-2 font-medium">Size</th>
              <th className="px-3 py-2 font-medium">Specimen</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-fd-border">
            {Object.entries(tokens.typography.size).map(([name, val]) => (
              <tr key={name} className="bg-fd-background">
                <td className="whitespace-nowrap px-3 py-2.5 font-mono text-fd-foreground">
                  typography.size.{name}
                </td>
                <td className="whitespace-nowrap px-3 py-2.5 font-mono tabular-nums text-fd-muted-foreground">
                  {val}
                </td>
                <td className="max-w-md truncate px-3 py-2.5">
                  <span
                    className="font-display font-semibold text-fd-foreground"
                    style={{ fontSize: `min(${val}, 2rem)` }}
                  >
                    @amansanoj/brand
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
