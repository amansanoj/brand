import { useEffect, useState } from "react";
import { CircleNotch, MagnifyingGlass, X } from "@phosphor-icons/react";
import { BrandLogo } from "@/components/BrandLogo";
import { EmptyState, SpecimenFigure } from "@/components/specimens/ui";

const NAV_SNIPPET = `<header class="flex items-center justify-between border-b border-[var(--border)] bg-[var(--background)] px-4 py-2.5">
  <a href="/" class="flex items-center gap-2 font-semibold text-[var(--primary)]">Brand</a>
  <button class="inline-flex items-center gap-2 rounded-md border border-[var(--border)] bg-[var(--muted)] px-2.5 py-1 text-xs text-[var(--muted-foreground)]">
    Search <kbd class="font-mono text-[10px]">⌘K</kbd>
  </button>
</header>`;

const FORM_SNIPPET = `<label class="block space-y-1 text-xs">
  <span class="font-medium text-[var(--text)]">Package Scope</span>
  <input aria-invalid="true" aria-describedby="scope-err" class="w-full rounded-md border border-[var(--destructive)] bg-[var(--background)] px-3 py-2 text-xs" />
  <p id="scope-err" class="text-[11px] text-[var(--destructive)]">Scope must start with @.</p>
</label>`;

const CARD_SNIPPET = `<article class="rounded-lg border border-[var(--border)] bg-[var(--card)] p-4">
  <h4 class="font-semibold text-[var(--text)]">@amansanoj/brand</h4>
  <p class="mt-1 text-xs text-[var(--muted-foreground)]">Canonical design tokens.</p>
</article>`;

const STATUS_ITEMS = [
  { label: "Success", bg: "var(--success)", fg: "var(--success-foreground)", note: "Token validation passed" },
  { label: "Warning", bg: "var(--warning)", fg: "var(--warning-foreground)", note: "Contrast below 7.0:1 AAA" },
  { label: "Destructive", bg: "var(--destructive)", fg: "var(--destructive-foreground)", note: "Retired token detected" },
  { label: "Info", bg: "var(--info)", fg: "var(--info-foreground)", note: "v4.0.0 canonical release" },
];

