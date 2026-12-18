import { createElement } from "react";
import { getCollection } from "astro:content";
import { loader, llms } from "fumadocs-core/source";
import { toFumadocsSource } from "@fumadocs/astro/source";
import {
  ArrowRightLeft,
  BookOpen,
  Component,
  Contrast,
  Download,
  Hexagon,
  LayoutGrid,
  Palette,
  Sparkles,
  TableProperties,
  Type,
} from "lucide-react";

const ICONS = {
  BookOpen,
  Download,
  ArrowRightLeft,
  Palette,
  Type,
  LayoutGrid,
  Sparkles,
  Hexagon,
  Component,
  Contrast,
  TableProperties,
} as const;

export const source = loader(
  toFumadocsSource(await getCollection("docs"), await getCollection("meta")),
  {
    baseUrl: "/brand",
    icon(icon) {
      if (!icon || !(icon in ICONS)) return undefined;
      return createElement(ICONS[icon as keyof typeof ICONS], {
        strokeWidth: 1.75,
      });
    },
  },
);

export const docsLlms = llms(source, {
  renderPage: async (page) =>
    `# ${page.data.title} (${page.url})\n\n${page.data.description ? `${page.data.description}\n\n` : ""}${await page.data.getText("processed")}`,
});
