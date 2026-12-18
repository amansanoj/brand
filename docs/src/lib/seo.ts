import { DOC_SECTIONS } from "@/lib/source";

export const SITE_ORIGIN = "https://amansanoj.github.io";
export const SITE_BASE = "/brand";
export const SITE_URL = `${SITE_ORIGIN}${SITE_BASE}/`;
export const SITE_NAME = "@amansanoj/brand";
export const SITE_BRAND = "Aman Sanoj Brand";
export const SITE_AUTHOR = "Aman Sanoj";
export const SITE_DESCRIPTION =
  "Design tokens, visual identity, interface patterns and engineering standards for Aman Sanoj's digital products.";

/**
 * Explicit, centralized metadata and OG artwork configuration for the
 * documentation homepage (which represents the whole design system externally
 * while remaining the "Overview" page inside the documentation hierarchy).
 */
export const HOME_METADATA = {
  socialTitle: "Aman Sanoj Design System",
  ogImageTitle: "Design system",
  ogImageSubtitle: undefined as string | undefined,
} as const;
export const DEFAULT_OG_IMAGE_PATH = `${SITE_BASE}/og/default.png`;
export const OG_IMAGE_WIDTH = 1200;
export const OG_IMAGE_HEIGHT = 630;
export const LLMS_INDEX_URL = `${SITE_ORIGIN}${SITE_BASE}/llms.txt`;

const SECTION_TITLE_MAP = new Map<string, string>(
  DOC_SECTIONS.map((s) => [s.slug, s.title]),
);

export interface PageSeoInput {
  title: string;
  description?: string;
  slugs: string[];
  canonicalPath: string;
  markdownPath?: string;
  ogImagePath?: string;
  lastModified?: string;
}

export interface PageSeo {
  isHome: boolean;
  searchTitle: string;
  socialTitle: string;
  description: string;
  siteName: string;
  author: string;
  canonicalUrl: string;
  ogImageUrl: string;
  ogImageAlt: string;
  ogType: "website" | "article";
  markdownUrl?: string;
  section?: string;
  lastModified?: string;
  structuredData: Record<string, unknown>;
}

export function resolveSectionTitle(slugs: string[]): string | undefined {
  const key = slugs.length === 0 ? "getting-started" : slugs[0]!;
  return SECTION_TITLE_MAP.get(key);
}

export function buildPageSeo(input: PageSeoInput): PageSeo {
  const isHome = input.slugs.length === 0;
  const section = resolveSectionTitle(input.slugs);
  const canonicalUrl = new URL(
    input.canonicalPath.endsWith("/") ? input.canonicalPath : `${input.canonicalPath}/`,
    SITE_ORIGIN,
  ).toString();
  const ogImagePath =
    input.ogImagePath ??
    (isHome ? DEFAULT_OG_IMAGE_PATH : `${SITE_BASE}/og/${input.slugs.join("/")}.png`);
  const ogImageUrl = new URL(ogImagePath, SITE_ORIGIN).toString();
  const description = input.description?.trim() || SITE_DESCRIPTION;
  const searchTitle = `${input.title} | ${SITE_BRAND}`;
  const socialTitle = isHome ? HOME_METADATA.socialTitle : input.title;
  const ogImageAlt = isHome
    ? HOME_METADATA.socialTitle
    : `${input.title}, ${SITE_BRAND}`;
  const markdownUrl = input.markdownPath
    ? new URL(input.markdownPath, SITE_ORIGIN).toString()
    : undefined;

  const websiteEntity = {
    "@type": "WebSite",
    "@id": `${SITE_URL}#website`,
    name: SITE_NAME,
    alternateName: SITE_BRAND,
    url: SITE_URL,
    description: SITE_DESCRIPTION,
    inLanguage: "en",
    author: {
      "@type": "Person",
      name: SITE_AUTHOR,
      url: "https://amansanoj.com",
    },
  };

  const graph: Record<string, unknown>[] = [websiteEntity];

  if (isHome) {
    graph.push({
      "@type": "WebPage",
      "@id": `${canonicalUrl}#webpage`,
      url: canonicalUrl,
      name: searchTitle,
      description,
      isPartOf: { "@id": `${SITE_URL}#website` },
      primaryImageOfPage: {
        "@type": "ImageObject",
        url: ogImageUrl,
        width: OG_IMAGE_WIDTH,
        height: OG_IMAGE_HEIGHT,
      },
      inLanguage: "en",
    });
  } else {
    const article: Record<string, unknown> = {
      "@type": "TechArticle",
      "@id": `${canonicalUrl}#article`,
      headline: input.title,
      name: searchTitle,
      description,
      url: canonicalUrl,
      isPartOf: { "@id": `${SITE_URL}#website` },
      image: {
        "@type": "ImageObject",
        url: ogImageUrl,
        width: OG_IMAGE_WIDTH,
        height: OG_IMAGE_HEIGHT,
      },
      author: {
        "@type": "Person",
        name: SITE_AUTHOR,
        url: "https://amansanoj.com",
      },
      inLanguage: "en",
    };
    if (section) article.articleSection = section;
    if (input.lastModified) article.dateModified = input.lastModified;
    graph.push(article);

    const breadcrumbItems: Record<string, unknown>[] = [
      {
        "@type": "ListItem",
        position: 1,
        name: SITE_BRAND,
        item: SITE_URL,
      },
      {
        "@type": "ListItem",
        position: 2,
        name: input.title,
        item: canonicalUrl,
      },
    ];
    graph.push({
      "@type": "BreadcrumbList",
      "@id": `${canonicalUrl}#breadcrumb`,
      itemListElement: breadcrumbItems,
    });
  }

  return {
    isHome,
    searchTitle,
    socialTitle,
    description,
    siteName: SITE_NAME,
    author: SITE_AUTHOR,
    canonicalUrl,
    ogImageUrl,
    ogImageAlt,
    ogType: isHome ? "website" : "article",
    markdownUrl,
    section,
    lastModified: input.lastModified,
    structuredData: {
      "@context": "https://schema.org",
      "@graph": graph,
    },
  };
}
