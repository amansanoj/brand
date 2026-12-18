import { DOC_SECTIONS } from "@/lib/source";

export const SITE_ORIGIN = "https://amansanoj.github.io";
export const SITE_BASE = "/brand";
export const SITE_URL = `${SITE_ORIGIN}${SITE_BASE}/`;
export const SITE_NAME = "@amansanoj/brand";
export const SITE_BRAND = "Aman Sanoj Brand";
export const SITE_AUTHOR = "Aman Sanoj";
export const HOME_SEARCH_TITLE = "Aman Sanoj Brand | Design System & Brand Guidelines";
export const HOME_SOCIAL_TITLE = "Aman Sanoj Brand";
export const HOME_DESCRIPTION =
  "Design tokens, visual identity, interface patterns and engineering standards for Aman Sanoj's digital products.";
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

function buildSearchTitle(title: string, section?: string): string {
  const base = `${title} | ${SITE_BRAND}`;
  if (!section) return base;
  const withSection = `${title} | ${section} | ${SITE_BRAND}`;
  // Include the parent section when it keeps the search title within ~60 chars.
  return withSection.length <= 62 ? withSection : base;
}

export function resolveSectionTitle(slugs: string[]): string | undefined {
  if (slugs.length === 0) return undefined;
  return SECTION_TITLE_MAP.get(slugs[0]!);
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
  const description = isHome
    ? HOME_DESCRIPTION
    : (input.description?.trim() || HOME_DESCRIPTION);
  const searchTitle = isHome
    ? HOME_SEARCH_TITLE
    : buildSearchTitle(input.title, section);
  const socialTitle = isHome ? HOME_SOCIAL_TITLE : input.title;
  const ogImageAlt = isHome
    ? SITE_BRAND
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
    description: HOME_DESCRIPTION,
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
      name: HOME_SEARCH_TITLE,
      description: HOME_DESCRIPTION,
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
