import type { APIRoute, GetStaticPaths } from "astro";
import { source } from "@/lib/source";

export const prerender = true;

export const getStaticPaths = (() => {
  return source.getPages().map((page) => ({
    params: { slug: page.slugs.length > 0 ? page.slugs.join("/") : "index" },
    props: { page },
  }));
}) satisfies GetStaticPaths;

export const GET: APIRoute = async ({ props }) => {
  const { page } = props as { page: ReturnType<typeof source.getPages>[number] };
  const body = await page.data.getText("processed");
  const title = `# ${page.data.title}`;
  const desc = page.data.description ? `\n\n${page.data.description}` : "";
  return new Response(`${title}${desc}\n\n${body}\n`, {
    headers: { "Content-Type": "text/markdown; charset=utf-8" },
  });
};
