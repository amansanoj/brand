import type { APIRoute, GetStaticPaths } from "astro";
import { DOC_SECTIONS, source } from "@/lib/source";
import { HOME_METADATA } from "@/lib/seo";
import { renderOgPng } from "@/lib/og";

export const prerender = true;

type OgProps = {
  title: string;
  section?: string;
};

const SECTION_LABELS: Record<string, string> = {
  "getting-started": "Getting started",
  integrations: "Integrations",
  foundations: "Foundations",
  identity: "Identity",
  patterns: "Interface patterns",
  guidelines: "Guidelines",
  engineering: "Engineering",
  agents: "AI agents",
  reference: "Reference",
};

function sectionLabelFor(slugs: string[]): string {
  const key = slugs.length === 0 ? "getting-started" : slugs[0]!;
  if (key in SECTION_LABELS) return SECTION_LABELS[key]!;
  const found = DOC_SECTIONS.find((s) => s.slug === key);
  return found ? found.title : "Getting started";
}

export const getStaticPaths = (() => {
  return source.getPages().map((page) => {
    const isHome = page.slugs.length === 0;
    return {
      params: {
        slug: isHome ? "default" : page.slugs.join("/"),
      },
      props: isHome
        ? {
            title: HOME_METADATA.ogImageTitle,
            section: HOME_METADATA.ogImageSubtitle,
          }
        : {
            title: page.data.title,
            section: sectionLabelFor(page.slugs),
          },
    };
  });
}) satisfies GetStaticPaths;

export const GET: APIRoute<OgProps> = async ({ props }) => {
  const png = await renderOgPng(props);
  return new Response(new Uint8Array(png), {
    headers: {
      "Content-Type": "image/png",
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
};
