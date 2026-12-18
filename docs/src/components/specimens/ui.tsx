import { useState, type ReactNode } from "react";
import { Check, Copy } from "lucide-react";
import { copyToClipboard } from "@/lib/clipboard";
import { contrastRatio } from "@/lib/tokens";

export function readableInk(hex: string): "#1a1a1a" | "#fafafa" {
  return contrastRatio(hex, "#1a1a1a") >= contrastRatio(hex, "#fafafa")
    ? "#1a1a1a"
    : "#fafafa";
}

export interface SegmentedOption<T extends string> {
  value: T;
  label: string;
}

export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  ariaLabel,
}: {
  options: readonly SegmentedOption<T>[];
  value: T;
  onChange: (next: T) => void;
  ariaLabel: string;
}) {
  return (
    <div
      role="group"
      aria-label={ariaLabel}
      className="inline-flex flex-wrap items-center gap-0.5 rounded-lg bg-fd-foreground/[0.045] p-0.5 ring-1 ring-inset ring-fd-border/70"
    >
      {options.map((opt) => {
        const active = opt.value === value;
        return (
          <button
            key={opt.value}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(opt.value)}
            className={`rounded-md px-2.5 py-1 text-xs font-medium transition-all duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-fd-ring ${
              active
                ? "bg-fd-background text-fd-foreground shadow-xs ring-1 ring-fd-border/60"
                : "text-fd-muted-foreground hover:text-fd-foreground"
            }`}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}

export function CopyActionButton({
  value,
  label = "Copy",
  className = "",
}: {
  value: string;
  label?: string;
  className?: string;
}) {
  const [copied, setCopied] = useState(false);

  return (
    <button
      type="button"
      onClick={async (e) => {
        const ok = await copyToClipboard(value, e.currentTarget);
        if (ok) {
          setCopied(true);
          setTimeout(() => setCopied(false), 1200);
        }
      }}
      className={`inline-flex shrink-0 items-center gap-1.5 rounded-md border border-fd-border bg-fd-background px-2.5 py-1 font-mono text-[11px] font-medium text-fd-muted-foreground transition-colors duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-fd-primary/50 hover:text-fd-foreground focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-fd-ring ${className}`}
    >
      {copied ? <Check className="h-3 w-3 text-[var(--success)]" /> : <Copy className="h-3 w-3" />}
      <span>{copied ? "Copied" : label}</span>
    </button>
  );
}

export function SpecimenFigure({
  children,
  code,
  codeLabel,
  themeOverride,
  className = "",
  stageClassName = "",
}: {
  children: ReactNode;
  code?: string;
  codeLabel?: string;
  themeOverride?: "light" | "dark";
  className?: string;
  stageClassName?: string;
}) {
  const stageColors =
    themeOverride === "dark"
      ? { backgroundColor: "#050505", color: "#e6e6e6" }
      : themeOverride === "light"
        ? { backgroundColor: "#fafafa", color: "#1a1a1a" }
        : undefined;

  return (
    <figure
      className={`not-prose my-5 overflow-hidden rounded-xl bg-fd-foreground/[0.035] p-1 ring-1 ring-inset ring-fd-border/75 ${className}`}
    >
      <div
        className={`rounded-lg bg-fd-background p-4 sm:p-6 ${stageClassName}`}
        style={stageColors}
      >
        {children}
      </div>
      {code && (
        <div className="flex items-center justify-between gap-3 px-3.5 py-2.5">
          <pre className="min-w-0 flex-1 overflow-x-auto font-mono text-[11px] leading-relaxed text-fd-muted-foreground">
            <code>{code}</code>
          </pre>
          <CopyActionButton value={code} label={codeLabel ?? "Copy"} />
        </div>
      )}
    </figure>
  );
}
