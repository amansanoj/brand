import { useMemo, useState } from "react";
import { ArrowsLeftRight } from "@phosphor-icons/react";
import {
  COLOR_FAMILIES,
  COLOR_STEPS,
  contrastRatio,
  getColorValue,
  getDocumentedPairings,
  type ColorFamily,
  type ColorStep,
  type Theme,
} from "@/lib/tokens";
import {
  ContrastBadge,
  SegmentedControl,
  SpecimenFigure,
} from "@/components/specimens/ui";

interface TokenOption {
  id: string;
  label: string;
  hex: string;
}

function buildOptions(theme: Theme): TokenOption[] {
  const opts: TokenOption[] = [];
  for (const fam of COLOR_FAMILIES) {
    for (const step of COLOR_STEPS) {
      const label = step === "base" ? `--${fam}` : `--${fam}-${step}`;
      opts.push({
        id: `${fam}-${step}`,
        label,
        hex: getColorValue("hex", theme, fam as ColorFamily, step as ColorStep),
      });
    }
  }
  return opts;
}

const BADGE_CLASSES = {
  aaa: "bg-[var(--success)] text-[var(--success-foreground)]",
  aa: "bg-[var(--primary)] text-[var(--primary-foreground)]",
  fail: "bg-[var(--destructive)] text-[var(--destructive-foreground)]",
} as const;

export function ContrastChecker() {
  const [theme, setTheme] = useState<Theme>("light");
  const [fgId, setFgId] = useState("text-base");
  const [bgId, setBgId] = useState("background-base");

  const options = useMemo(() => buildOptions(theme), [theme]);
  const pairings = useMemo(() => getDocumentedPairings(), []);

  const fg = options.find((o) => o.id === fgId) ?? options[0]!;
  const bg = options.find((o) => o.id === bgId) ?? options[0]!;
  const ratio = contrastRatio(fg.hex, bg.hex);

  function swap() {
    setFgId(bgId);
    setBgId(fgId);
  }

  return (
    <div className="not-prose my-6 space-y-8">
      <SpecimenFigure stageClassName="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-fd-border pb-3">
          <span className="font-display text-sm font-semibold text-fd-foreground">
            Interactive Contrast Calculator
          </span>
          <SegmentedControl
            ariaLabel="Theme tokens"
            options={[
              { value: "light", label: "Light" },
              { value: "dark", label: "Dark" },
            ]}
            value={theme}
            onChange={setTheme}
          />
        </div>

        <div className="grid gap-3 sm:grid-cols-[1fr_auto_1fr] sm:items-end">
          <label className="space-y-1 text-xs text-fd-muted-foreground">
            <span className="font-medium text-fd-foreground">Foreground</span>
            <select
              value={fgId}
              onChange={(e) => setFgId(e.target.value)}
              className="w-full rounded-md border border-fd-border bg-fd-background px-2.5 py-2 font-mono text-xs text-fd-foreground"
            >
              {options.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.label} ({o.hex})
                </option>
              ))}
            </select>
          </label>

          <button
            type="button"
            onClick={swap}
            aria-label="Swap foreground and background"
            className="inline-flex h-9 items-center justify-center rounded-md border border-fd-border bg-fd-background px-2.5 text-fd-foreground hover:border-fd-primary"
          >
            <ArrowsLeftRight size={14} weight="regular" aria-hidden="true" />
          </button>

          <label className="space-y-1 text-xs text-fd-muted-foreground">
            <span className="font-medium text-fd-foreground">Background</span>
            <select
              value={bgId}
              onChange={(e) => setBgId(e.target.value)}
              className="w-full rounded-md border border-fd-border bg-fd-background px-2.5 py-2 font-mono text-xs text-fd-foreground"
            >
              {options.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.label} ({o.hex})
                </option>
              ))}
            </select>
          </label>
        </div>

        <div
          className="rounded-md border border-fd-border p-5"
          style={{ backgroundColor: bg.hex, color: fg.hex }}
        >
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div className="font-display text-lg font-semibold">
              {fg.label} on {bg.label}
            </div>
            <div className="flex items-center gap-2 font-mono text-sm">
              <ContrastBadge ratio={ratio} showRatio />
            </div>
          </div>
          <p className="mt-2 text-sm">
            Normal text requires 7.00:1 for WCAG 2.2 AAA and 4.50:1 for AA. Large text (18pt or
            14pt bold) requires 4.50:1 for AAA and 3.00:1 for AA.
          </p>
        </div>
      </SpecimenFigure>

      <section className="space-y-3">
        <h3 className="font-display text-sm font-semibold text-fd-foreground">
          Canonical Pairing Matrix
        </h3>
        <div className="overflow-x-auto rounded-lg border border-fd-border">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-fd-border bg-fd-muted text-fd-muted-foreground">
                <th className="px-3 py-2 font-medium">Context</th>
                <th className="px-3 py-2 font-medium">Foreground</th>
                <th className="px-3 py-2 font-medium">Background</th>
                <th className="px-3 py-2 font-medium">Ratio</th>
                <th className="px-3 py-2 font-medium">WCAG 2.2</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-fd-border bg-fd-background">
              {pairings.map((p) => (
                <tr key={`${p.theme}-${p.label}`}>
                  <td className="px-3 py-2 font-medium text-fd-foreground">
                    <span className="mr-1.5 font-mono text-[11px] text-fd-muted-foreground">
                      [{p.theme}]
                    </span>
                    {p.label}
                  </td>
                  <td className="whitespace-nowrap px-3 py-2 font-mono text-fd-muted-foreground">
                    <span
                      className="mr-1.5 inline-block h-2.5 w-2.5 rounded-xs border border-fd-border"
                      style={{ backgroundColor: p.fgHex }}
                    />
                    {p.fgName}
                  </td>
                  <td className="whitespace-nowrap px-3 py-2 font-mono text-fd-muted-foreground">
                    <span
                      className="mr-1.5 inline-block h-2.5 w-2.5 rounded-xs border border-fd-border"
                      style={{ backgroundColor: p.bgHex }}
                    />
                    {p.bgName}
                  </td>
                  <td className="whitespace-nowrap px-3 py-2 font-medium tabular-nums text-fd-foreground">
                    {p.ratio.toFixed(2)}:1
                  </td>
                  <td className="whitespace-nowrap px-3 py-2">
                    <ContrastBadge ratio={p.ratio} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
