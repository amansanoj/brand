import { tokens } from "@/lib/tokens";
import { copyToClipboard } from "@/lib/clipboard";

export function LayoutSpecimens() {
  if (!tokens?.spacing || !tokens?.radius || !tokens?.zIndex) {
    return null;
  }

  return (
    <div className="not-prose my-6 space-y-8">
      {/* Spacing Scale */}
      <section className="space-y-3">
        <h3 className="font-display text-sm font-semibold text-fd-foreground">Spacing Scale</h3>
        <div className="overflow-x-auto rounded-lg border border-fd-border">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-fd-border bg-fd-muted font-mono text-fd-muted-foreground">
                <th className="px-3 py-2 font-medium">Token</th>
                <th className="px-3 py-2 font-medium">Value</th>
                <th className="px-3 py-2 font-medium">Scale</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-fd-border bg-fd-background">
              {Object.entries(tokens.spacing).map(([key, value]) => (
                <tr key={key}>
                  <td className="whitespace-nowrap px-3 py-2 font-mono text-fd-foreground">
                    spacing.{key}
                  </td>
                  <td className="whitespace-nowrap px-3 py-2 font-mono tabular-nums text-fd-muted-foreground">
                    {value}
                  </td>
                  <td className="w-full px-3 py-2">
                    <div
                      className="h-2.5 rounded-xs bg-fd-primary"
                      style={{ width: `min(${value}, 100%)` }}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Border Radius */}
      <section className="space-y-3">
        <h3 className="font-display text-sm font-semibold text-fd-foreground">Border Radius</h3>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {Object.entries(tokens.radius).map(([key, value]) => (
            <button
              key={key}
              type="button"
              onClick={(e) => copyToClipboard(value, e.currentTarget)}
              className="flex flex-col items-start gap-2 rounded-lg border border-fd-border bg-fd-card p-3 text-left transition-colors hover:border-fd-primary"
            >
              <div
                className="h-10 w-10 border border-fd-primary bg-fd-accent"
                style={{ borderRadius: value }}
              />
              <div>
                <div className="font-mono text-xs font-medium text-fd-foreground">
                  radius.{key}
                </div>
                <div className="font-mono text-[11px] tabular-nums text-fd-muted-foreground">
                  {value}
                </div>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Breakpoints & Z-Index */}
      <div className="grid gap-4 md:grid-cols-2">
        <section className="space-y-2">
          <h3 className="font-display text-sm font-semibold text-fd-foreground">Breakpoints</h3>
          <div className="overflow-hidden rounded-lg border border-fd-border">
            <table className="w-full border-collapse text-left text-xs">
              <tbody className="divide-y divide-fd-border bg-fd-background">
                {Object.entries(tokens.breakpoint).map(([key, value]) => (
                  <tr key={key}>
                    <td className="px-3 py-2 font-mono text-fd-foreground">breakpoint.{key}</td>
                    <td className="px-3 py-2 text-right font-mono tabular-nums text-fd-muted-foreground">
                      {value}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="space-y-2">
          <h3 className="font-display text-sm font-semibold text-fd-foreground">
            Layering (zIndex)
          </h3>
          <div className="overflow-hidden rounded-lg border border-fd-border">
            <table className="w-full border-collapse text-left text-xs">
              <tbody className="divide-y divide-fd-border bg-fd-background">
                {Object.entries(tokens.zIndex).map(([key, value]) => (
                  <tr key={key}>
                    <td className="px-3 py-2 font-mono text-fd-foreground">zIndex.{key}</td>
                    <td className="px-3 py-2 text-right font-mono tabular-nums text-fd-muted-foreground">
                      {value}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
}
