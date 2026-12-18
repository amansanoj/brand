import type { APIRoute, GetStaticPaths } from "astro";
import { DOC_SECTIONS, getSectionMarkdown } from "@/lib/source";

export const prerender = true;

export const getStaticPaths = (() => {
  return DOC_SECTIONS.map((sec) => ({
    params: { section: sec.slug },
  }));
}) satisfies GetStaticPaths;

export const GET: APIRoute = async ({ params }) => {
  const section = params.section ?? "";
  return new Response((await getSectionMarkdown(section)) + "\n", {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
};
