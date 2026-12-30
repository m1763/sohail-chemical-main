import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import type { Metadata } from "next";
import { ArrowRight, ClipboardList } from "lucide-react";

import { categoryBySlug, CATEGORIES } from "@/data/catalogue";
import { getProductsInCategory, getCategoryCounts } from "@/lib/catalogue-source";
import { generateCategorySEO } from "@/lib/seo";
import { Icon } from "@/components/site/Icon";
import { Reveal, Stagger } from "@/components/site/motion";
import { BreadcrumbSchema } from "@/components/seo/structured-data";
import QuoteCta from "@/components/site/QuoteCta";
import ProductCatalogue from "../../ProductCatalogue";

// Cached via ISR and revalidated on demand when admin edits products/categories.
export const revalidate = false;

export function generateStaticParams() {
  return CATEGORIES.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Promise<Metadata> {
  const category = categoryBySlug(params.slug);
  if (!category) return { title: "Category not found" };
  return generateCategorySEO(category);
}

export default async function CategoryPage({
  params,
}: {
  params: { slug: string };
}) {
  const category = categoryBySlug(params.slug);
  if (!category) notFound();

  const [products, counts] = await Promise.all([
    getProductsInCategory(category.name),
    getCategoryCounts(),
  ]);

  // Subcategories present in this category, with their counts.
  const subMap = new Map<string, number>();
  for (const p of products) {
    if (p.subcategory) subMap.set(p.subcategory, (subMap.get(p.subcategory) ?? 0) + 1);
  }
  const subcategories = Array.from(subMap.entries()).sort((a, b) => b[1] - a[1]);

  const siblings = CATEGORIES.filter(
    (c) => c.group === category.group && c.slug !== category.slug,
  ).slice(0, 6);

  return (
    <>
      <BreadcrumbSchema
        items={[
          { name: "Home", path: "/" },
          { name: "Products", path: "/products" },
          { name: category.name, path: `/products/category/${category.slug}` },
        ]}
      />

      {/* ── Category hero with its photograph ── */}
      <section className="relative overflow-hidden bg-primary text-white">
        {category.image && (
          <>
            <Image
              src={category.image}
              alt={category.imageAlt ?? category.name}
              fill
              priority
              sizes="100vw"
              className="object-cover object-center"
            />
            {/* Navy scrim: enough contrast for the text without crushing the photo */}
            <div
              className="absolute inset-0 bg-gradient-to-r from-primary/95 via-primary/80 to-primary/45"
              aria-hidden="true"
            />
          </>
        )}
        <div className="absolute inset-0 lab-grid-dark" aria-hidden="true" />

        <div className="container relative py-12 lg:py-16">
          <nav aria-label="Breadcrumb" className="mb-5">
            <ol className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[13px] text-white/70">
              <li>
                <Link href="/" className="transition-colors hover:text-secondary">
                  Home
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li>
                <Link href="/products" className="transition-colors hover:text-secondary">
                  Products
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li className="text-white">{category.name}</li>
            </ol>
          </nav>

          <div className="max-w-2xl">
            <div className="flex items-center gap-3">
              <span className="grid h-11 w-11 place-items-center rounded-md bg-white/12 text-secondary ring-1 ring-white/20">
                <Icon name={category.icon} className="h-5 w-5" />
              </span>
              <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-secondary">
                {counts[category.name] ?? products.length} products
              </span>
            </div>

            <h1 className="mt-4 font-display text-[30px] font-bold leading-tight text-white sm:text-[38px] lg:text-[42px]">
              {category.name}
            </h1>
            {category.description && (
              <p className="mt-4 text-[15px] leading-relaxed text-white/85 sm:text-base">
                {category.description}
              </p>
            )}

            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                href="/quote"
                className="inline-flex items-center gap-2 rounded-md bg-secondary px-5 py-3 text-[13.5px] font-semibold text-white transition-colors hover:bg-white hover:text-primary"
              >
                <ClipboardList className="h-4 w-4" aria-hidden="true" />
                Request a Quote
              </Link>
              <Link
                href="/products"
                className="inline-flex items-center gap-2 rounded-md border border-white/25 px-5 py-3 text-[13.5px] font-semibold text-white transition-colors hover:border-white hover:bg-white/10"
              >
                All categories
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ── Subcategory shortcuts ── */}
      {subcategories.length > 1 && (
        <div className="border-b border-border bg-white">
          <div className="container py-5">
            <h2 className="text-[11px] font-semibold uppercase tracking-[0.16em] text-secondary">
              Browse by subcategory
            </h2>
            <Stagger step={40}>
              <ul className="mt-3 flex flex-wrap gap-2">
                {subcategories.map(([name, count], i) => (
                  <Reveal as="li" key={name} index={i} direction="none">
                    <Link
                      href={`/products/category/${category.slug}?subcategory=${encodeURIComponent(name)}`}
                      className="inline-flex items-center gap-2 rounded-full border border-border bg-white px-3.5 py-1.5 text-[13px] text-subtle transition-colors hover:border-secondary hover:text-secondary"
                    >
                      {name}
                      <span className="text-faint">{count}</span>
                    </Link>
                  </Reveal>
                ))}
              </ul>
            </Stagger>
          </div>
        </div>
      )}

      <Suspense
        fallback={
          <div className="container py-16 text-center text-sm text-faint">
            Loading products…
          </div>
        }
      >
        <ProductCatalogue
          lockedCategory={category.name}
          initialProducts={products as never}
        />
      </Suspense>

      {/* ── Sibling categories ── */}
      {siblings.length > 0 && (
        <section className="border-t border-border bg-gradient-wash py-14">
          <div className="container">
            <h2 className="font-display text-xl font-bold text-primary">
              Related categories
            </h2>
            <div className="rule-accent mt-3" />
            <Stagger step={60}>
              <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {siblings.map((c, i) => (
                  <Reveal as="li" key={c.slug} index={i}>
                    <Link
                      href={`/products/category/${c.slug}`}
                      className="card-surface card-hover group flex items-center gap-4 overflow-hidden"
                    >
                      {c.image && (
                        <span className="relative h-20 w-24 shrink-0 overflow-hidden">
                          <Image
                            src={c.image}
                            alt=""
                            fill
                            loading="lazy"
                            sizes="96px"
                            className="object-cover transition-transform duration-500 group-hover:scale-105"
                          />
                        </span>
                      )}
                      <span className="min-w-0 py-3 pr-4">
                        <span className="block font-display text-[14.5px] font-bold leading-snug text-primary transition-colors group-hover:text-secondary">
                          {c.name}
                        </span>
                        <span className="mt-0.5 block text-[12.5px] text-faint">
                          {counts[c.name] ?? 0} products
                        </span>
                      </span>
                    </Link>
                  </Reveal>
                ))}
              </ul>
            </Stagger>
          </div>
        </section>
      )}

      <QuoteCta />
    </>
  );
}
