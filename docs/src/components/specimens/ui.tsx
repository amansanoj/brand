import { useState, type ReactNode } from "react";
import { Check, CheckCircle, Copy, FileMagnifyingGlass, XCircle } from "@phosphor-icons/react";
import { copyToClipboard } from "@/lib/clipboard";
import { classifyContrast, contrastRatio } from "@/lib/tokens";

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
            className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-fd-ring ${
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
        const ok = await copyToClipboard(value, e.currentTarget, { silent: true });
        if (ok) {
          setCopied(true);
          setTimeout(() => setCopied(false), 1200);
        }
      }}
      className={`inline-grid shrink-0 place-items-center rounded-md border border-fd-border bg-fd-background px-2.5 py-1 text-xs font-medium text-fd-muted-foreground transition-colors duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-fd-primary/50 hover:text-fd-foreground focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-fd-ring ${className}`}
    >
      <span
        className={`col-start-1 row-start-1 inline-flex items-center gap-1.5 transition-opacity duration-150 ${
          copied ? "opacity-0" : "opacity-100"
        }`}
        aria-hidden={copied}
      >
        <Copy size={13} weight="regular" aria-hidden="true" />
        <span>{label}</span>
      </span>
      <span
        className={`col-start-1 row-start-1 inline-flex items-center gap-1.5 text-fd-foreground transition-opacity duration-150 ${
          copied ? "opacity-100" : "opacity-0"
        }`}
        aria-hidden={!copied}
      >
        <Check size={13} weight="bold" className="text-[var(--success)]" aria-hidden="true" />
        <span>Copied</span>
      </span>
    </button>
  );
}

const BADGE_CLASSES = {
  aaa: "bg-[var(--success)] text-[var(--success-foreground)]",
  aa: "bg-[var(--primary)] text-[var(--primary-foreground)]",
  fail: "bg-[var(--destructive)] text-[var(--destructive-foreground)]",
} as const;

export function ContrastBadge({
  ratio,
  showRatio = false,
}: {
  ratio: number;
  showRatio?: boolean;
}) {
  const result = classifyContrast(ratio);
  return (
    <span
      className={`inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[11px] font-semibold tabular-nums ${BADGE_CLASSES[result.tone]}`}
    >
      {showRatio && <span>{ratio.toFixed(2)}:1</span>}
      <span>{result.label}</span>
    </span>
  );
}

export function SpecimenSlider({
  label,
  valueDisplay,
  min,
  max,
  step = 1,
  value,
  onChange,
}: {
  label: string;
  valueDisplay: string;
  min: number;
  max: number;
  step?: number;
  value: number;
  onChange: (next: number) => void;
}) {
  return (
    <label className="space-y-1.5 text-xs text-fd-muted-foreground">
      <span className="flex justify-between font-medium">
        <span>{label}</span>
        <span className="tabular-nums text-fd-foreground">{valueDisplay}</span>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="h-1.5 w-full cursor-pointer accent-[var(--primary)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fd-ring"
      />
    </label>
  );
}

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-fd-border px-4 py-10 text-center">
      <FileMagnifyingGlass size={20} weight="regular" className="text-fd-muted-foreground" aria-hidden="true" />
      <div className="text-sm font-medium text-fd-foreground">{title}</div>
      <p className="max-w-sm text-xs text-fd-muted-foreground">{description}</p>
      {action && <div className="mt-1">{action}</div>}
    </div>
  );
}

export function getSpecimenCanvasStyle(theme?: "light" | "dark") {
  if (theme === "dark") {
    return {
      backgroundColor: "#050505",
      color: "#e6e6e6",
      borderColor: "#333333",
    };
  }
  if (theme === "light") {
    return {
      backgroundColor: "#fafafa",
      color: "#1a1a1a",
      borderColor: "#e6e6e6",
    };
  }
  return undefined;
}

