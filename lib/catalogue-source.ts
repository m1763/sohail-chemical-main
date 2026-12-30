/**
 * Server-side catalogue source.
 *
 * Products live in the database, loaded from the client's supplied price list by
 * `npm run db:import-products`. Results are cached via Next.js Data Cache
 * (`unstable_cache`) and invalidated on demand when an admin mutates products
 * or categories, keeping Vercel Fluid Active CPU near zero for public traffic.
 */
import { cache } from "react";
import { unstable_cache } from "next/cache";
import { prisma } from "@/lib/prisma";
import { CATEGORIES, resolveCategoryName } from "@/data/catalogue";
import { CACHE_TAGS } from "@/lib/cache";

export type CatalogueProduct = {
  id: string;
  name: string;
  slug: string | null;
  category: string;
  subcategory: string | null;
  shortDesc: string;
  description: string;
  model: string | null;
  brand: string | null;
  formula: string | null;
  casNumber: string | null;
  grade: string | null;
  purity: string | null;
  packSizes: string[];
  origin: string | null;
  applications: string[];
  storage: string | null;
  safety: string | null;
  moq: string | null;
  availability: "InStock" | "OnRequest" | "MadeToOrder";
  price: string | null;
  datasheetUrl: string | null;
  msdsUrl: string | null;
  coaAvailable: boolean;
  specs: { label: string; value: string }[];
  icon: string;
  image: string | null;
  imageAlt: string | null;
  gallery: { url: string; alt: string | null; order: number }[];
  featured: boolean;
  active: boolean;
  order: number;
  packaging: string | null;
  unit: string | null;
  sourcePage: number | null;
};

export const FALLBACK_CATEGORIES = CATEGORIES.map((c, i) => ({
  id: c.slug,
  name: c.name,
  slug: c.slug,
  description: c.description ?? "",
  icon: c.icon,
  image: c.image,
  imageAlt: c.imageAlt,
  subcategories: [] as string[],
  group: c.group,
  featured: false,
  order: i,
}));

export type SourcedResult<T> = { data: T; fromFallback: boolean };

const ACTIVE_ORDER = [{ order: "asc" as const }, { name: "asc" as const }];
const CACHE_TTL_SECONDS = false as const;

/** Lean projection for catalogue grids, category pages, cards, and search — keeps HTML/RSC payloads tiny. */
const LIST_PRODUCT_SELECT = {
  id: true,
  name: true,
  slug: true,
  category: true,
  subcategory: true,
  shortDesc: true,
  model: true,
  brand: true,
  formula: true,
  casNumber: true,
  grade: true,
  purity: true,
  packSizes: true,
  origin: true,
  availability: true,
  price: true,
  icon: true,
  image: true,
  imageAlt: true,
  featured: true,
  active: true,
  order: true,
} as const;

const fetchAllProductsCached = unstable_cache(
  async (): Promise<SourcedResult<CatalogueProduct[]>> => {
    try {
      const rows = await prisma.product.findMany({
        where: { active: true },
        orderBy: ACTIVE_ORDER,
        select: LIST_PRODUCT_SELECT,
      });
      if (rows.length > 0) {
        return { data: rows as unknown as CatalogueProduct[], fromFallback: false };
      }
    } catch (e) {
      console.warn(
        "[catalogue] database unavailable:",
        e instanceof Error ? e.message : e,
      );
    }
    return { data: [], fromFallback: true };
  },
  ["catalogue:all-products"],
  { revalidate: CACHE_TTL_SECONDS, tags: [CACHE_TAGS.products] },
);

export async function getProducts(): Promise<SourcedResult<CatalogueProduct[]>> {
  return fetchAllProductsCached();
}

