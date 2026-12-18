import path from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";
import tailwindcss from "@tailwindcss/vite";
import fumadocs, { serializeSitemap } from "@fumadocs/astro";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const phosphorFdIconsPath = path.resolve(__dirname, "src/lib/phosphor-fumadocs-icons.tsx");

const FUMADOCS_LUCIDE_EXPORTS = {
  "airplay": "FdAirplay",
  "arrow-left": "FdArrowLeft",
  "arrow-right": "FdArrowRight",
  "arrow-up-right": "FdArrowUpRight",
  "check": "FdCheck",
  "chevron-down": "FdChevronDown",
  "chevron-left": "FdChevronLeft",
  "chevron-right": "FdChevronRight",
  "chevrons-up-down": "FdChevronsUpDown",
  "circle-check": "FdCircleCheck",
  "circle-exclamation-point": "FdCircleExclamationPoint",
  "circle-x": "FdCircleX",
  "clipboard": "FdClipboard",
  "copy-check": "FdCopyCheck",
  "copy": "FdCopy",
  "ellipsis": "FdEllipsis",
  "external-link": "FdExternalLink",
  "file": "FdFile",
  "folder-open": "FdFolderOpen",
  "folder": "FdFolder",
  "git-fork": "FdGitFork",
  "hash": "FdHash",
  "house": "FdHouse",
  "info": "FdInfo",
  "languages": "FdLanguages",
  "lightbulb": "FdLightbulb",
  "link": "FdLink",
  "message-circle": "FdMessageCircle",
  "monitor": "FdMonitor",
  "moon": "FdMoon",
  "panel-left": "FdPanelLeft",
  "search": "FdSearch",
  "square-pen": "FdSquarePen",
  "star": "FdStar",
  "sun-moon": "FdSunMoon",
  "sun": "FdSun",
  "text-align-start": "FdTextAlignStart",
  "triangle-exclamation-point": "FdTriangleExclamationPoint",
  "x": "FdX",
  "zoom-in": "FdZoomIn",
  "zoom-out": "FdZoomOut",
};

function phosphorFumadocsPlugin() {
  return {
    name: "phosphor-fumadocs-icons",
    enforce: "pre",
    resolveId(source, importer) {
      if (!importer || !source.includes("vendor/lucide-react/dist/esm/icons/")) {
        return null;
      }
      const match = source.match(/vendor\/lucide-react\/dist\/esm\/icons\/([a-z0-9-]+)\.js$/);
      if (match && match[1] in FUMADOCS_LUCIDE_EXPORTS) {
        return `\0phosphor-fd:${match[1]}`;
      }
      return null;
    },
    load(id) {
      if (id.startsWith("\0phosphor-fd:")) {
        const name = id.slice("\0phosphor-fd:".length);
        const exp = FUMADOCS_LUCIDE_EXPORTS[name];
        if (!exp) return null;
        return `export { ${exp} as default } from ${JSON.stringify(phosphorFdIconsPath)};`;
      }
      const queryIdx = id.indexOf("?fd=");
      if (queryIdx !== -1 && id.startsWith(phosphorFdIconsPath)) {
        const name = id.slice(queryIdx + 4);
        const exp = FUMADOCS_LUCIDE_EXPORTS[name];
        if (exp) {
          return `export { ${exp} as default } from ${JSON.stringify(phosphorFdIconsPath)};`;
        }
      }
      const directMatch = id.match(/fumadocs-ui\/dist\/vendor\/lucide-react\/dist\/esm\/icons\/([a-z0-9-]+)\.js$/);
      if (directMatch && directMatch[1] in FUMADOCS_LUCIDE_EXPORTS) {
        const exp = FUMADOCS_LUCIDE_EXPORTS[directMatch[1]];
        return `export { ${exp} as default } from ${JSON.stringify(phosphorFdIconsPath)};`;
      }
      return null;
    },
  };
}

export default defineConfig({
  site: "https://brand.amansanoj.com",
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
      filter: (url) => !/^\/404(?:\.html|\/)?$/.test(new URL(url).pathname),
      serialize: serializeSitemap,
    }),
  ],
  vite: {
    plugins: [phosphorFumadocsPlugin(), tailwindcss()],
    resolve: {
      alias: Object.keys(FUMADOCS_LUCIDE_EXPORTS).map((name) => ({
        find: new RegExp(`^(?:\\.\\.\\/)+vendor\\/lucide-react\\/dist\\/esm\\/icons\\/${name}\\.js$`),
        replacement: `${phosphorFdIconsPath}?fd=${name}`,
      })),
    },
    ssr: {
      noExternal: [/^fumadocs-ui/, /^@fumadocs\//],
    },
    environments: {
      prerender: {
        resolve: {
          noExternal: [/^fumadocs-ui/, /^@fumadocs\//],
        },
      },
      ssr: {
        resolve: {
          noExternal: [/^fumadocs-ui/, /^@fumadocs\//],
        },
      },
    },
  },
});
