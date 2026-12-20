import type { APIRoute } from "astro";
import { DOC_SECTIONS, getOrderedPages } from "@/lib/source";

export const prerender = true;

const BASE = "https://brand.amansanoj.com";

export const GET: APIRoute = () => {
  const pages = getOrderedPages();
  const lines: string[] = [
    "# @amansanoj/brand design system documentation",
    "",
    "> Aman Sanoj's design system. The canonical reference for visual identity, design foundations, interface patterns and implementation standards.",
    "",
    "## Canonical machine-readable files",
    `- [Full documentation corpus](${BASE}/llms-full.txt): Complete documentation with expanded token tables`,
    `- [Canonical tokens JSON](${BASE}/tokens.json): Authoritative HEX, RGB, OKLCH, typography, spacing, radius, shadow and motion tokens`,
    `- [Canonical CSS variables](${BASE}/globals.css): :root and .dark OKLCH custom properties`,
    `- [Static search index](${BASE}/api/search.json): Pre-built ZBSearch index`,
    "",
    "## Sections and pages",
  ];

  for (const sec of DOC_SECTIONS) {
    const secPages = pages.filter((p) =>
      sec.slug === "getting-started"
        ? p.slugs.length === 0 || p.slugs[0] === "getting-started"
        : p.slugs[0] === sec.slug,
    );
    if (secPages.length === 0) continue;
    lines.push(
      `- [${sec.title}](${BASE}/${sec.slug}/llms-full.txt): Complete ${sec.title} section`,
    );
    for (const p of secPages) {
      const slugPart = p.slugs.length > 0 ? p.slugs.join("/") : "index";
      const desc = p.data.description ? `: ${p.data.description}` : "";
      lines.push(`  - [${p.data.title}](${BASE}/${slugPart}.md)${desc}`);
    }
  }

  return new Response(lines.join("\n") + "\n", {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
};