/** Products in one category, optionally narrowed to a subcategory. */
export async function getProductsInCategory(
  category: string,
  subcategory?: string | null,
): Promise<CatalogueProduct[]> {
  const name = resolveCategoryName(category);
  if (!name) return [];

  const cached = unstable_cache(
    async (catName: string, sub: string) => {
      try {
        const rows = await prisma.product.findMany({
          where: {
            active: true,
            category: catName,
            ...(sub ? { subcategory: sub } : {}),
          },
          orderBy: ACTIVE_ORDER,
          select: LIST_PRODUCT_SELECT,
        });
        return rows as unknown as CatalogueProduct[];
      } catch (e) {
        console.warn("[catalogue] category query failed:", e);
        return [];
      }
    },
    ["catalogue:category-products", name, subcategory ?? ""],
    { revalidate: CACHE_TTL_SECONDS, tags: [CACHE_TAGS.products] },
  );

  return cached(name, subcategory ?? "");
}

export async function getFeaturedProducts(limit = 8): Promise<CatalogueProduct[]> {
  const cached = unstable_cache(
    async (takeLimit: number) => {
      try {
        const featured = await prisma.product.findMany({
          where: { active: true, featured: true },
          orderBy: ACTIVE_ORDER,
          take: takeLimit,
          select: LIST_PRODUCT_SELECT,
        });
        if (featured.length >= takeLimit) {
          return featured as unknown as CatalogueProduct[];
        }

        // Nothing (or not enough) flagged featured yet: fill from one product per
        // category so the section always shows a genuine cross-section of the range
        // rather than an empty shelf.
        const spread = await prisma.product.findMany({
          where: {
            active: true,
            featured: false,
            id: { notIn: featured.map((f) => f.id) },
          },
          orderBy: ACTIVE_ORDER,
          take: 200,
          select: LIST_PRODUCT_SELECT,
        });

        const seen = new Set(featured.map((f) => f.category));
        const filler: typeof spread = [];
        for (const p of spread) {
          if (filler.length + featured.length >= takeLimit) break;
          if (seen.has(p.category)) continue;
          seen.add(p.category);
          filler.push(p);
        }
        return [...featured, ...filler] as unknown as CatalogueProduct[];
      } catch (e) {
        console.warn("[catalogue] featured query failed:", e);
        return [];
      }
    },
    ["catalogue:featured-products", String(limit)],
    { revalidate: CACHE_TTL_SECONDS, tags: [CACHE_TAGS.products] },
  );

  return cached(limit);
}

const fetchProductByIdCached = (idOrSlug: string) =>
  unstable_cache(
    async (key: string): Promise<CatalogueProduct | null> => {
      try {
        // Mongo ObjectIds are 24 hex characters; anything else is a slug.
        const where = /^[0-9a-fA-F]{24}$/.test(key)
          ? { id: key }
          : { slug: key };
        const row = await prisma.product.findUnique({ where });
        if (row) return row as unknown as CatalogueProduct;
      } catch (e) {
        console.warn("[catalogue] product lookup failed:", e);
      }
      return null;
    },
    ["catalogue:product", idOrSlug],
    { revalidate: CACHE_TTL_SECONDS, tags: [CACHE_TAGS.products] },
  )(idOrSlug);

/** Deduplicated per-request (generateMetadata + page) and cached across requests. */
export const getProductById = cache(async (idOrSlug: string) => {
  return fetchProductByIdCached(idOrSlug);
});

/** Related products: same subcategory first, then the wider category. */
export async function getRelatedProducts(
  product: Pick<CatalogueProduct, "id" | "category" | "subcategory">,
  limit = 4,
): Promise<CatalogueProduct[]> {
  const cached = unstable_cache(
    async (id: string, category: string, subcategory: string, takeLimit: number) => {
      try {
        const sameSub = subcategory
          ? await prisma.product.findMany({
              where: {
                active: true,
                category,
                subcategory,
                id: { not: id },
              },
              orderBy: ACTIVE_ORDER,
              take: takeLimit,
              select: LIST_PRODUCT_SELECT,
            })
          : [];

        if (sameSub.length >= takeLimit) return sameSub as unknown as CatalogueProduct[];

        const sameCat = await prisma.product.findMany({
          where: {
            active: true,
            category,
            id: { notIn: [id, ...sameSub.map((p) => p.id)] },
          },
          orderBy: ACTIVE_ORDER,
          take: takeLimit - sameSub.length,
          select: LIST_PRODUCT_SELECT,
        });
        return [...sameSub, ...sameCat] as unknown as CatalogueProduct[];
      } catch (e) {
        console.warn("[catalogue] related query failed:", e);
        return [];
      }
    },
    [
      "catalogue:related",
      product.id,
      product.category,
      product.subcategory ?? "",
      String(limit),
    ],
    { revalidate: CACHE_TTL_SECONDS, tags: [CACHE_TAGS.products] },
  );

  return cached(product.id, product.category, product.subcategory ?? "", limit);
}

