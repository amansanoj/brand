import { useRef, useState } from "react";
import {
  ArrowRight,
  CaretRight,
  CheckCircle,
  CircleNotch,
  DownloadSimple,
  Info,
  MagnifyingGlass,
  Plus,
  Trash,
  Warning,
  X,
  XCircle,
} from "@phosphor-icons/react";
import { BrandLogo } from "@/components/BrandLogo";
import { DoDontComparison, EmptyState, SpecimenFigure } from "@/components/specimens/ui";

const BUTTON_SNIPPET = `<button
  class="inline-flex h-9 items-center gap-2 rounded-md
         bg-[var(--primary)] px-4 text-sm font-medium
         text-[var(--primary-foreground)]
         focus-visible:outline-2 focus-visible:outline-offset-2
         focus-visible:outline-[var(--ring)]"
>
  Save changes
</button>`;

const NAV_SNIPPET = `<header class="flex items-center justify-between border-b border-[var(--border)] bg-[var(--background)] px-4 py-2.5">
  <a href="/" class="flex items-center gap-2 font-semibold text-[var(--primary)]">Workspace</a>
  <button class="inline-flex items-center gap-2 rounded-md border border-[var(--border)] bg-[var(--muted)] px-2.5 py-1 text-xs text-[var(--muted-foreground)]">
    Search <kbd class="font-mono text-[10px]">⌘K</kbd>
  </button>
</header>`;

const FORM_SNIPPET = `<label class="block space-y-1 text-xs">
  <span class="font-medium text-[var(--text)]">Package scope</span>
  <input aria-invalid="true" aria-describedby="scope-err" class="w-full rounded-md border border-[var(--destructive)] bg-[var(--background)] px-3 py-2 text-xs" />
  <p id="scope-err" class="text-[11px] text-[var(--destructive)]">Scope must start with @.</p>
</label>`;

const OVERLAY_SNIPPET = `<dialog open class="rounded-xl border border-[var(--border)] bg-[var(--background)] p-5 shadow-lg">
  <h3 class="font-display text-sm font-semibold">Reset theme preference?</h3>
  <p class="mt-1 text-xs text-[var(--muted-foreground)]">Reverts to your system appearance.</p>
</dialog>`;

const STATUS_ITEMS = [
  {
    label: "Success",
    bg: "var(--success)",
    fg: "var(--success-foreground)",
    Icon: CheckCircle,
    note: "Token validation passed across all 288 canonical color values.",
  },
  {
    label: "Warning",
    bg: "var(--warning)",
    fg: "var(--warning-foreground)",
    Icon: Warning,
    note: "Contrast ratio is below the 7.0:1 AAA target.",
  },
  {
    label: "Destructive",
    bg: "var(--destructive)",
    fg: "var(--destructive-foreground)",
    Icon: XCircle,
    note: "Retired color value detected in stylesheet.",
  },
  {
    label: "Info",
    bg: "var(--info)",
    fg: "var(--info-foreground)",
    Icon: Info,
    note: "Canonical design system is active.",
  },
];

