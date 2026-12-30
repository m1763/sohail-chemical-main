import { revalidatePath, revalidateTag } from "next/cache";

export const CACHE_TAGS = {
  products: "catalogue-products",
  categories: "catalogue-categories",
  socialLinks: "site-social-links",
  settings: "site-settings",
} as const;

export const PUBLIC_CACHE_HEADERS = {
  "Cache-Control": "public, s-maxage=86400, stale-while-revalidate=604800",
} as const;

export function revalidateProductsCache(slugOrId?: string | null) {
  revalidateTag(CACHE_TAGS.products);
  revalidatePath("/");
  revalidatePath("/products");
  revalidatePath("/products/category/[slug]", "page");
  revalidatePath("/sitemap.xml");
  if (slugOrId) {
    revalidatePath(`/products/${slugOrId}`);
  } else {
    revalidatePath("/products/[id]", "page");
  }
}

export function revalidateCategoriesCache(slug?: string | null) {
  revalidateTag(CACHE_TAGS.categories);
  revalidatePath("/");
  revalidatePath("/categories");
  revalidatePath("/products");
  revalidatePath("/sitemap.xml");
  if (slug) {
    revalidatePath(`/products/category/${slug}`);
  } else {
    revalidatePath("/products/category/[slug]", "page");
  }
}

export function revalidateSocialLinksCache() {
  revalidateTag(CACHE_TAGS.socialLinks);
  revalidatePath("/", "layout");
}

export function revalidateSettingsCache() {
  revalidateTag(CACHE_TAGS.settings);
  revalidatePath("/", "layout");
}
