import type { APIRoute } from "astro";
import { createFromSource } from "fumadocs-core/search/server";
import { source } from "@/lib/source";

export const prerender = true;

const SPECIMEN_TAG_PATTERN =
  /^<(?:AppIconSpecimens|BrandSnapshot|ColorPalette|TypographyPlayground|LayoutSpecimens|ElevationMotionSpecimens|LogoSpecimens|ComponentSpecimens|ContrastChecker|TokenExplorer|CopyAgentInstructions)\b[^>]*\/>$/;

const server = createFromSource(source, {
  language: "english",
  async buildIndex(page) {
    const raw =
      typeof page.data.structuredData === "function"
        ? await page.data.structuredData()
        : page.data.structuredData;
    return {
      title: page.data.title,
      description: page.data.description,
      url: page.url,
      id: page.url,
      structuredData: {
        ...raw,
        contents: raw.contents.filter(
          (item) => !SPECIMEN_TAG_PATTERN.test(item.content.trim()),
        ),
      },
    };
  },
});

export const GET: APIRoute = () => server.staticGET();
