import type { APIRoute } from "astro";
import { docsLlms } from "@/lib/source";

export const prerender = true;

export const GET: APIRoute = () => {
  return new Response(docsLlms.index(), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
};
