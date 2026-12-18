import type { APIRoute, GetStaticPaths } from "astro";
import { DOC_SECTIONS, source } from "@/lib/source";
import { renderOgPng } from "@/lib/og";

export const prerender = true;

type OgProps = {
  title: string;
  section: string;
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
  if (slugs.length === 0) return "Design system";
  const key = slugs[0]!;
  if (key in SECTION_LABELS) return SECTION_LABELS[key]!;
  const found = DOC_SECTIONS.find((s) => s.slug === key);
  return found ? found.title : "Design system";
}

export const getStaticPaths = (() => {
  const paths: { params: { slug: string }; props: OgProps }[] = [
    {
      params: { slug: "default" },
      props: {
        title: "Aman Sanoj",
        section: "Design system",
      },
    },
  ];

  for (const page of source.getPages()) {
    if (page.slugs.length === 0) continue; // homepage uses /og/default.png
    paths.push({
      params: { slug: page.slugs.join("/") },
      props: {
        title: page.data.title,
        section: sectionLabelFor(page.slugs),
      },
    });
  }

  return paths;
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