function ButtonsShowcase() {
  const [loading, setLoading] = useState(false);

  function triggerLoading() {
    setLoading(true);
    setTimeout(() => setLoading(false), 1200);
  }

  return (
    <div className="space-y-6">
      <SpecimenFigure code={BUTTON_SNIPPET} stageClassName="space-y-6">
        {/* Variants */}
        <div className="space-y-2.5">
          <div className="text-xs font-medium text-fd-muted-foreground">Variants</div>
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              className="inline-flex h-9 items-center gap-1.5 rounded-md bg-[var(--primary)] px-3.5 text-xs font-medium text-[var(--primary-foreground)] transition-opacity duration-150 hover:opacity-90 active:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ring)]"
            >
              <span>Primary</span>
              <ArrowRight size={13} weight="regular" aria-hidden="true" />
            </button>
            <button
              type="button"
              className="inline-flex h-9 items-center gap-1.5 rounded-md bg-[var(--secondary)] px-3.5 text-xs font-semibold text-[#1a1a1a] transition-opacity duration-150 hover:opacity-90 active:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ring)]"
            >
              <span>Secondary gold</span>
            </button>
            <button
              type="button"
              className="inline-flex h-9 items-center gap-1.5 rounded-md border border-fd-border bg-fd-background px-3.5 text-xs font-medium text-fd-foreground transition-colors duration-150 hover:border-fd-primary/50 hover:bg-fd-accent/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ring)]"
            >
              <span>Outline</span>
            </button>
            <button
              type="button"
              className="inline-flex h-9 items-center gap-1.5 rounded-md px-3.5 text-xs font-medium text-fd-foreground transition-colors duration-150 hover:bg-fd-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ring)]"
            >
              <span>Ghost</span>
            </button>
            <button
              type="button"
              className="inline-flex h-9 items-center gap-1.5 rounded-md bg-[var(--destructive)] px-3.5 text-xs font-medium text-[var(--destructive-foreground)] transition-opacity duration-150 hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ring)]"
            >
              <Trash size={13} weight="regular" aria-hidden="true" />
              <span>Destructive</span>
            </button>
          </div>
        </div>

        {/* Sizes, Icon-only, Loading, Disabled, Group */}
        <div className="grid gap-5 border-t border-fd-border pt-5 sm:grid-cols-2">
          <div className="space-y-2.5">
            <div className="text-xs font-medium text-fd-muted-foreground">Sizes and icon-only</div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                className="inline-flex h-7 items-center rounded-md bg-[var(--primary)] px-2.5 text-[11px] font-medium text-[var(--primary-foreground)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ring)]"
              >
                Small
              </button>
              <button
                type="button"
                className="inline-flex h-9 items-center rounded-md bg-[var(--primary)] px-3.5 text-xs font-medium text-[var(--primary-foreground)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ring)]"
              >
                Default
              </button>
              <button
                type="button"
                className="inline-flex h-11 items-center rounded-md bg-[var(--primary)] px-5 text-sm font-medium text-[var(--primary-foreground)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ring)]"
              >
                Large
              </button>
              <button
                type="button"
                aria-label="Add item"
                className="inline-flex size-9 items-center justify-center rounded-md border border-fd-border bg-fd-background text-fd-foreground transition-colors hover:bg-fd-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ring)]"
              >
                <Plus size={15} weight="regular" aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="space-y-2.5">
            <div className="text-xs font-medium text-fd-muted-foreground">Loading, disabled and group</div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={loading}
                onClick={triggerLoading}
                className="inline-flex h-9 items-center gap-1.5 rounded-md bg-[var(--primary)] px-3.5 text-xs font-medium text-[var(--primary-foreground)] disabled:opacity-70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ring)]"
              >
                {loading ? (
                  <CircleNotch size={13} weight="regular" className="animate-spin" aria-hidden="true" />
                ) : (
                  <DownloadSimple size={13} weight="regular" aria-hidden="true" />
                )}
                <span>{loading ? "Saving…" : "Run action"}</span>
              </button>
              <button
                type="button"
                disabled
                className="inline-flex h-9 cursor-not-allowed items-center rounded-md bg-fd-secondary px-3.5 text-xs font-medium text-fd-muted-foreground opacity-60"
              >
                Disabled
              </button>
              <div className="inline-flex overflow-hidden rounded-md border border-fd-border">
                <button
                  type="button"
                  className="bg-fd-background px-3 py-1.5 text-xs font-medium text-fd-foreground hover:bg-fd-secondary"
                >
                  Light
                </button>
                <button
                  type="button"
                  className="border-l border-fd-border bg-fd-accent px-3 py-1.5 text-xs font-medium text-fd-accent-foreground"
                >
                  Dark
                </button>
              </div>
            </div>
          </div>
        </div>
      </SpecimenFigure>

      <DoDontComparison
        doItem={{
          description: "Pair gold-filled buttons with dark ink (#1a1a1a) for crisp AAA contrast.",
          metric: "8.16:1 AAA",
          canvasTheme: "light",
          preview: (
            <span className="inline-flex h-9 items-center rounded-md bg-[#f0a133] px-4 text-xs font-semibold text-[#1a1a1a]">
              Publish release
            </span>
          ),
        }}
        dontItem={{
          description: "Light (#fafafa) text on #f0a133 gold buttons fails WCAG contrast.",
          metric: "2.04:1 Fail",
          canvasTheme: "light",
          preview: (
            <span className="inline-flex h-9 items-center rounded-md bg-[#f0a133] px-4 text-xs font-semibold text-[#fafafa]">
              Publish release
            </span>
          ),
        }}
      />
    </div>
  );
}

