import type { Metadata } from "next";
import { SITE_CONFIG } from "@/lib/constants/site";

export function buildMetadata(options: {
  title: string;
  description: string;
  path?: string;
  keywords?: string[];
  noIndex?: boolean;
  absoluteTitle?: boolean;
}): Metadata {
  const canonicalPath = options.path
    ? options.path.startsWith("/")
      ? options.path
      : `/${options.path}`
    : "/";
  const url = canonicalPath === "/" ? SITE_CONFIG.url : `${SITE_CONFIG.url}${canonicalPath}`;

  return {
    title: options.absoluteTitle ? { absolute: options.title } : options.title,
    description: options.description,
    keywords: options.keywords,
    alternates: {
      canonical: url,
      languages: {
        en: url,
        "x-default": url,
      },
      ...(canonicalPath === "/"
        ? {
            types: {
              "text/markdown": `${SITE_CONFIG.url}/api/markdown`,
              "text/plain": `${SITE_CONFIG.url}/llms.txt`,
            },
          }
        : {}),
    },
    openGraph: {
      title: options.title,
      description: options.description,
      url,
      siteName: SITE_CONFIG.name,
      type: "website",
      locale: "en_IN",
      images: [
        {
          url: `${SITE_CONFIG.url}/opengraph-image`,
          width: 1200,
          height: 630,
          alt: `${SITE_CONFIG.name} — ${options.title}`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: options.title,
      description: options.description,
      images: [`${SITE_CONFIG.url}/opengraph-image`],
    },
    robots: options.noIndex
      ? { index: false, follow: true }
      : {
          index: true,
          follow: true,
          googleBot: {
            index: true,
            follow: true,
            "max-video-preview": -1,
            "max-image-preview": "large",
            "max-snippet": -1,
          },
        },
  };
}

export function buildBreadcrumbJsonLd(items: Array<{ name: string; path: string }>) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      item: `${SITE_CONFIG.url}${item.path}`,
    })),
  };
}

export function buildFaqJsonLd(faqs: Array<{ question: string; answer: string }>) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  };
}

const APP_CATEGORY_MAP: Record<string, string> = {
  everyday: "UtilitiesApplication",
  productivity: "BusinessApplication",
  developer: "DeveloperApplication",
  education: "EducationalApplication",
  finance: "FinanceApplication",
  documents: "UtilitiesApplication",
  writing: "ProductivityApplication",
  lifestyle: "LifestyleApplication",
  business: "BusinessApplication",
};

export function buildWebApplicationJsonLd(tool: {
  name: string;
  slug: string;
  shortDescription: string;
  category: string;
  keywords: string[];
  instructions?: string[];
}) {
  const url = `${SITE_CONFIG.url}/tools/${tool.slug}`;
  return {
    "@type": "WebApplication",
    "@id": `${url}/#webapp`,
    name: tool.name,
    url,
    description: tool.shortDescription,
    applicationCategory: APP_CATEGORY_MAP[tool.category] ?? "UtilitiesApplication",
    operatingSystem: "Any",
    browserRequirements: "Requires JavaScript. Modern web browser.",
    isAccessibleForFree: true,
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "INR",
    },
    publisher: {
      "@type": "Organization",
      "@id": `${SITE_CONFIG.url}/#organization`,
      name: SITE_CONFIG.name,
      url: SITE_CONFIG.url,
    },
    ...(tool.keywords.length > 0 ? { keywords: tool.keywords.slice(0, 12).join(", ") } : {}),
    ...(tool.instructions && tool.instructions.length > 0
      ? { featureList: tool.instructions }
      : {}),
  };
}

export function buildCollectionPageJsonLd(options: {
  name: string;
  description: string;
  path: string;
  items: Array<{ name: string; description?: string; path: string }>;
}) {
  const url = `${SITE_CONFIG.url}${options.path}`;
  return {
    "@type": "CollectionPage",
    "@id": `${url}/#collection`,
    name: options.name,
    description: options.description,
    url,
    isPartOf: { "@id": `${SITE_CONFIG.url}/#website` },
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: options.items.length,
      itemListElement: options.items.slice(0, 150).map((item, idx) => ({
        "@type": "ListItem",
        position: idx + 1,
        name: item.name,
        ...(item.description ? { description: item.description } : {}),
        url: `${SITE_CONFIG.url}${item.path}`,
      })),
    },
  };
}
