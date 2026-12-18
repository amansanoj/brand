import { useEffect, useRef, useState } from "react";
import { CaretDown, Check, Monitor, Moon, Sun } from "@phosphor-icons/react";
import { type SerializedPageTree, useFumadocsLoader } from "fumadocs-core/source/client";
import type { TOCItemType } from "fumadocs-core/toc";
import { DocsLayout, useSpaciousLayout } from "fumadocs-ui/layouts/spacious";
import {
  DocsDescription,
  DocsPage,
  DocsTitle,
  EditOnGitHub,
  MarkdownCopyButton,
  PageLastUpdate,
  ViewOptionsPopover,
} from "fumadocs-ui/layouts/spacious/page";
import { Provider, type ProviderProps } from "@/components/provider";
import { baseOptions } from "@/lib/layout.shared";

export interface DocsProps extends ProviderProps {
  tree: SerializedPageTree;
  title: string;
  description?: string;
  toc: TOCItemType[];
  markdownUrl: string;
  githubUrl: string;
  lastModified?: string;
}

type ThemeMode = "light" | "dark" | "system";

const THEME_OPTIONS: readonly { value: ThemeMode; label: string; Icon: typeof Sun }[] = [
  { value: "light", label: "Light", Icon: Sun },
  { value: "dark", label: "Dark", Icon: Moon },
  { value: "system", label: "System", Icon: Monitor },
];

function applyThemeMode(mode: ThemeMode) {
  try {
    localStorage.setItem("theme", mode);
  } catch {
    // Ignore storage errors in private contexts
  }
  const prefersDark =
    typeof window !== "undefined" &&
    window.matchMedia?.("(prefers-color-scheme: dark)").matches;
  const isDark = mode === "dark" || (mode === "system" && prefersDark);
  document.documentElement.classList.toggle("dark", isDark);
  document.documentElement.style.colorScheme = isDark ? "dark" : "light";
}

function ThemeDropdown() {
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<ThemeMode>("system");
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("theme");
      if (saved === "light" || saved === "dark" || saved === "system") {
        setMode(saved);
      } else {
        setMode(document.documentElement.classList.contains("dark") ? "dark" : "light");
      }
    } catch {
      setMode("system");
    }
  }, []);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const ActiveIcon =
    THEME_OPTIONS.find((opt) => opt.value === mode)?.Icon ?? Monitor;

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        aria-label={`Theme: ${mode}`}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="inline-flex h-8 items-center gap-1 rounded-md border border-fd-border bg-fd-background px-2 text-xs font-medium text-fd-muted-foreground transition-colors duration-150 hover:bg-fd-accent hover:text-fd-accent-foreground focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-fd-ring"
      >
        <ActiveIcon size={15} weight="regular" aria-hidden="true" />
        <CaretDown size={11} weight="bold" aria-hidden="true" className="opacity-70" />
      </button>

      {open && (
        <div
          role="menu"
          aria-label="Choose theme"
          className="absolute right-0 top-full z-50 mt-1.5 w-32 rounded-lg border border-fd-border bg-fd-popover p-1 shadow-md"
        >
          {THEME_OPTIONS.map(({ value, label, Icon }) => {
            const active = mode === value;
            return (
              <button
                key={value}
                type="button"
                role="menuitemradio"
                aria-checked={active}
                onClick={() => {
                  setMode(value);
                  applyThemeMode(value);
                  setOpen(false);
                }}
                className={`flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-xs font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-fd-ring ${
                  active
                    ? "bg-fd-accent text-fd-accent-foreground"
                    : "text-fd-muted-foreground hover:bg-fd-secondary hover:text-fd-foreground"
                }`}
              >
                <Icon size={14} weight="regular" aria-hidden="true" />
                <span className="flex-1">{label}</span>
                {active && <Check size={12} weight="bold" aria-hidden="true" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

function DirectHeaderActions({ className = "" }: { className?: string }) {
  const { menuItems } = useSpaciousLayout();
  const iconItems = menuItems.filter((item) => item.type === "icon");

  return (
    <div className={`ml-auto flex shrink-0 items-center gap-1 ${className}`}>
      <div className="flex items-center gap-0.5 text-fd-muted-foreground max-sm:hidden">
        {iconItems.map((item, i) => (
          <a
            key={i}
            href={item.url}
            target={item.external ? "_blank" : undefined}
            rel={item.external ? "noreferrer noopener" : undefined}
            aria-label={item.label}
            title={item.label}
            className="inline-flex size-8 items-center justify-center rounded-md transition-colors duration-150 hover:bg-fd-accent hover:text-fd-accent-foreground focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-fd-ring"
          >
            {item.icon}
          </a>
        ))}
      </div>
      <span className="mx-1 h-4 w-px bg-fd-border max-sm:hidden" aria-hidden="true" />
      <ThemeDropdown />
    </div>
  );
}

export function Docs({
  tree,
  title,
  description,
  toc,
  markdownUrl,
  githubUrl,
  lastModified,
  children,
  ...props
}: DocsProps) {
  const data = useFumadocsLoader({ tree });

  return (
    <Provider {...props}>
      <DocsLayout
        {...baseOptions()}
        tree={data.tree}
        slots={{ actions: DirectHeaderActions }}
      >
        <DocsPage toc={toc} tableOfContent={{ style: "clerk" }}>
          <header className="space-y-2 border-b border-fd-border pb-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div className="min-w-0 flex-1 space-y-1.5">
                <DocsTitle>{title}</DocsTitle>
                {description && <DocsDescription className="mb-0">{description}</DocsDescription>}
              </div>
              <div className="flex shrink-0 items-center gap-1.5 sm:pt-1">
                <MarkdownCopyButton markdownUrl={markdownUrl} />
                <ViewOptionsPopover markdownUrl={markdownUrl} githubUrl={githubUrl} />
              </div>
            </div>
          </header>
          {children}
          <footer className="mt-10 flex flex-wrap items-center justify-between gap-3 border-t border-fd-border pt-5 text-xs text-fd-muted-foreground">
            <EditOnGitHub href={githubUrl} />
            {lastModified && <PageLastUpdate date={new Date(lastModified)} />}
          </footer>
        </DocsPage>
      </DocsLayout>
    </Provider>
  );
}