function NavigationShowcase() {
  const [navTab, setNavTab] = useState<"tokens" | "assets" | "docs">("tokens");

  return (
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
                  aria-current={active ? "page" : undefined}
                  className={`rounded-md px-2.5 py-1 text-xs font-medium capitalize transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-[var(--ring)] ${
                    active
                      ? "bg-[var(--primary)] text-[var(--primary-foreground)]"
                      : "text-fd-muted-foreground hover:bg-fd-secondary hover:text-fd-foreground"
                  }`}
                >
                  {tab}
                </button>
              );
            })}
          </nav>
        </div>

        <button
          type="button"
          className="inline-flex items-center gap-2 rounded-md border border-fd-border bg-fd-card px-2.5 py-1.5 text-xs text-fd-muted-foreground transition-colors hover:border-fd-primary/50 hover:text-fd-foreground focus-visible:outline-2 focus-visible:outline-[var(--ring)]"
        >
          <MagnifyingGlass size={13} weight="regular" aria-hidden="true" />
          <span>Search</span>
          <kbd className="rounded border border-fd-border px-1 font-mono text-[10px]">⌘K</kbd>
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-1.5 px-4 py-3 text-xs text-fd-muted-foreground">
        <span>Foundations</span>
        <CaretRight size={11} weight="bold" aria-hidden="true" />
        <span className="font-medium text-fd-foreground capitalize">{navTab}</span>
      </div>
    </SpecimenFigure>
  );
}

function FormsShowcase() {
  const [scope, setScope] = useState("amansanoj/brand");
  const [format, setFormat] = useState("oklch");
  const [strict, setStrict] = useState(true);
  const [theme, setTheme] = useState("system");
  const scopeInvalid = !scope.startsWith("@");

  return (
    <SpecimenFigure code={FORM_SNIPPET}>
      <form className="grid gap-4 sm:grid-cols-2" onSubmit={(e) => e.preventDefault()}>
        <label className="block space-y-1.5 text-xs">
          <span className="font-medium text-fd-foreground">
            Package scope <span className="text-[var(--destructive)]">*</span>
          </span>
          <input
            type="text"
            value={scope}
            onChange={(e) => setScope(e.target.value)}
            aria-invalid={scopeInvalid}
            aria-describedby="specimen-scope-err"
            className={`w-full rounded-md border bg-fd-background px-3 py-2 text-xs text-fd-foreground focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--ring)] ${
              scopeInvalid ? "border-[var(--destructive)]" : "border-fd-border"
            }`}
          />
          {scopeInvalid ? (
            <p id="specimen-scope-err" className="text-[11px] font-medium text-[var(--destructive)]">
              Scope must begin with @ (for example, @amansanoj/brand).
            </p>
          ) : (
            <p id="specimen-scope-err" className="text-[11px] font-medium text-[var(--success)]">
              Valid npm scope.
            </p>
          )}
        </label>

        <label className="block space-y-1.5 text-xs">
          <span className="font-medium text-fd-foreground">Default color format</span>
          <select
            value={format}
            onChange={(e) => setFormat(e.target.value)}
            className="w-full rounded-md border border-fd-border bg-fd-background px-3 py-2 text-xs text-fd-foreground focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--ring)]"
          >
            <option value="oklch">OKLCH</option>
            <option value="hex">HEX</option>
            <option value="rgb">RGB</option>
          </select>
        </label>

        <label className="block space-y-1.5 text-xs sm:col-span-2">
          <span className="font-medium text-fd-foreground">Release notes</span>
          <textarea
            rows={2}
            placeholder="Summarize token or documentation updates…"
            className="w-full rounded-md border border-fd-border bg-fd-background px-3 py-2 text-xs text-fd-foreground placeholder:text-fd-muted-foreground focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--ring)]"
          />
        </label>

        <div className="flex flex-wrap items-center gap-4 text-xs text-fd-foreground">
          <label className="inline-flex cursor-pointer items-center gap-2">
            <input
              type="checkbox"
              checked={strict}
              onChange={(e) => setStrict(e.target.checked)}
              className="size-3.5 rounded accent-[var(--primary)]"
            />
            <span>Enforce AAA contrast</span>
          </label>
          <fieldset className="flex items-center gap-3">
            <legend className="sr-only">Default theme</legend>
            {["light", "dark", "system"].map((opt) => (
              <label key={opt} className="inline-flex cursor-pointer items-center gap-1.5 capitalize">
                <input
                  type="radio"
                  name="specimen-theme"
                  value={opt}
                  checked={theme === opt}
                  onChange={() => setTheme(opt)}
                  className="accent-[var(--primary)]"
                />
                <span>{opt}</span>
              </label>
            ))}
          </fieldset>
        </div>

      </form>
    </SpecimenFigure>
  );
}