const fetchCategoriesCached = unstable_cache(
  async (): Promise<SourcedResult<typeof FALLBACK_CATEGORIES>> => {
    try {
      const rows = await prisma.category.findMany({
        orderBy: [{ order: "asc" }, { name: "asc" }],
      });
      if (rows.length > 0) {
        return {
          data: rows as unknown as typeof FALLBACK_CATEGORIES,
          fromFallback: false,
        };
      }
    } catch (e) {
      console.warn(
        "[catalogue] database unavailable, serving the profile categories:",
        e instanceof Error ? e.message : e,
      );
    }
    return { data: FALLBACK_CATEGORIES, fromFallback: true };
  },
  ["catalogue:all-categories"],
  { revalidate: CACHE_TTL_SECONDS, tags: [CACHE_TAGS.categories] },
);

export async function getCategories(): Promise<
  SourcedResult<typeof FALLBACK_CATEGORIES>
> {
  return fetchCategoriesCached();
}

const fetchCategoryCountsCached = unstable_cache(
  async (): Promise<Record<string, number>> => {
    try {
      const rows = await prisma.product.groupBy({
        by: ["category"],
        where: { active: true },
        _count: { _all: true },
      });
      return Object.fromEntries(rows.map((r) => [r.category, r._count._all]));
    } catch {
      return {};
    }
  },
  ["catalogue:category-counts"],
  { revalidate: CACHE_TTL_SECONDS, tags: [CACHE_TAGS.products] },
);

/** Per-category product counts, for category cards and filter labels. */
export async function getCategoryCounts(): Promise<Record<string, number>> {
  return fetchCategoryCountsCached();
}

/** Targeted DB search for live search overlay without loading the entire catalogue. */
export async function searchProducts(
  query: string,
  options?: { category?: string | null; limit?: number | null },
): Promise<CatalogueProduct[]> {
  const q = query.trim();
  const category = options?.category && options.category !== "All" ? options.category : undefined;
  const limit = options?.limit ?? 20;

  try {
    const rows = await prisma.product.findMany({
      where: {
        active: true,
        ...(category ? { category } : {}),
        OR: [
          { name: { contains: q, mode: "insensitive" } },
          { model: { contains: q, mode: "insensitive" } },
          { shortDesc: { contains: q, mode: "insensitive" } },
          { category: { contains: q, mode: "insensitive" } },
          { casNumber: { contains: q, mode: "insensitive" } },
          { brand: { contains: q, mode: "insensitive" } },
          { formula: { contains: q, mode: "insensitive" } },
        ],
      },
      orderBy: ACTIVE_ORDER,
      take: limit,
      select: LIST_PRODUCT_SELECT,
    });
    return rows as unknown as CatalogueProduct[];
  } catch (e) {
    console.warn("[catalogue] search query failed:", e);
    return [];
  }
}

export type PublicSocialLink = {
  id: string;
  platform: string;
  url: string;
  icon: string;
  label: string;
  active: boolean;
  order: number;
};

export const getActiveSocialLinks = unstable_cache(
  async (): Promise<PublicSocialLink[]> => {
    try {
      const links = await prisma.socialLink.findMany({
        where: { active: true },
        orderBy: { order: "asc" },
      });
      return links.map((l) => ({
        id: l.id,
        platform: l.platform,
        url: l.url,
        icon: l.icon,
        label: l.label,
        active: l.active,
        order: l.order,
      }));
    } catch {
      return [];
    }
  },
  ["site:active-social-links"],
  { revalidate: CACHE_TTL_SECONDS, tags: [CACHE_TAGS.socialLinks] },
);
