import type { APIRoute, GetStaticPaths } from "astro";
import { getOrderedPages, renderPageMarkdown } from "@/lib/source";

export const prerender = true;

export const getStaticPaths = (() => {
  return getOrderedPages().map((page) => ({
    params: { slug: page.slugs.length > 0 ? page.slugs.join("/") : "index" },
    props: { page },
  }));
}) satisfies GetStaticPaths;

export const GET: APIRoute = async ({ props }) => {
  const { page } = props as { page: ReturnType<typeof getOrderedPages>[number] };
  return new Response((await renderPageMarkdown(page)) + "\n", {
    headers: { "Content-Type": "text/markdown; charset=utf-8" },
  });
};
