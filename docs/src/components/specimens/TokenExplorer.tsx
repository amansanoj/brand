import { useEffect, useMemo, useState } from "react";
import { MagnifyingGlass } from "@phosphor-icons/react";
import { copyToClipboard } from "@/lib/clipboard";
import { getAllExplorerTokens, type ColorFormat, type ExplorerToken } from "@/lib/tokens";
import { EmptyState, SegmentedControl } from "@/components/specimens/ui";

const CATEGORIES = [
  { value: "all", label: "All" },
  { value: "color", label: "Color" },
  { value: "typography", label: "Typography" },
  { value: "spacing", label: "Spacing" },
  { value: "radius", label: "Radius" },
  { value: "shadow", label: "Shadow" },
  { value: "breakpoint", label: "Breakpoint" },
  { value: "transition", label: "Transition" },
  { value: "zIndex", label: "zIndex" },
] as const;

function TokenPreview({ token }: { token: ExplorerToken }) {
  if (token.category === "spacing") {
    return (
      <span
        className="inline-block h-2 rounded-xs bg-[var(--primary)]"
        style={{ width: `min(${token.lightValue}, 3rem)` }}
      />
    );
  }
  if (token.category === "radius") {
    return (
      <span
        className="inline-block h-4 w-4 border border-[var(--primary)] bg-[var(--primary-50)] dark:bg-[var(--primary-950)]"
        style={{ borderRadius: token.lightValue }}
      />
    );
  }
  if (token.category === "shadow") {
    return (
      <span
        className="inline-block h-4 w-4 rounded-xs bg-fd-background ring-1 ring-fd-border"
        style={{ boxShadow: token.lightValue }}
      />
    );
  }
  if (token.category === "typography" && token.name.startsWith("typography.family")) {
    return (
      <span className="text-xs font-semibold text-fd-foreground" style={{ fontFamily: token.lightValue }}>
        Aa
      </span>
    );
  }
  return null;
}

export function TokenExplorer() {
  const allTokens = useMemo(() => getAllExplorerTokens(), []);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<string>("all");
  const [format, setFormat] = useState<ColorFormat>("hex");

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const q = params.get("q");
    if (q) setQuery(q);
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allTokens.filter((t) => {
      if (category !== "all" && t.category !== category) return false;
      if (!q) return true;
      return (
        t.name.toLowerCase().includes(q) ||
        (t.cssVar?.toLowerCase().includes(q) ?? false) ||
        t.lightValue.toLowerCase().includes(q) ||
        t.darkValue.toLowerCase().includes(q)
      );
    });
  }, [allTokens, query, category]);

  function displayValue(t: ExplorerToken, mode: "light" | "dark"): string {
    if (t.category !== "color") {
      return mode === "light" ? t.lightValue : t.darkValue;
    }
    if (format === "css") return t.cssVar ?? t.lightValue;
    if (format === "rgb") return (mode === "light" ? t.rgbLight : t.rgbDark) ?? t.lightValue;
    if (format === "oklch") return (mode === "light" ? t.oklchLight : t.oklchDark) ?? t.lightValue;
    return mode === "light" ? t.lightValue : t.darkValue;
  }

  return (
    <div className="not-prose my-4 space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1">
          <MagnifyingGlass size={14} weight="regular" aria-hidden="true" className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-fd-muted-foreground" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter tokens by name, CSS variable, or value..."
            aria-label="Filter design tokens"
            className="w-full rounded-md border border-fd-border bg-fd-background py-2 pr-3 pl-8 text-xs text-fd-foreground placeholder:text-fd-muted-foreground focus-visible:outline-2 focus-visible:outline-fd-ring"
          />
        </div>

        <SegmentedControl
          ariaLabel="Color value format"
          options={[
            { value: "hex", label: "HEX" },
            { value: "rgb", label: "RGB" },
            { value: "oklch", label: "OKLCH" },
            { value: "css", label: "CSS" },
          ]}
          value={format}
          onChange={setFormat}
        />
      </div>

      <SegmentedControl
        ariaLabel="Token category"
        options={CATEGORIES}
        value={category as (typeof CATEGORIES)[number]["value"]}
        onChange={setCategory}
      />

      <div className="font-mono text-xs tabular-nums text-fd-muted-foreground">
        Showing {filtered.length} of {allTokens.length} canonical tokens (click any value to copy)
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title="No matching tokens"
          description={`No tokens matched "${query}" in ${category === "all" ? "any category" : category}.`}
          action={
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setCategory("all");
              }}
              className="rounded-md border border-fd-border bg-fd-background px-3 py-1.5 text-xs font-medium text-fd-foreground hover:border-fd-primary/50"
            >
              Reset filters
            </button>
          }
        />
      ) : (
        <div className="overflow-x-auto rounded-xl border border-fd-border">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-fd-border bg-fd-muted/60 font-mono text-fd-muted-foreground">
                <th className="px-3 py-2.5 font-medium">Token</th>
                <th className="px-3 py-2.5 font-medium">CSS Variable</th>
                <th className="px-3 py-2.5 font-medium">Light</th>
                <th className="px-3 py-2.5 font-medium">Dark</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-fd-border bg-fd-background">
              {filtered.map((t) => {
                const lVal = displayValue(t, "light");
                const dVal = displayValue(t, "dark");
                return (
                  <tr key={t.id} className="hover:bg-fd-muted/35">
                    <td className="whitespace-nowrap px-3 py-2 font-mono text-fd-foreground">
                      <span className="inline-flex items-center gap-2">
                        <TokenPreview token={t} />
                        <span>{t.name}</span>
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-3 py-2 font-mono text-fd-muted-foreground">
                      {t.cssVar ? (
                        <button
                          type="button"
                          onClick={(e) => copyToClipboard(t.cssVar!, e.currentTarget)}
                          className="hover:text-fd-foreground hover:underline"
                        >
                          {t.cssVar}
                        </button>
                      ) : (
                        "—"
                      )}
                    </td>
                    <td className="whitespace-nowrap px-3 py-2 font-mono">
                      <button
                        type="button"
                        onClick={(e) => copyToClipboard(lVal, e.currentTarget)}
                        className="inline-flex items-center gap-1.5 text-fd-foreground hover:underline"
                      >
                        {t.previewHexLight && (
                          <span
                            className="inline-block h-3.5 w-3.5 shrink-0 rounded-xs ring-1 ring-inset ring-black/15 dark:ring-white/20"
                            style={{ backgroundColor: t.previewHexLight }}
                          />
                        )}
                        <span>{lVal}</span>
                      </button>
                    </td>
                    <td className="whitespace-nowrap px-3 py-2 font-mono">
                      <button
                        type="button"
                        onClick={(e) => copyToClipboard(dVal, e.currentTarget)}
                        className="inline-flex items-center gap-1.5 text-fd-foreground hover:underline"
                      >
                        {t.previewHexDark && (
                          <span
                            className="inline-block h-3.5 w-3.5 shrink-0 rounded-xs ring-1 ring-inset ring-black/15 dark:ring-white/20"
                            style={{ backgroundColor: t.previewHexDark }}
                          />
                        )}
                        <span>{dVal}</span>
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
