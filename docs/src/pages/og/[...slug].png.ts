import type { APIRoute, GetStaticPaths } from "astro";
import { source } from "@/lib/source";
import { SITE_DISPLAY_URL, renderOgPng } from "@/lib/og";

export const prerender = true;

type OgProps = {
  title: string;
  description?: string;
  url: string;
};

export const getStaticPaths = (() => {
  return source
    .getPages()
    .filter((page) => page.slugs.length > 0)
    .map((page) => ({
      params: {
        slug: page.slugs.join("/"),
      },
      props: {
        title: page.data.title,
        description: page.data.description,
        url: SITE_DISPLAY_URL,
      },
    }));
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
