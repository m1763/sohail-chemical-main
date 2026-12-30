"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { ArrowRight, Check, ClipboardList, MessageCircle } from "lucide-react";

import { useAppStore, type Product } from "@/store/AppStore";
import { AVAILABILITY_LABEL } from "@/lib/product-meta";
import { resolveProductImage } from "@/lib/product-image";
import { useSiteSettings } from "@/components/providers/site-settings-provider";
import { buildWhatsappLink } from "@/lib/site-settings-shared";
import { productEnquiryMessage } from "@/lib/enquiry";
import { useToast } from "@/hooks/use-toast";

/**
 * Catalogue product card.
 *
 * Shows the image (or its category photograph as a stand-in), name, category,
 * a genuine short specification and quote actions. It never shows a price —
 * the site publishes no pricing.
 */
export default function ProductCard({
  product,
  priority = false,
}: {
  product: Product;
  priority?: boolean;
}) {
  const { addToQuote, isInQuoteCart } = useAppStore();
  const settings = useSiteSettings();
  const { toast } = useToast();
  const [justAdded, setJustAdded] = useState(false);

  const inCart = isInQuoteCart(product.id);
  const media = resolveProductImage(product);
  const href = `/products/${product.slug || product.id}`;

  // Up to three specifications that actually have values.
  const keySpecs = [
    product.model && { label: "Model", value: product.model },
    product.packSizes?.length && {
      label: "Size",
      value: product.packSizes.slice(0, 2).join(", "),
    },
    product.grade && { label: "Grade", value: product.grade },
    product.purity && { label: "Purity", value: product.purity },
    product.brand && { label: "Brand", value: product.brand },
    product.origin && { label: "Origin", value: product.origin },
  ].filter(Boolean) as { label: string; value: string }[];

  const handleAdd = () => {
    addToQuote({
      productId: product.id,
      name: product.name,
      category: product.category,
      qty: 1,
      packSize: product.packSizes?.[0],
      grade: product.grade ?? undefined,
      model: product.model ?? undefined,
    });
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1900);
    toast({
      title: "Added to your quote request",
      description: product.name,
    });
  };

  return (
    <article className="card-surface card-hover group flex h-full flex-col overflow-hidden">
      {/* Media */}
      <Link
        href={href}
        aria-label={product.name}
        className="relative block aspect-[4/3] overflow-hidden bg-gradient-wash"
      >
        <Image
          src={media.src}
          alt={media.alt}
          fill
          priority={priority}
          loading={priority ? undefined : "lazy"}
          sizes="(max-width: 640px) 100vw, (max-width: 1280px) 45vw, 340px"
          className="object-cover transition-transform duration-[700ms] ease-out will-change-transform group-hover:scale-[1.06]"
        />
        {/* Keeps light product photography legible against the white card */}
        <span
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-primary/10 via-transparent to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100"
        />

        {product.featured && (
          <span className="absolute right-3 top-3 rounded-full bg-secondary px-2.5 py-1 text-[10.5px] font-semibold uppercase tracking-wide text-white shadow-sm">
            Featured
          </span>
        )}
        {product.availability && (
          <span className="absolute left-3 top-3 rounded-full bg-white/95 px-2.5 py-1 text-[10.5px] font-semibold uppercase tracking-wide text-primary shadow-sm backdrop-blur-sm">
            {AVAILABILITY_LABEL[product.availability]}
          </span>
        )}
        {media.isFallback && (
          <span className="absolute bottom-2 left-3 rounded bg-primary/70 px-2 py-0.5 text-[9.5px] font-medium uppercase tracking-wide text-white/90 backdrop-blur-sm">
            Category image
          </span>
        )}
      </Link>

      {/* Body */}
      <div className="flex flex-1 flex-col p-5">
        <Link
          href={`/products?category=${encodeURIComponent(product.category)}`}
          className="text-[11px] font-semibold uppercase tracking-[0.12em] text-secondary transition-colors hover:text-primary"
        >
          {product.subcategory || product.category}
        </Link>

        <h3 className="mt-2 font-display text-[15.5px] font-bold leading-snug text-primary">
          <Link href={href} className="transition-colors hover:text-secondary">
            {product.name}
          </Link>
        </h3>

        {keySpecs.length > 0 && (
          <dl className="mt-3.5 space-y-1.5 border-t border-border pt-3.5">
            {keySpecs.slice(0, 3).map((s) => (
              <div key={s.label} className="flex gap-2 text-[12.5px]">
                <dt className="shrink-0 text-faint">{s.label}</dt>
                <dd className="break-anywhere ml-auto text-right font-medium text-foreground">
                  {s.value}
                </dd>
              </div>
            ))}
          </dl>
        )}

        {/* Actions — quote only, no checkout */}
        <div className="mt-auto space-y-2 pt-5">
          {product.price && (
            <div className="text-[13.5px] font-bold text-secondary">
              {product.price}
            </div>
          )}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleAdd}
              className={`inline-flex min-w-0 flex-1 items-center justify-center gap-1.5 rounded-md px-3 py-2.5 text-[13px] font-semibold text-white transition-all duration-200 ${
                justAdded || inCart
                  ? "bg-success"
                  : "bg-primary hover:bg-secondary active:scale-[0.98]"
              }`}
            >
              {justAdded || inCart ? (
                <>
                  <Check className="h-4 w-4 shrink-0 animate-in zoom-in-50 duration-300" aria-hidden="true" />
                  <span className="truncate">In Quote</span>
                </>
              ) : (
                <>
                  <ClipboardList className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span className="truncate">Add to Quote</span>
                </>
              )}
            </button>

            <a
              href={buildWhatsappLink(settings.whatsapp, productEnquiryMessage(product))}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Enquire about ${product.name} on WhatsApp`}
              className="shrink-0 rounded-md border border-border p-2.5 text-subtle transition-colors hover:border-[#25D366] hover:text-[#25D366]"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>

          <Link
            href={href}
            className="group/link inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-secondary underline-offset-4 hover:underline"
          >
            View Details
            <ArrowRight
              className="h-3.5 w-3.5 transition-transform duration-200 group-hover/link:translate-x-0.5"
              aria-hidden="true"
            />
          </Link>
        </div>
      </div>
    </article>
  );
}
