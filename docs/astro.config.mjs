import { defineConfig } from "astro/config";
import starlight from "@astrojs/starlight";
import sitemap from "@astrojs/sitemap";

export default defineConfig({
  site: "https://amansanoj.github.io",
  base: "/brand",
  integrations: [
    starlight({
      title: "@amansanoj/brand",
      description:
        "Design system for Aman Sanoj's digital products. Shared foundations for color, typography, identity, and accessible interfaces.",
      favicon: "/assets/logo.svg",
      logo: {
        src: "../assets/logo.svg",
        alt: "Aman Sanoj AS Monogram",
      },
      customCss: ["../globals.css", "./src/styles/custom.css"],
      social: [
        {
          icon: "github",
          label: "GitHub",
          href: "https://github.com/amansanoj/brand",
        },
        {
          icon: "npm",
          label: "npm",
          href: "https://www.npmjs.com/package/@amansanoj/brand",
        },
      ],
      head: [
        {
          tag: "meta",
          attrs: {
            property: "og:image",
            content:
              "https://repo-og-generator.vercel.app/brand?description=Personal%20brand%20system%20-%20shadcn%2Fui-%20compatible%20design%20tokens%2C%20logos%2C%20fonts%2C%20and%20shared%20assets&variant=primary&scale=2",
          },
        },
        {
          tag: "meta",
          attrs: {
            name: "twitter:card",
            content: "summary_large_image",
          },
        },
        {
          tag: "script",
          content: `
            (() => {
              const sync = () => {
                const isDark = document.documentElement.dataset.theme === "dark";
                document.documentElement.classList.toggle("dark", isDark);
                document.documentElement.style.colorScheme = isDark ? "dark" : "light";
              };
              sync();
              new MutationObserver(sync).observe(document.documentElement, {
                attributes: true,
                attributeFilter: ["data-theme"],
              });
            })();
          `,
        },
      ],
      sidebar: [
        {
          label: "Getting Started",
          items: [
            { label: "Overview", slug: "index" },
            { label: "Installation & Integration", slug: "getting-started/installation" },
            { label: "Migration (v3 to v4)", slug: "getting-started/migration" },
          ],
        },
        {
          label: "Identity",
          items: [{ label: "Logo & Brand Assets", slug: "identity/logo" }],
        },
        {
          label: "Foundations",
          items: [
            { label: "Colors", slug: "foundations/colors" },
            { label: "Typography", slug: "foundations/typography" },
            { label: "Spacing, Radius & Surfaces", slug: "foundations/layout" },
            { label: "Elevation & Motion", slug: "foundations/elevation-motion" },
          ],
        },
        {
          label: "Reference",
          items: [
            { label: "Token Explorer", slug: "reference/tokens" },
            { label: "Accessibility & Contrast", slug: "reference/accessibility" },
            { label: "Component Specimens", slug: "reference/components" },
          ],
        },
      ],
    }),
    sitemap(),
  ],
});
