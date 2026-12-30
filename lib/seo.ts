import { Metadata } from "next";
import { COMPANY } from "./company";

export const SITE_URL =
  process.env.NEXT_PUBLIC_BASE_URL?.replace(/\/$/, "") || COMPANY.websiteUrl;

const DEFAULT_DESCRIPTION =
  "Established in 1993, Sohail Chemical & Scientific Stores supplies high-quality laboratory chemicals, scientific equipment and medical supplies to educational institutions, research laboratories, healthcare providers and industrial sectors across Pakistan. Request a quote for bulk and customized supply.";

const DEFAULT_KEYWORDS = [
  "Sohail Chemical & Scientific Stores",
  "laboratory chemicals Pakistan",
  "scientific equipment Rawalpindi",
  "medical supplies supplier Pakistan",
  "HPLC solvents Pakistan",
  "research grade chemicals",
  "industrial chemicals supplier",
  "laboratory glassware",
  "educational lab kits",
  "active pharmaceutical ingredients",
  "99.999% pure metals",
  "chemical supplier Rawalpindi",
];

interface SEOProps {
  title?: string;
  description?: string;
  keywords?: string[];
  image?: string;
  /** Path only, e.g. "/about" — resolved against SITE_URL. */
  path?: string;
  type?: "website" | "article";
  noIndex?: boolean;
}

export function generateSEO({
  title = `${COMPANY.name} — ${COMPANY.tagline}`,
  description = DEFAULT_DESCRIPTION,
  keywords = DEFAULT_KEYWORDS,
  image = "/brand/icon-512.png",
  path = "/",
  type = "website",
  noIndex = false,
}: SEOProps = {}): Metadata {
  const siteName = COMPANY.name;
  const fullTitle = title.includes("Sohail Chemical")
    ? title
    : `${title} | ${siteName}`;
  const url = `${SITE_URL}${path === "/" ? "" : path}`;

  return {
    title: fullTitle,
    description,
    keywords: keywords.join(", "),
    authors: [{ name: siteName }],
    creator: siteName,
    publisher: siteName,

    openGraph: {
      type,
      title: fullTitle,
      description,
      url,
      siteName,
      images: [{ url: image, width: 512, height: 512, alt: siteName }],
      locale: "en_PK",
    },

    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      images: [image],
    },

    robots: noIndex ? "noindex, nofollow" : "index, follow",
    alternates: { canonical: url },

    verification: {
      google: process.env.GOOGLE_SITE_VERIFICATION,
      yandex: process.env.YANDEX_VERIFICATION,
      other: { "msvalidate.01": process.env.BING_SITE_VERIFICATION || "" },
    },

    applicationName: siteName,
    category: "Chemicals & Scientific Supplies",

    other: {
      "theme-color": "#1C3A72",
      "msapplication-TileColor": "#1C3A72",
    },
  };
}

/**
 * Product metadata.
 * Note: no price is included anywhere — the site does not publish pricing.
 */
export function generateProductSEO(product: {
  name: string;
  shortDesc?: string | null;
  description?: string | null;
  category: string;
  image?: string | null;
  id: string;
}): Metadata {
  const summary =
    product.shortDesc?.trim() ||
    product.description?.trim() ||
    `${product.name} — available from ${COMPANY.name}.`;

  return generateSEO({
    title: `${product.name} — ${product.category}`,
    description: `${summary} Request a quote from ${COMPANY.name}, supplying ${product.category.toLowerCase()} since ${COMPANY.established}.`,
    keywords: [product.name, product.category, COMPANY.name, "request a quote", "Pakistan"],
    image: product.image || "/brand/icon-512.png",
    path: `/products/${product.id}`,
    type: "article",
  });
}

export function generateCategorySEO(category: {
  name: string;
  slug: string;
  description?: string | null;
}): Metadata {
  return generateSEO({
    title: `${category.name}`,
    description:
      category.description?.trim() ||
      `${category.name} supplied by ${COMPANY.name}. Browse the range and request a quote for grades, pack sizes and bulk requirements.`,
    keywords: [category.name, COMPANY.name, "supplier Pakistan", "request a quote"],
    path: `/products?category=${encodeURIComponent(category.name)}`,
  });
}
