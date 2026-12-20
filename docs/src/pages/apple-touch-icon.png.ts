import type { APIRoute } from "astro";
import { APP_ICON_CONFIG, renderAppIconPng } from "@/lib/app-icons";

export const prerender = true;

export const GET: APIRoute = async () => {
  const png = await renderAppIconPng({
    title: "Brand",
    theme: "dark",
    variant: "standard",
    size: APP_ICON_CONFIG.sizes.appleTouch,
  });
  return new Response(new Uint8Array(png), {
    headers: {
      "Content-Type": "image/png",
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
};
