import type { APIRoute, GetStaticPaths } from "astro";
import { DOC_SECTIONS, source } from "@/lib/source";
import { renderOgPng } from "@/lib/og";

export const prerender = true;

type OgProps = {
  title: string;
  description: string;
  section?: string;
  isDefault?: boolean;
};

function sectionTitleFor(slugs: string[]): string {
  if (slugs.length === 0) return "Design System";
  const found = DOC_SECTIONS.find((s) => s.slug === slugs[0]);
  return found ? found.title : "Design System";
}

export const getStaticPaths = (() => {
  const paths: { params: { slug: string }; props: OgProps }[] = [
    {
      params: { slug: "default" },
      props: {
        title: "Aman Sanoj — Brand",
        description: "Design foundations, identity and implementation standards.",
        section: "Design System",
        isDefault: true,
      },
    },
  ];

  for (const page of source.getPages()) {
    if (page.slugs.length === 0) continue; // homepage uses /og/default.png
    paths.push({
      params: { slug: page.slugs.join("/") },
      props: {
        title: page.data.title,
        description:
          page.data.description ??
          "Design foundations, identity and implementation standards.",
        section: sectionTitleFor(page.slugs),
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
