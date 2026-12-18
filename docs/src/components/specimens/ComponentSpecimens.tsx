import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { copyToClipboard } from "@/lib/clipboard";

const BUTTON_SNIPPET = `<button class="rounded-md bg-[var(--primary)] px-3.5 py-2 text-xs font-medium text-[var(--primary-foreground)] hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ring)]">
  Primary Action
</button>
<button class="rounded-md bg-[var(--secondary)] px-3.5 py-2 text-xs font-semibold text-[#1a1a1a] hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ring)]">
  Secondary Gold
</button>`;

const FORM_SNIPPET = `<label class="block space-y-1.5 text-xs">
  <span class="font-medium text-[var(--text)]">Token Path</span>
  <input
    type="text"
    class="w-full rounded-md border border-[var(--border)] bg-[var(--background)] px-3 py-2 font-mono text-xs text-[var(--text)] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--ring)]"
  />
</label>`;

const STATUS_SNIPPET = `<span class="inline-flex items-center gap-1.5 rounded px-2 py-0.5 font-mono text-[11px] font-semibold bg-[var(--success)] text-[var(--success-foreground)]">
  Success
</span>`;

const STATUS_ITEMS = [
  { label: "Success", bg: "var(--success)", fg: "var(--success-foreground)", note: "Token validation passed" },
  { label: "Warning", bg: "var(--warning)", fg: "var(--warning-foreground)", note: "Contrast below 7.0:1 AAA" },
  { label: "Destructive", bg: "var(--destructive)", fg: "var(--destructive-foreground)", note: "Retired token detected" },
  { label: "Info", bg: "var(--info)", fg: "var(--info-foreground)", note: "v4.0.0 canonical release" },
];

function CopySnippetButton({ snippet, label }: { snippet: string; label: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      onClick={async (e) => {
        const ok = await copyToClipboard(snippet, e.currentTarget);
        if (ok) {
          setCopied(true);
          setTimeout(() => setCopied(false), 1200);
        }
      }}
      className="inline-flex items-center gap-1 rounded border border-fd-border bg-fd-background px-2 py-1 font-mono text-[11px] text-fd-muted-foreground transition-colors hover:text-fd-foreground"
    >
      {copied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
      {label}
    </button>
  );
}

export function ComponentSpecimens() {
  const [checked, setChecked] = useState(true);
  const [inputVal, setInputVal] = useState("tokens.color.hex.light.base.primary");
  const [format, setFormat] = useState("oklch");

  return (
    <div className="not-prose my-6 space-y-6">
      {/* Actions */}
      <section className="rounded-xl border border-fd-border bg-fd-card/50 p-4 space-y-3">
        <div className="flex items-center justify-between gap-2 border-b border-fd-border pb-2.5">
          <span className="font-display text-sm font-semibold text-fd-foreground">
            Buttons &amp; Interactive States (Illustrative)
          </span>
          <CopySnippetButton snippet={BUTTON_SNIPPET} label="Copy HTML" />
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            className="rounded-md bg-[var(--primary)] px-3.5 py-2 text-xs font-medium text-[var(--primary-foreground)] transition-opacity hover:opacity-90 active:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ring)]"
          >
            Primary Action
          </button>
          <button
            type="button"
            className="rounded-md bg-[var(--secondary)] px-3.5 py-2 text-xs font-semibold text-[#1a1a1a] transition-opacity hover:opacity-90 active:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ring)]"
          >
            Secondary Gold
          </button>
          <button
            type="button"
            className="rounded-md border border-fd-border bg-fd-background px-3.5 py-2 text-xs font-medium text-fd-foreground transition-colors hover:border-fd-primary active:bg-fd-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ring)]"
          >
            Outline Control
          </button>
          <button
            type="button"
            disabled
            className="cursor-not-allowed rounded-md border border-fd-border bg-fd-muted px-3.5 py-2 text-xs font-medium text-fd-muted-foreground opacity-60"
          >
            Disabled
          </button>
        </div>
      </section>

      {/* Form Controls */}
      <section className="rounded-xl border border-fd-border bg-fd-card/50 p-4 space-y-4">
        <div className="flex items-center justify-between gap-2 border-b border-fd-border pb-2.5">
          <span className="font-display text-sm font-semibold text-fd-foreground">
            Form Controls &amp; Focus Ring (Illustrative)
          </span>
          <CopySnippetButton snippet={FORM_SNIPPET} label="Copy HTML" />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="space-y-1.5 text-xs">
            <span className="font-medium text-fd-foreground">Token Path</span>
            <input
              type="text"
              value={inputVal}
              onChange={(e) => setInputVal(e.target.value)}
              className="w-full rounded-md border border-fd-border bg-fd-background px-3 py-2 font-mono text-xs text-fd-foreground focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--ring)]"
            />
          </label>
          <label className="space-y-1.5 text-xs">
            <span className="font-medium text-fd-foreground">Export Format</span>
            <select
              value={format}
              onChange={(e) => setFormat(e.target.value)}
              className="w-full rounded-md border border-fd-border bg-fd-background px-3 py-2 font-mono text-xs text-fd-foreground focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--ring)]"
            >
              <option value="oklch">OKLCH (globals.css default)</option>
              <option value="hex">HEX</option>
              <option value="rgb">RGB</option>
            </select>
          </label>
        </div>
        <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-fd-foreground">
          <input
            type="checkbox"
            checked={checked}
            onChange={(e) => setChecked(e.target.checked)}
            className="h-4 w-4 rounded accent-[var(--primary)]"
          />
          <span>Enforce WCAG 2.2 AAA contrast assertions in CI</span>
        </label>
      </section>

      {/* Semantic Status */}
      <section className="rounded-xl border border-fd-border bg-fd-card/50 p-4 space-y-3">
        <div className="flex items-center justify-between gap-2 border-b border-fd-border pb-2.5">
          <span className="font-display text-sm font-semibold text-fd-foreground">
            Semantic Status Indicators (from globals.css)
          </span>
          <CopySnippetButton snippet={STATUS_SNIPPET} label="Copy HTML" />
        </div>
        <div className="grid gap-2.5 sm:grid-cols-2">
          {STATUS_ITEMS.map((item) => (
            <div
              key={item.label}
              className="flex items-center justify-between gap-2 rounded-md border border-fd-border bg-fd-background p-3"
            >
              <span className="text-xs text-fd-muted-foreground">{item.note}</span>
              <span
                className="shrink-0 rounded px-2 py-0.5 font-mono text-[11px] font-semibold"
                style={{ backgroundColor: item.bg, color: item.fg }}
              >
                {item.label}
              </span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
