import type { APIRoute, GetStaticPaths } from "astro";
import { renderPageMarkdown, source } from "@/lib/source";

export const prerender = true;

export const getStaticPaths = (() => {
  return source.getPages().map((page) => ({
    params: { slug: page.slugs.length > 0 ? page.slugs.join("/") : "index" },
    props: { page },
  }));
}) satisfies GetStaticPaths;

export const GET: APIRoute = async ({ props }) => {
  const { page } = props as { page: ReturnType<typeof source.getPages>[number] };
  return new Response((await renderPageMarkdown(page)) + "\n", {
    headers: { "Content-Type": "text/markdown; charset=utf-8" },
  });
};
