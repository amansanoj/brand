import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { copyToClipboard } from "@/lib/clipboard";
import { getAllExplorerTokens, type ColorFormat } from "@/lib/tokens";

const CATEGORIES = [
  { id: "all", label: "All" },
  { id: "color", label: "Color" },
  { id: "typography", label: "Typography" },
  { id: "spacing", label: "Spacing" },
  { id: "radius", label: "Radius" },
  { id: "shadow", label: "Shadow" },
  { id: "breakpoint", label: "Breakpoint" },
  { id: "transition", label: "Transition" },
  { id: "zIndex", label: "zIndex" },
] as const;

export function TokenExplorer() {
  const allTokens = useMemo(() => getAllExplorerTokens(), []);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<string>("all");
  const [format, setFormat] = useState<ColorFormat>("hex");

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

  function displayValue(t: (typeof allTokens)[number], mode: "light" | "dark"): string {
    if (t.category !== "color") {
      return mode === "light" ? t.lightValue : t.darkValue;
    }
    if (format === "css") return t.cssVar ?? t.lightValue;
    if (format === "rgb") return (mode === "light" ? t.rgbLight : t.rgbDark) ?? t.lightValue;
    if (format === "oklch") return (mode === "light" ? t.oklchLight : t.oklchDark) ?? t.lightValue;
    return mode === "light" ? t.lightValue : t.darkValue;
  }

  return (
    <div className="not-prose my-6 space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-fd-muted-foreground" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter tokens by name, CSS variable, or value..."
            aria-label="Filter design tokens"
            className="w-full rounded-md border border-fd-border bg-fd-background py-2 pr-3 pl-8 text-xs text-fd-foreground placeholder:text-fd-muted-foreground focus-visible:outline-2 focus-visible:outline-fd-ring"
          />
        </div>

        <div className="flex items-center gap-1" role="group" aria-label="Color value format">
          {(["hex", "rgb", "oklch", "css"] as const).map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setFormat(f)}
              className={`rounded-md px-2.5 py-1.5 font-mono text-xs transition-colors ${
                format === f
                  ? "bg-fd-primary text-fd-primary-foreground"
                  : "border border-fd-border bg-fd-background text-fd-muted-foreground hover:text-fd-foreground"
              }`}
            >
              {f === "css" ? "CSS" : f.toUpperCase()}
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap gap-1.5" role="group" aria-label="Token category">
        {CATEGORIES.map((c) => (
          <button
            key={c.id}
            type="button"
            onClick={() => setCategory(c.id)}
            className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
              category === c.id
                ? "bg-fd-secondary text-fd-foreground ring-1 ring-fd-border"
                : "text-fd-muted-foreground hover:text-fd-foreground"
            }`}
          >
            {c.label}
          </button>
        ))}
      </div>

      <div className="text-xs font-mono text-fd-muted-foreground">
        Showing {filtered.length} of {allTokens.length} canonical tokens (click any value to copy)
      </div>

      <div className="overflow-x-auto rounded-lg border border-fd-border">
        <table className="w-full border-collapse text-left text-xs">
          <thead>
            <tr className="border-b border-fd-border bg-fd-muted font-mono text-fd-muted-foreground">
              <th className="px-3 py-2 font-medium">Token</th>
              <th className="px-3 py-2 font-medium">CSS Variable</th>
              <th className="px-3 py-2 font-medium">Light</th>
              <th className="px-3 py-2 font-medium">Dark</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-fd-border bg-fd-background">
            {filtered.map((t) => {
              const lVal = displayValue(t, "light");
              const dVal = displayValue(t, "dark");
              return (
                <tr key={t.id} className="hover:bg-fd-muted/40">
                  <td className="whitespace-nowrap px-3 py-2 font-mono text-fd-foreground">
                    {t.name}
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
                          className="inline-block h-3 w-3 shrink-0 rounded-xs border border-fd-border"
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
                          className="inline-block h-3 w-3 shrink-0 rounded-xs border border-fd-border"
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
    </div>
  );
}