function CardsOverlaysShowcase() {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  function openDialog() {
    const dialog = dialogRef.current;
    if (!dialog || dialog.open) return;
    dialog.showModal();
    closeRef.current?.focus();
  }

  function closeDialog() {
    dialogRef.current?.close();
  }

  function handleDialogClose() {
    triggerRef.current?.focus();
  }

  function handleDialogClick(e: React.MouseEvent<HTMLDialogElement>) {
    if (e.target === e.currentTarget) {
      closeDialog();
    }
  }

  function handleDialogKeyDown(e: React.KeyboardEvent<HTMLDialogElement>) {
    if (e.key !== "Tab") return;
    const dialog = dialogRef.current;
    if (!dialog) return;
    const focusables = Array.from(
      dialog.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
      ),
    ).filter((el) => el.offsetParent !== null);
    if (focusables.length === 0) return;
    const first = focusables[0]!;
    const last = focusables[focusables.length - 1]!;
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  }

  return (
    <div className="space-y-6">
      <SpecimenFigure code={OVERLAY_SNIPPET} stageClassName="space-y-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <article className="rounded-lg border border-fd-border bg-fd-card/50 p-4">
            <h2 className="font-display text-sm font-semibold text-fd-foreground">
              Contained card surface
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-fd-muted-foreground">
              Use bordered cards only when grouping distinct actionable items in a grid.
            </p>
            <button
              ref={triggerRef}
              type="button"
              onClick={openDialog}
              className="mt-3 inline-flex h-8 items-center rounded-md border border-fd-border bg-fd-background px-3 text-xs font-medium text-fd-foreground transition-colors hover:border-fd-primary/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ring)]"
            >
              Open confirmation dialog
            </button>
          </article>

          <EmptyState
            title="No overrides configured"
            description="All surfaces inherit the canonical design tokens."
          />
        </div>

        <dialog
          ref={dialogRef}
          aria-labelledby="specimen-dialog-title"
          aria-describedby="specimen-dialog-desc"
          onClose={handleDialogClose}
          onClick={handleDialogClick}
          onKeyDown={handleDialogKeyDown}
          className="m-auto w-[calc(100%-2rem)] max-w-sm rounded-xl border border-fd-border bg-fd-background p-0 text-fd-foreground shadow-lg backdrop:bg-black/45"
        >
          <div className="p-5">
            <div className="flex items-start justify-between gap-2">
              <h2 id="specimen-dialog-title" className="font-display text-sm font-semibold text-fd-foreground">
                Reset theme preference?
              </h2>
              <button
                ref={closeRef}
                type="button"
                aria-label="Close dialog"
                onClick={closeDialog}
                className="rounded-md p-1 text-fd-muted-foreground hover:bg-fd-secondary hover:text-fd-foreground focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--ring)]"
              >
                <X size={15} weight="regular" aria-hidden="true" />
              </button>
            </div>
            <p id="specimen-dialog-desc" className="mt-1.5 text-xs leading-relaxed text-fd-muted-foreground">
              This restores system color-scheme tracking across all pages. Press Escape to cancel.
            </p>
            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                onClick={closeDialog}
                className="h-8 rounded-md border border-fd-border px-3 text-xs font-medium text-fd-foreground hover:bg-fd-secondary focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--ring)]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={closeDialog}
                className="h-8 rounded-md bg-[var(--primary)] px-3 text-xs font-medium text-[var(--primary-foreground)] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--ring)]"
              >
                Reset
              </button>
            </div>
          </div>
        </dialog>
      </SpecimenFigure>

      <DoDontComparison
        doItem={{
          description: "Use whitespace and a single divider line for sequential documentation sections.",
          preview: (
            <div className="w-full max-w-[220px] space-y-2 text-left">
              <div className="text-xs font-semibold text-fd-foreground">Section A</div>
              <div className="h-1.5 w-4/5 rounded bg-fd-secondary" />
              <div className="border-t border-fd-border pt-2 text-xs font-semibold text-fd-foreground">
                Section B
              </div>
              <div className="h-1.5 w-3/5 rounded bg-fd-secondary" />
            </div>
          ),
        }}
        dontItem={{
          description: "Avoid nesting cards inside cards; stacked borders create unnecessary visual noise.",
          preview: (
            <div className="w-full max-w-[220px] rounded-lg border border-fd-border p-2.5 text-left">
              <div className="rounded-md border border-fd-border p-2">
                <div className="rounded border border-fd-border p-2 text-xs font-medium text-fd-foreground">
                  Nested box
                </div>
              </div>
            </div>
          ),
        }}
      />
    </div>
  );
}

