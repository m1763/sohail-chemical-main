import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";

import { generateSEO } from "@/lib/seo";
import { EQUIPMENT_CATEGORIES, CHEMICAL_CATEGORIES } from "@/data/catalogue";
import {
  getCategoryCounts,
  getFeaturedProducts,
  getProducts,
} from "@/lib/catalogue-source";
import { PageHero, Section, SectionHeading } from "@/components/site/Section";
import { Reveal, Stagger } from "@/components/site/motion";
import { Icon } from "@/components/site/Icon";
import ProductCard from "@/components/site/ProductCard";
import { BreadcrumbSchema } from "@/components/seo/structured-data";
import QuoteCta from "@/components/site/QuoteCta";
import ProductCatalogue from "./ProductCatalogue";

export const revalidate = false;

export const metadata: Metadata = generateSEO({
  title: "Products",
  description:
    "Browse the Sohail Chemical & Scientific Stores catalogue — laboratory glassware, analytical instruments, centrifuges, ovens and incubators, microscopes, anatomical models, microbiology and sterilization equipment, consumables and laboratory chemicals. Request a quote for any product.",
  path: "/products",
});

function CatalogueFallback() {
  return (
    <div className="container py-16">
      <div className="mx-auto h-2 w-40 animate-pulse rounded bg-muted" />
      <p className="mt-4 text-center text-sm text-faint">Loading catalogue…</p>
    </div>
  );
}

export default async function ProductsPage() {
  const [counts, featured, { data: allProducts }] = await Promise.all([
    getCategoryCounts(),
    getFeaturedProducts(6),
    getProducts(),
  ]);

  const totalProducts = Object.values(counts).reduce((n, c) => n + c, 0);

  return (
    <>
      <BreadcrumbSchema
        items={[
          { name: "Home", path: "/" },
          { name: "Products", path: "/products" },
        ]}
      />

      <PageHero
        eyebrow="Products & Services"
        title="Product Catalogue"
        description={`${totalProducts.toLocaleString("en-GB")} products across chemicals, scientific equipment, laboratory essentials and medical supplies. Add what you need to your quote request — our team confirms availability and pricing directly.`}
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Products" }]}
      />

      {/* ── Category grid with the supplied photography ── */}
      <Section tone="white" className="py-14 lg:py-16">
        <SectionHeading
          eyebrow="Shop by category"
          title="Equipment, glassware & laboratory essentials"
          description="Every category below carries products imported from our current price list."
        />

        <Stagger step={55}>
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {EQUIPMENT_CATEGORIES.map((c, i) => (
              <Reveal as="li" key={c.slug} index={i}>
                <Link
                  href={`/products/category/${c.slug}`}
                  className="card-surface card-hover group flex h-full flex-col overflow-hidden"
                >
                  <span className="relative block aspect-[4/3] overflow-hidden bg-gradient-wash">
                    {c.image && (
                      <Image
                        src={c.image}
                        alt={c.imageAlt ?? c.name}
                        fill
                        loading={i < 4 ? "eager" : "lazy"}
                        priority={i < 2}
                        sizes="(max-width: 640px) 100vw, (max-width: 1280px) 45vw, 320px"
                        className="object-cover transition-transform duration-[700ms] ease-out group-hover:scale-[1.06]"
                      />
                    )}
                    <span
                      className="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-primary/85 via-primary/25 to-transparent"
                      aria-hidden="true"
                    />
                    <span className="absolute bottom-3 left-4 right-4 flex items-end justify-between gap-2">
                      <span className="font-display text-[14.5px] font-bold leading-tight text-white drop-shadow-sm">
                        {c.name}
                      </span>
                      <span className="shrink-0 rounded-full bg-white/20 px-2 py-0.5 text-[11px] font-semibold text-white backdrop-blur-sm">
                        {counts[c.name] ?? 0}
                      </span>
                    </span>
                  </span>

                  <span className="flex flex-1 flex-col p-5">
                    {c.description && (
                      <span className="line-clamp-3 text-[13px] leading-relaxed text-subtle">
                        {c.description}
                      </span>
                    )}
                    <span className="mt-auto inline-flex items-center gap-1.5 pt-4 text-[12.5px] font-semibold text-secondary">
                      Browse category
                      <ArrowRight
                        className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5"
                        aria-hidden="true"
                      />
                    </span>
                  </span>
                </Link>
              </Reveal>
            ))}
          </ul>
        </Stagger>

        {/* Chemical ranges — quote-only until a chemical list is supplied */}
        <div className="mt-12">
          <SectionHeading
            eyebrow="Chemical ranges"
            title="Chemicals supplied to order"
            description="Our chemical ranges are quoted to your required grade, purity and pack size. Tell us what you need and our team will confirm availability."
          />
          <Stagger step={45}>
            <ul className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
              {CHEMICAL_CATEGORIES.map((c, i) => (
                <Reveal as="li" key={c.slug} index={i}>
                  <Link
                    href={`/products/category/${c.slug}`}
                    className="card-surface card-hover group flex h-full flex-col gap-3 p-5"
                  >
                    <span className="grid h-11 w-11 place-items-center rounded-md bg-accent text-secondary transition-colors group-hover:bg-secondary group-hover:text-white">
                      <Icon name={c.icon} className="h-5 w-5" />
                    </span>
                    <span className="font-display text-[14px] font-bold leading-snug text-primary transition-colors group-hover:text-secondary">
                      {c.name}
                    </span>
                    {c.description && (
                      <span className="mt-auto text-[12.5px] leading-relaxed text-faint">
                        {c.description}
                      </span>
                    )}
                  </Link>
                </Reveal>
              ))}
            </ul>
          </Stagger>
        </div>
      </Section>

      {/* ── Featured products ── */}
      {featured.length > 0 && (
        <Section tone="wash" pattern="grid" className="py-14 lg:py-16">
          <SectionHeading
            eyebrow="Featured"
            title="A cross-section of the range"
            description="A selection from across our categories. Everything in the catalogue is available to quote."
            action={{ href: "#catalogue", label: "Search the full catalogue" }}
          />
          <Stagger step={70}>
            <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {featured.map((p, i) => (
                <Reveal as="li" key={p.id} index={i}>
                  <ProductCard product={p as never} />
                </Reveal>
              ))}
            </ul>
          </Stagger>
        </Section>
      )}

      {/* ── Full searchable catalogue ── */}
      <div id="catalogue" className="scroll-mt-24 border-t border-border bg-background">
        <div className="container pt-12">
          <SectionHeading
            eyebrow="Full catalogue"
            title="Search and filter every product"
            description="Search by product name, model number, brand or specification, and narrow the results with the filters."
          />
        </div>
        <Suspense fallback={<CatalogueFallback />}>
          <ProductCatalogue initialProducts={allProducts as never} />
        </Suspense>
      </div>

      <QuoteCta />
    </>
  );
}
