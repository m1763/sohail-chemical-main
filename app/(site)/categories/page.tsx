import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";

import { CATEGORIES, CATALOGUE_SECTIONS, entriesInSection } from "@/data/catalogue";
import { generateSEO } from "@/lib/seo";
import { Icon } from "@/components/site/Icon";
import { PageHero, Section, SectionHeading } from "@/components/site/Section";
import { BreadcrumbSchema } from "@/components/seo/structured-data";
import QuoteCta from "@/components/site/QuoteCta";

export const metadata: Metadata = generateSEO({
  title: "Product Categories",
  description:
    "All product categories supplied by Sohail Chemical & Scientific Stores — laboratory chemicals, scientific equipment, medical supplies, educational lab kits, industrial chemicals, lab models, filters, glassware, HPLC solvents, nutraceuticals, perfumery chemicals, active pharmaceutical ingredients, 99.999% metals and research-grade chemicals.",
  path: "/categories",
});

export default function CategoriesPage() {
  return (
    <>
      <BreadcrumbSchema
        items={[
          { name: "Home", path: "/" },
          { name: "Categories", path: "/categories" },
        ]}
      />

      <PageHero
        eyebrow="Products & Services"
        title="Product Categories"
        description="Sohail Chemical & Scientific Stores offers a diverse range of products tailored to meet the needs of scientific and medical communities."
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Categories" }]}
      />

      <Section tone="white">
        <SectionHeading
          eyebrow={`${CATEGORIES.length} categories`}
          title="Browse by category"
          action={{ href: "/products", label: "View the full catalogue" }}
        />

        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {CATEGORIES.map((c) => (
            <li key={c.slug}>
              <Link
                href={`/products?category=${encodeURIComponent(c.name)}`}
                className="card-surface card-hover group flex h-full flex-col p-6"
              >
                <span className="grid h-12 w-12 place-items-center rounded-md bg-accent text-secondary transition-colors group-hover:bg-secondary group-hover:text-white">
                  <Icon name={c.icon} className="h-6 w-6" />
                </span>
                <h2 className="mt-4 font-display text-[16px] font-bold leading-snug text-primary transition-colors group-hover:text-secondary">
                  {c.name}
                </h2>
                {c.description && (
                  <p className="mt-2 text-[13.5px] leading-relaxed text-subtle">
                    {c.description}
                  </p>
                )}
                <span className="mt-auto pt-5 text-[13px] font-semibold text-secondary">
                  View products →
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </Section>

      {/* Grouped view mirroring the company profile's own structure */}
      <Section tone="wash" pattern="grid">
        <SectionHeading
          eyebrow="Products & Services"
          title="What we supply, in detail"
          description="Grouped exactly as set out in our company profile."
        />

        <div className="grid gap-6 lg:grid-cols-2">
          {CATALOGUE_SECTIONS.map((sec) => {
            const entries = entriesInSection(sec.key);
            if (entries.length === 0) return null;
            return (
              <article key={sec.key} className="card-surface p-7">
                <div className="flex items-center gap-3">
                  <span className="grid h-11 w-11 place-items-center rounded-md bg-gradient-primary text-white">
                    <Icon name={sec.icon} className="h-5 w-5" />
                  </span>
                  <h2 className="font-display text-[17px] font-bold leading-snug text-primary">
                    {sec.heading}
                  </h2>
                </div>

                <ul className="mt-5 space-y-3.5">
                  {entries.map((e) => (
                    <li key={e.slug} className="border-b border-border pb-3.5 last:border-0 last:pb-0">
                      <Link
                        href={`/products?category=${encodeURIComponent(e.category)}`}
                        className="group flex items-start gap-2.5"
                      >
                        <Icon
                          name={e.icon}
                          className="mt-0.5 h-4 w-4 shrink-0 text-secondary"
                        />
                        <span className="min-w-0">
                          <span className="block text-[14px] font-semibold text-primary transition-colors group-hover:text-secondary">
                            {e.name}
                          </span>
                          {e.description && (
                            <span className="mt-0.5 block text-[13px] leading-relaxed text-subtle">
                              {e.description}
                            </span>
                          )}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </article>
            );
          })}
        </div>

        <div className="mt-8">
          <Link
            href="/products"
            className="inline-flex items-center gap-2 rounded-md bg-primary px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-secondary"
          >
            Browse the full catalogue
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </Section>

      <QuoteCta />
    </>
  );
}
