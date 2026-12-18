import { getCollection } from "astro:content";
import { loader, llms } from "fumadocs-core/source";
import { toFumadocsSource } from "@fumadocs/astro/source";

export const source = loader(
  toFumadocsSource(await getCollection("docs"), await getCollection("meta")),
  {
    baseUrl: "/brand",
  },
);

export const docsLlms = llms(source, {
  renderPage: async (page) =>
    `# ${page.data.title} (${page.url})\n\n${page.data.description ? `${page.data.description}\n\n` : ""}${await page.data.getText("processed")}`,
});