export function ComponentSpecimens({
  section = "all",
}: {
  section?: "all" | "buttons" | "navigation" | "forms" | "cards" | "feedback";
} = {}) {
  const [navTab, setNavTab] = useState<"tokens" | "assets" | "docs">("tokens");
  const [scope, setScope] = useState("amansanoj/brand");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);

  const showNav = section === "all" || section === "navigation";
  const showForms = section === "all" || section === "forms";
  const showCards = section === "all" || section === "cards" || section === "buttons";
  const showFeedback = section === "all" || section === "feedback";

  const scopeInvalid = !scope.startsWith("@");

  useEffect(() => {
    if (!dialogOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setDialogOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [dialogOpen]);

  function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (scopeInvalid) return;
    setSaving(true);
    setSaved(false);
    setTimeout(() => {
      setSaving(false);
      setSaved(true);
    }, 500);
  }

  return (
    <div className="not-prose my-6 space-y-6">
      {/* 1. Navigation & Search Bar */}
      {showNav && (
      <SpecimenFigure code={NAV_SNIPPET} stageClassName="p-0 sm:p-0">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-fd-border px-4 py-3">
          <div className="flex items-center gap-5">
            <span className="inline-flex items-center gap-2 font-display text-sm font-semibold text-fd-foreground">
              <BrandLogo className="h-3.5 w-auto text-[var(--primary)]" />
              <span>Workspace</span>
            </span>
            <nav aria-label="Sample navigation" className="flex items-center gap-1">
              {(["tokens", "assets", "docs"] as const).map((tab) => {
                const active = navTab === tab;
                return (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setNavTab(tab)}
                    className={`rounded-md px-2.5 py-1 text-xs font-medium capitalize transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-[var(--ring)] ${
                      active
                        ? "bg-[var(--primary)] text-[var(--primary-foreground)]"
                        : "text-fd-muted-foreground hover:text-fd-foreground"
                    }`}
                  >
                    {tab}
                  </button>
                );
              })}
            </nav>
          </div>
          <div className="inline-flex items-center gap-2 rounded-md border border-fd-border bg-fd-muted/60 px-2.5 py-1 text-xs text-fd-muted-foreground">
            <MagnifyingGlass size={14} weight="regular" aria-hidden="true" />
            <span>Search</span>
            <kbd className="font-mono text-[10px]">⌘K</kbd>
          </div>
        </div>
      </SpecimenFigure>
      )}

      {/* 2. Settings Form & Validation */}
      {(showForms || section === "buttons") && (
      <SpecimenFigure code={FORM_SNIPPET} stageClassName="space-y-4">
        <div className="flex items-baseline justify-between gap-2">
          <span className="font-display text-sm font-semibold text-fd-foreground">
            Settings Form &amp; Validation
          </span>
          {saved && (
            <span className="font-mono text-[11px] font-medium text-[var(--success)]">
              Saved
            </span>
          )}
        </div>

        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="space-y-1.5 text-xs">
              <span className="font-medium text-fd-foreground">Package Scope</span>
              <input
                type="text"
                value={scope}
                onChange={(e) => {
                  setScope(e.target.value);
                  setSaved(false);
                }}
                aria-invalid={scopeInvalid}
                aria-describedby="specimen-scope-msg"
                className={`w-full rounded-md border bg-fd-background px-3 py-2 font-mono text-xs text-fd-foreground focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--ring)] ${
                  scopeInvalid ? "border-[var(--destructive)]" : "border-fd-border"
                }`}
              />
              <p
                id="specimen-scope-msg"
                className={`text-[11px] ${
                  scopeInvalid ? "text-[var(--destructive)]" : "text-fd-muted-foreground"
                }`}
              >
                {scopeInvalid ? "Scope must begin with @ (e.g. @amansanoj/brand)." : "Valid npm scope format."}
              </p>
            </label>

            <label className="space-y-1.5 text-xs">
              <span className="font-medium text-fd-muted-foreground">Published Version (Disabled)</span>
              <input
                type="text"
                value="4.0.0"
                disabled
                className="w-full cursor-not-allowed rounded-md border border-fd-border bg-fd-muted px-3 py-2 font-mono text-xs text-fd-muted-foreground opacity-70"
              />
            </label>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="submit"
              disabled={scopeInvalid || saving}
              className="inline-flex items-center gap-1.5 rounded-md bg-[var(--primary)] px-3.5 py-2 text-xs font-medium text-[var(--primary-foreground)] transition-opacity duration-150 hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ring)]"
            >
              {saving && <CircleNotch size={14} weight="regular" className="animate-spin" aria-hidden="true" />}
              <span>{saving ? "Saving..." : "Save Settings"}</span>
            </button>
            <button
              type="button"
              onClick={() => setScope("@amansanoj/brand")}
              className="rounded-md border border-fd-border bg-fd-background px-3 py-2 text-xs font-medium text-fd-foreground transition-colors duration-150 hover:border-fd-primary/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ring)]"
            >
              Fix Scope
            </button>
            <button
              type="button"
              onClick={() => setDialogOpen(true)}
              className="rounded-md bg-[var(--secondary)] px-3 py-2 text-xs font-semibold text-[#1a1a1a] transition-opacity duration-150 hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ring)]"
            >
              Open Dialog
            </button>
          </div>
        </form>

        {dialogOpen && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Confirm token export"
            className="rounded-lg border border-fd-border bg-fd-popover p-4 shadow-lg"
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <h4 className="font-display text-sm font-semibold text-fd-foreground">
                  Dialog Preview
                </h4>
                <p className="mt-1 text-xs text-fd-muted-foreground">
                  Overlays use <code className="font-mono">zIndex.modal</code>, hairline borders, and Escape dismissal.
                </p>
              </div>
              <button
                type="button"
                aria-label="Close dialog"
                onClick={() => setDialogOpen(false)}
                className="rounded p-1 text-fd-muted-foreground hover:text-fd-foreground focus-visible:outline-2 focus-visible:outline-[var(--ring)]"
              >
                <X size={16} weight="regular" aria-hidden="true" />
              </button>
            </div>
          </div>
        )}
      </SpecimenFigure>
      )}

      {/* 3. Project Card & Empty State */}
      {showCards && (
      <SpecimenFigure code={CARD_SNIPPET} stageClassName="grid gap-4 md:grid-cols-2">
        <article className="flex flex-col justify-between rounded-lg border border-fd-border bg-fd-background p-4">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <span className="font-display text-sm font-semibold text-fd-foreground">
                @amansanoj/brand
              </span>
              <span
                className="rounded px-2 py-0.5 font-mono text-[10px] font-semibold"
                style={{ backgroundColor: "var(--success)", color: "var(--success-foreground)" }}
              >
                v4.0.0
              </span>
            </div>
            <p className="text-xs leading-relaxed text-fd-muted-foreground">
              Design tokens, OKLCH stylesheet, Tailwind config, and AS monogram assets.
            </p>
          </div>
          <div className="mt-4 flex items-center justify-between border-t border-fd-border/60 pt-3 font-mono text-[11px] text-fd-muted-foreground">
            <span>7 files · 47.6 kB</span>
            <span className="text-[var(--primary)]">Public package</span>
          </div>
        </article>

        <EmptyState
          title="No matching tokens"
          description="Try clearing your search query or switching to the All category."
        />
      </SpecimenFigure>
      )}

      {/* 4. Semantic Status Indicators */}
      {showFeedback && (
      <SpecimenFigure stageClassName="space-y-3">
        <div className="font-display text-sm font-semibold text-fd-foreground">
          Semantic Status Indicators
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
      </SpecimenFigure>
      )}
    </div>
  );
}
