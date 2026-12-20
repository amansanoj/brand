import type { APIRoute } from "astro";
import { getFullMarkdown } from "@/lib/source";

export const prerender = true;

export const GET: APIRoute = async () => {
  return new Response(await getFullMarkdown(), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
};