function FeedbackShowcase() {
  return (
    <SpecimenFigure stageClassName="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2">
        {STATUS_ITEMS.map(({ label, bg, fg, Icon, note }) => (
          <div
            key={label}
            className="flex items-start gap-2.5 rounded-lg border border-fd-border bg-fd-card/40 p-3"
          >
            <span
              className="inline-flex shrink-0 items-center gap-1 rounded px-2 py-0.5 text-[11px] font-semibold"
              style={{ backgroundColor: bg, color: fg }}
            >
              <Icon size={12} weight="bold" aria-hidden="true" />
              <span>{label}</span>
            </span>
            <p className="text-xs leading-relaxed text-fd-muted-foreground">{note}</p>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-4 border-t border-fd-border pt-4">
        <div className="inline-flex items-center gap-2 text-xs text-fd-muted-foreground">
          <CircleNotch size={14} weight="regular" className="animate-spin text-[var(--primary)]" aria-hidden="true" />
          <span>Validating contrast ratios…</span>
        </div>
        <div className="h-1.5 min-w-[140px] flex-1 overflow-hidden rounded-full bg-fd-secondary">
          <div className="h-full w-3/4 rounded-full bg-[var(--primary)]" />
        </div>
        <span className="text-xs font-medium tabular-nums text-fd-foreground">75%</span>
      </div>
    </SpecimenFigure>
  );
}

export function ComponentSpecimens({
  section = "all",
}: {
  section?: "all" | "buttons" | "navigation" | "forms" | "cards" | "feedback";
} = {}) {
  if (section === "buttons") return <ButtonsShowcase />;
  if (section === "navigation") return <NavigationShowcase />;
  if (section === "forms") return <FormsShowcase />;
  if (section === "cards") return <CardsOverlaysShowcase />;
  if (section === "feedback") return <FeedbackShowcase />;

  return (
    <div className="not-prose my-6 space-y-6">
      <ButtonsShowcase />
      <NavigationShowcase />
      <FormsShowcase />
      <CardsOverlaysShowcase />
      <FeedbackShowcase />
    </div>
  );
}
