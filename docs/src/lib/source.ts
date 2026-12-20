import { createElement } from "react";
import { getCollection } from "astro:content";
import { loader } from "fumadocs-core/source";
import { toFumadocsSource } from "@fumadocs/astro/source";
import {
  ArrowsLeftRight,
  Bell,
  BookOpen,
  BracketsCurly,
  CheckSquare,
  CircleHalf,
  Code,
  Compass,
  CursorClick,
  DownloadSimple,
  FileCode,
  FileText,
  FlowArrow,
  GitBranch,
  Hexagon,
  Layout,
  MagnifyingGlass,
  Package,
  Palette,
  Robot,
  Scales,
  ShieldCheck,
  Sparkle,
  Square,
  SquaresFour,
  Stack,
  SunHorizon,
  Table,
  TerminalWindow,
  TextT,
  Warning,
} from "@phosphor-icons/react";
import {
  AstroIcon,
  HtmlIcon,
  ReactIcon,
  TailwindIcon,
  TypeScriptIcon,
} from "@/components/icons/BrandIcons";
import { expandSpecimensToMarkdown } from "@/lib/markdown";

const PHOSPHOR_ICONS = {
  AlertTriangle: Warning,
  ArrowRightLeft: ArrowsLeftRight,
  Bell,
  BookOpen,
  Bot: Robot,
  Boxes: Stack,
  CheckSquare,
  Code2: Code,
  Compass,
  Contrast: CircleHalf,
  Download: DownloadSimple,
  FileCode2: FileCode,
  FileText,
  FolderGit2: GitBranch,
  Hexagon,
  Layers: Stack,
  LayoutGrid: SquaresFour,
  MousePointerClick: CursorClick,
  Package,
  Palette,
  PanelTop: Layout,
  Scale: Scales,
  Search: MagnifyingGlass,
  ShieldCheck,
  Sparkles: Sparkle,
  Square,
  SunMoon: SunHorizon,
  TableProperties: Table,
  Terminal: TerminalWindow,
  Type: TextT,
  Workflow: FlowArrow,
  BracketsCurly,
} as const;

const BRAND_ICONS = {
  Astro: AstroIcon,
  Html: HtmlIcon,
  React: ReactIcon,
  Tailwind: TailwindIcon,
  TypeScript: TypeScriptIcon,
} as const;

export const source = loader(
  toFumadocsSource(await getCollection("docs"), await getCollection("meta")),
  {
    baseUrl: "/",
    icon(icon) {
      if (!icon) return undefined;
      if (icon in BRAND_ICONS) {
        return createElement(BRAND_ICONS[icon as keyof typeof BRAND_ICONS], {
          size: 16,
        });
      }
      if (icon in PHOSPHOR_ICONS) {
        return createElement(PHOSPHOR_ICONS[icon as keyof typeof PHOSPHOR_ICONS], {
          size: 16,
          weight: "regular",
        });
      }
      return undefined;
    },
  },
);

export const DOC_SECTIONS = [
  { slug: "getting-started", title: "Getting started" },
  { slug: "integrations", title: "Integrations" },
  { slug: "foundations", title: "Foundations" },
  { slug: "identity", title: "Brand identity" },
  { slug: "patterns", title: "Interface patterns" },
  { slug: "guidelines", title: "Design guidelines" },
  { slug: "engineering", title: "Engineering" },
  { slug: "agents", title: "AI agents" },
  { slug: "reference", title: "Reference" },
] as const;

export async function renderPageMarkdown(
  page: ReturnType<typeof source.getPages>[number],
): Promise<string> {
  const processed = await page.data.getText("processed");
  const expanded = expandSpecimensToMarkdown(processed);
  const desc = page.data.description ? `\n\n${page.data.description}` : "";
  const urlPath = page.url.endsWith("/") ? page.url : `${page.url}/`;
  return `# ${page.data.title} (https://brand.amansanoj.com${urlPath})${desc}\n\n${expanded}`;
}

/**
 * Return all documentation pages in authoritative navigation order
 * (matching docs/content/docs/meta.json and the Fumadocs sidebar).
 */
export function getOrderedPages(): ReturnType<typeof source.getPages> {
  const allPages = source.getPages();
  const byUrl = new Map(allPages.map((p) => [p.url, p]));
  const ordered: ReturnType<typeof source.getPages> = [];
  const seen = new Set<string>();

  const walk = (nodes: unknown[]) => {
    for (const node of nodes) {
      if (!node || typeof node !== "object") continue;
      const item = node as { type?: string; url?: string; children?: unknown[] };
      if (item.type === "page" && item.url && byUrl.has(item.url) && !seen.has(item.url)) {
        ordered.push(byUrl.get(item.url)!);
        seen.add(item.url);
      } else if (Array.isArray(item.children)) {
        walk(item.children);
      }
    }
  };

  walk(source.getPageTree().children as unknown[]);

  // Append any pages not listed in meta.json so nothing is ever silently dropped.
  for (const page of allPages) {
    if (!seen.has(page.url)) ordered.push(page);
  }
  return ordered;
}

export async function getSectionMarkdown(sectionSlug: string): Promise<string> {
  const pages = getOrderedPages().filter((page) => {
    if (sectionSlug === "getting-started") {
      return page.slugs.length === 0 || page.slugs[0] === "getting-started";
    }
    return page.slugs[0] === sectionSlug;
  });
  const parts = await Promise.all(pages.map((p) => renderPageMarkdown(p)));
  return parts.join("\n\n---\n\n");
}

export async function getFullMarkdown(): Promise<string> {
  const pages = getOrderedPages();
  const parts = await Promise.all(pages.map((p) => renderPageMarkdown(p)));
  return parts.join("\n\n---\n\n") + "\n";
}
