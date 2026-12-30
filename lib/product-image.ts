import { categoryImage, categoryImageAlt } from "@/data/catalogue";

/**
 * Resolves which image to show for a product.
 *
 * Genuine individual product photography has not been supplied yet, so the
 * order is:
 *   1. the product's own image, once an administrator uploads one
 *   2. the first gallery image
 *   3. the photograph for the product's category
 *   4. the branded placeholder
 *
 * `isFallback` lets the UI mark a category photograph as representative rather
 * than presenting it as a picture of that exact item.
 */

export const PLACEHOLDER_IMAGE = "/sections/scientific-equipment.webp";
export const PLACEHOLDER_ALT =
  "Sohail Chemical & Scientific Stores — laboratory and scientific supplies";

export type ImageLike = {
  image?: string | null;
  imageAlt?: string | null;
  gallery?: { url: string; alt?: string | null; order?: number }[] | null;
  category?: string | null;
  name?: string | null;
};

export function resolveProductImage(product: ImageLike): {
  src: string;
  alt: string;
  isFallback: boolean;
} {
  if (product.image) {
    return {
      src: product.image,
      alt: product.imageAlt?.trim() || product.name || PLACEHOLDER_ALT,
      isFallback: false,
    };
  }

  const gallery = [...(product.gallery ?? [])].sort(
    (a, b) => (a.order ?? 0) - (b.order ?? 0),
  );
  if (gallery.length > 0) {
    return {
      src: gallery[0].url,
      alt: gallery[0].alt?.trim() || product.name || PLACEHOLDER_ALT,
      isFallback: false,
    };
  }

  const catImage = categoryImage(product.category);
  if (catImage) {
    return {
      src: catImage,
      alt:
        categoryImageAlt(product.category) ??
        `${product.category} supplied by Sohail Chemical & Scientific Stores`,
      isFallback: true,
    };
  }

  return { src: PLACEHOLDER_IMAGE, alt: PLACEHOLDER_ALT, isFallback: true };
}

/** Full ordered gallery for the product page, main image first. */
export function resolveGallery(product: ImageLike) {
  const out: { src: string; alt: string; isFallback: boolean }[] = [];

  if (product.image) {
    out.push({
      src: product.image,
      alt: product.imageAlt?.trim() || product.name || PLACEHOLDER_ALT,
      isFallback: false,
    });
  }

  for (const g of [...(product.gallery ?? [])].sort(
    (a, b) => (a.order ?? 0) - (b.order ?? 0),
  )) {
    if (out.some((o) => o.src === g.url)) continue;
    out.push({
      src: g.url,
      alt: g.alt?.trim() || product.name || PLACEHOLDER_ALT,
      isFallback: false,
    });
  }

  if (out.length === 0) out.push(resolveProductImage(product));
  return out;
}