export function SpecimenCanvas({
  children,
  theme,
  className = "",
}: {
  children: ReactNode;
  theme?: "light" | "dark";
  className?: string;
}) {
  return (
    <div
      className={`rounded-lg border border-fd-border bg-fd-background p-4 sm:p-5 ${className}`}
      style={getSpecimenCanvasStyle(theme)}
    >
      {children}
    </div>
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
  return (
    <figure
      className={`not-prose my-5 overflow-hidden rounded-xl border border-fd-border bg-fd-card/40 ${className}`}
    >
      <div
        className={`bg-fd-background p-4 sm:p-6 ${stageClassName}`}
        style={getSpecimenCanvasStyle(themeOverride)}
      >
        {children}
      </div>
      {code && (
        <div className="flex items-center justify-between gap-3 border-t border-fd-border bg-fd-card/60 px-3.5 py-2.5">
          <pre className="min-w-0 flex-1 overflow-x-auto font-mono text-[11px] leading-relaxed text-fd-muted-foreground">
            <code>{code}</code>
          </pre>
          <CopyActionButton value={code} label={codeLabel ?? "Copy"} />
        </div>
      )}
    </figure>
  );
}

export interface DoDontSide {
  title?: string;
  description: string;
  metric?: string;
  canvasTheme?: "light" | "dark";
  canvasStyle?: React.CSSProperties;
  preview: ReactNode;
}

/**
 * Standardized Do / Don't comparison card.
 * Outer cards always follow the active documentation theme; only the inner
 * specimen canvas adopts a light, dark, or intentionally incorrect background.
 */
export function DoDontComparison({
  doItem,
  dontItem,
  className = "",
}: {
  doItem: DoDontSide;
  dontItem: DoDontSide;
  className?: string;
}) {
  return (
    <div className={`not-prose my-5 grid gap-4 sm:grid-cols-2 ${className}`}>
      <div className="flex flex-col rounded-xl border border-fd-border bg-fd-card/50 p-3.5">
        <div
          className="flex min-h-[120px] items-center justify-center rounded-lg border border-fd-border/60 bg-fd-background p-5"
          style={{ ...getSpecimenCanvasStyle(doItem.canvasTheme), ...doItem.canvasStyle }}
        >
          {doItem.preview}
        </div>
        <div className="mt-3 space-y-1 px-0.5">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-fd-foreground">
              <CheckCircle
                size={16}
                weight="regular"
                className="shrink-0 text-[var(--success)]"
                aria-hidden="true"
              />
              <span>Do</span>
            </span>
            {doItem.metric && (
              <span className="text-[11px] font-medium tabular-nums text-fd-muted-foreground">
                {doItem.metric}
              </span>
            )}
          </div>
          {doItem.title && (
            <div className="text-xs font-medium text-fd-foreground">{doItem.title}</div>
          )}
          <p className="text-xs leading-relaxed text-fd-muted-foreground">
            {doItem.description}
          </p>
        </div>
      </div>

      <div className="flex flex-col rounded-xl border border-fd-border bg-fd-card/50 p-3.5">
        <div
          className="flex min-h-[120px] items-center justify-center rounded-lg border border-fd-border/60 bg-fd-background p-5"
          style={{ ...getSpecimenCanvasStyle(dontItem.canvasTheme), ...dontItem.canvasStyle }}
        >
          {dontItem.preview}
        </div>
        <div className="mt-3 space-y-1 px-0.5">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-fd-foreground">
              <XCircle
                size={16}
                weight="regular"
                className="shrink-0 text-[var(--destructive)]"
                aria-hidden="true"
              />
              <span>Don&apos;t</span>
            </span>
            {dontItem.metric && (
              <span className="text-[11px] font-medium tabular-nums text-fd-muted-foreground">
                {dontItem.metric}
              </span>
            )}
          </div>
          {dontItem.title && (
            <div className="text-xs font-medium text-fd-foreground">{dontItem.title}</div>
          )}
          <p className="text-xs leading-relaxed text-fd-muted-foreground">
            {dontItem.description}
          </p>
        </div>
      </div>
    </div>
  );
}
