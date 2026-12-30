import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/seo";
import { getProducts, getCategories } from "@/lib/catalogue-source";

export const revalidate = false;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();

  const staticPages: MetadataRoute.Sitemap = (
    [
      { url: SITE_URL, changeFrequency: "weekly", priority: 1 },
      { url: `${SITE_URL}/about`, changeFrequency: "monthly", priority: 0.8 },
      { url: `${SITE_URL}/products`, changeFrequency: "weekly", priority: 0.9 },
      { url: `${SITE_URL}/categories`, changeFrequency: "monthly", priority: 0.8 },
      { url: `${SITE_URL}/industries`, changeFrequency: "monthly", priority: 0.7 },
      { url: `${SITE_URL}/quality-safety`, changeFrequency: "monthly", priority: 0.7 },
      { url: `${SITE_URL}/clients`, changeFrequency: "monthly", priority: 0.6 },
      { url: `${SITE_URL}/quote`, changeFrequency: "monthly", priority: 0.9 },
      { url: `${SITE_URL}/contact`, changeFrequency: "monthly", priority: 0.8 },
      { url: `${SITE_URL}/faq`, changeFrequency: "monthly", priority: 0.5 },
      { url: `${SITE_URL}/shipping-policy`, changeFrequency: "yearly", priority: 0.3 },
      { url: `${SITE_URL}/return-policy`, changeFrequency: "yearly", priority: 0.3 },
      { url: `${SITE_URL}/terms-conditions`, changeFrequency: "yearly", priority: 0.3 },
      { url: `${SITE_URL}/privacy-policy`, changeFrequency: "yearly", priority: 0.3 },
    ] as const
  ).map((p) => ({ ...p, lastModified: now }));

  try {
    const [{ data: products }, { data: categories }] = await Promise.all([
      getProducts(),
      getCategories(),
    ]);

    // Real category landing pages, not query strings.
    const categoryPages: MetadataRoute.Sitemap = categories
      .filter((c) => c.slug)
      .map((c) => ({
        url: `${SITE_URL}/products/category/${c.slug}`,
        lastModified: now,
        changeFrequency: "weekly",
        priority: 0.8,
      }));

    const productPages: MetadataRoute.Sitemap = products
      .filter((p) => p.active !== false)
      .map((p) => ({
        url: `${SITE_URL}/products/${p.slug || p.id}`,
        lastModified: now,
        changeFrequency: "monthly",
        priority: 0.6,
      }));

    return [...staticPages, ...categoryPages, ...productPages];
  } catch (error) {
    console.error("Error generating sitemap:", error);
    return staticPages;
  }
}
