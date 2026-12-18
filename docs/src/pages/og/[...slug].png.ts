import type { APIRoute, GetStaticPaths } from "astro";
import { DOC_SECTIONS, source } from "@/lib/source";
import { renderOgPng } from "@/lib/og";

export const prerender = true;

type OgProps = {
  title: string;
  section: string;
  sectionKey: string;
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

function sectionFor(slugs: string[]): { label: string; key: string } {
  if (slugs.length === 0) {
    return { label: "Brand guidelines", key: "home" };
  }
  const key = slugs[0]!;
  if (key in SECTION_LABELS) {
    return { label: SECTION_LABELS[key]!, key };
  }
  const found = DOC_SECTIONS.find((s) => s.slug === key);
  return { label: found ? found.title : "Brand guidelines", key };
}

export const getStaticPaths = (() => {
  const paths: { params: { slug: string }; props: OgProps }[] = [
    {
      params: { slug: "default" },
      props: {
        title: "Aman Sanoj",
        section: "Brand guidelines",
        sectionKey: "home",
      },
    },
  ];

  for (const page of source.getPages()) {
    if (page.slugs.length === 0) continue; // homepage uses /og/default.png
    const { label, key } = sectionFor(page.slugs);
    paths.push({
      params: { slug: page.slugs.join("/") },
      props: {
        title: page.data.title,
        section: label,
        sectionKey: key,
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
