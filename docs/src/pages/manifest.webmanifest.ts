import type { APIRoute } from "astro";
import tokens from "../../../tokens.json";

export const prerender = true;

export const GET: APIRoute = () => {
  const manifest = {
    name: "Aman Sanoj Brand",
    short_name: "Brand",
    description:
      "Design tokens, visual identity, interface patterns and engineering standards for Aman Sanoj's digital products.",
    start_url: "/",
    scope: "/",
    display: "browser",
    background_color: tokens.color.hex.dark.base.background,
    theme_color: tokens.color.hex.dark.base.background,
    icons: [
      {
        src: "/icons/brand-dark-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/brand-dark-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/brand-dark-maskable-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };

  return new Response(JSON.stringify(manifest, null, 2) + "\n", {
    headers: {
      "Content-Type": "application/manifest+json; charset=utf-8",
    },
  });
};
