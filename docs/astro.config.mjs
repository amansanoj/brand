import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";
import tailwindcss from "@tailwindcss/vite";
import fumadocs, { serializeSitemap } from "@fumadocs/astro";

export default defineConfig({
  site: "https://amansanoj.github.io",
  base: "/brand",
  output: "static",
  integrations: [
    fumadocs({
      collections: {
        docs: {
          dir: "content/docs",
          lastModified: true,
        },
      },
      components: "./src/components/mdx.tsx",
    }),
    sitemap({
      serialize: serializeSitemap,
    }),
  ],
  vite: {
    plugins: [tailwindcss()],
  },
});
