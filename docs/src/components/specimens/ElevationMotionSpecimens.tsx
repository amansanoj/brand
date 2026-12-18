import { useState } from "react";
import { RotateCcw } from "lucide-react";
import { tokens } from "@/lib/tokens";
import { copyToClipboard } from "@/lib/clipboard";

export function ElevationMotionSpecimens() {
  const [activeMotion, setActiveMotion] = useState<string | null>(null);

  if (!tokens?.shadow || !tokens?.transition) {
    return null;
  }

  function triggerMotion(key: string) {
    setActiveMotion(key);
    setTimeout(() => setActiveMotion((prev) => (prev === key ? null : prev)), 700);
  }

  return (
    <div className="not-prose my-6 space-y-8">
      <section className="space-y-3">
        <h3 className="font-display text-sm font-semibold text-fd-foreground">Shadows</h3>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {Object.entries(tokens.shadow).map(([key, value]) => (
            <button
              key={key}
              type="button"
              onClick={(e) => copyToClipboard(value, e.currentTarget)}
              className="flex flex-col justify-between gap-4 rounded-lg border border-fd-border bg-fd-background p-4 text-left transition-colors hover:border-fd-primary"
              style={{ boxShadow: value }}
            >
              <div className="font-mono text-xs font-semibold text-fd-foreground">
                shadow.{key}
              </div>
              <div className="line-clamp-2 font-mono text-[11px] text-fd-muted-foreground">
                {value}
              </div>
            </button>
          ))}
        </div>
      </section>

      <section className="space-y-3">
        <h3 className="font-display text-sm font-semibold text-fd-foreground">
          Transitions & Reduced Motion
        </h3>
        <div className="space-y-2.5">
          {Object.entries(tokens.transition).map(([key, value]) => {
            const isMoved = activeMotion === key;
            return (
              <div
                key={key}
                className="flex flex-col gap-2 rounded-lg border border-fd-border bg-fd-card p-3 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0">
                  <div className="font-mono text-xs font-semibold text-fd-foreground">
                    transition.{key}
                  </div>
                  <div className="truncate font-mono text-[11px] text-fd-muted-foreground">
                    {value}
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="relative h-7 w-36 overflow-hidden rounded border border-fd-border bg-fd-background p-1">
                    <div
                      className="h-full w-5 rounded-xs bg-fd-primary"
                      style={{
                        transition: `transform ${value}`,
                        transform: isMoved ? "translateX(114px)" : "translateX(0px)",
                      }}
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => triggerMotion(key)}
                    className="inline-flex items-center gap-1 rounded-md border border-fd-border bg-fd-background px-2.5 py-1 text-xs font-medium text-fd-foreground hover:border-fd-primary"
                  >
                    <RotateCcw className="h-3 w-3" />
                    Play
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
