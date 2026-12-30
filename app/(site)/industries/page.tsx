import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight, ClipboardList } from "lucide-react";

import { INDUSTRIES, INDUSTRIES_NOTE } from "@/lib/company";
import {
  CATEGORIES,
  INDUSTRY_IMAGES,
  categoryByName,
  resolveCategoryName,
} from "@/data/catalogue";
import { generateSEO } from "@/lib/seo";
import { Icon } from "@/components/site/Icon";
import { PageHero, Section, SectionHeading } from "@/components/site/Section";
import { Reveal } from "@/components/site/motion";
import { BreadcrumbSchema } from "@/components/seo/structured-data";
import QuoteCta from "@/components/site/QuoteCta";

export const metadata: Metadata = generateSEO({
  title: "Industries We Serve",
  description:
    "Sohail Chemical & Scientific Stores supplies educational institutions, research laboratories, healthcare and medical facilities, and industrial and manufacturing units — with customized solutions and bulk supply options.",
  path: "/industries",
});

/**
 * The company profile names some ranges with wording the taxonomy has since
 * refined ("Glassware" -> "Laboratory Glassware & Labware"). Resolving through
 * the alias map keeps the profile's own words on the page while linking to the
 * category that actually holds those products.
 */
const resolved = (name: string) => categoryByName(resolveCategoryName(name));

const iconFor = (name: string) => resolved(name)?.icon ?? "FlaskConical";

export default function IndustriesPage() {
  return (
    <>
      <BreadcrumbSchema
        items={[
          { name: "Home", path: "/" },
          { name: "Industries", path: "/industries" },
        ]}
      />

      <PageHero
        eyebrow="Industries We Serve"
        title="Supplying the sectors that depend on precision"
        description="Our products cater to a wide range of industries. We understand that each industry has unique requirements, which is why we offer customized solutions and bulk supply options."
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Industries" }]}
      />

      {/* Jump links */}
      <div className="border-b border-border bg-white">
        <div className="container">
          <nav aria-label="Industries" className="scrollbar-hide -mx-1 overflow-x-auto">
            <ul className="flex w-max gap-1 py-3">
              {INDUSTRIES.map((ind) => (
                <li key={ind.slug}>
                  <a
                    href={`#${ind.slug}`}
                    className="inline-flex items-center gap-2 whitespace-nowrap rounded-md px-3.5 py-2 text-[13px] font-medium text-subtle transition-colors hover:bg-accent hover:text-primary"
                  >
                    <Icon name={ind.icon} className="h-4 w-4 text-secondary" />
                    {ind.name}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </div>

      {INDUSTRIES.map((ind, i) => (
        <Section
          key={ind.slug}
          id={ind.slug}
          tone={i % 2 === 0 ? "white" : "wash"}
          className="scroll-mt-24 py-14 lg:py-20"
        >
          <div className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:gap-14">
            <div>
              <span className="grid h-14 w-14 place-items-center rounded-lg bg-gradient-primary text-white">
                <Icon name={ind.icon} className="h-7 w-7" />
              </span>
              <h2 className="mt-5 font-display text-[24px] font-bold leading-tight text-primary sm:text-[30px]">
                {ind.name}
              </h2>
              <div className="rule-accent mt-4" />
              <p className="mt-4 text-[15px] leading-relaxed text-subtle">
                {ind.description}
              </p>

              <div className="mt-7 flex flex-wrap gap-3">
                <Link
                  href="/quote"
                  className="inline-flex items-center gap-2 rounded-md bg-primary px-5 py-3 text-[13.5px] font-semibold text-white transition-colors hover:bg-secondary"
                >
                  <ClipboardList className="h-4 w-4" aria-hidden="true" />
                  Request a Quote
                </Link>
                <Link
                  href="/products"
                  className="inline-flex items-center gap-2 rounded-md border border-border bg-white px-5 py-3 text-[13.5px] font-semibold text-primary transition-colors hover:border-secondary hover:text-secondary"
                >
                  Browse Products
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </div>

            <div>
              {INDUSTRY_IMAGES[ind.slug] && (
                <Reveal zoom className="mb-7 block">
                  <div className="relative aspect-[16/10] overflow-hidden rounded-2xl bg-gradient-wash shadow-card">
                    <Image
                      src={INDUSTRY_IMAGES[ind.slug].src}
                      alt={INDUSTRY_IMAGES[ind.slug].alt}
                      fill
                      loading={i === 0 ? "eager" : "lazy"}
                      priority={i === 0}
                      sizes="(max-width: 1024px) 100vw, 620px"
                      className="object-cover"
                    />
                  </div>
                </Reveal>
              )}
              <div className="text-[11px] font-semibold uppercase tracking-[0.16em] text-secondary">
                Relevant product categories
              </div>
              <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                {ind.categories.map((cat) => (
                  <li key={cat}>
                    <Link
                      href={
                        resolved(cat)
                          ? `/products/category/${resolved(cat)!.slug}`
                          : `/products?category=${encodeURIComponent(cat)}`
                      }
                      className="card-surface card-hover group flex items-center gap-3.5 p-4"
                    >
                      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-md bg-accent text-secondary transition-colors group-hover:bg-secondary group-hover:text-white">
                        <Icon name={iconFor(cat)} className="h-[18px] w-[18px]" />
                      </span>
                      <span className="min-w-0 text-[13.5px] font-semibold leading-snug text-primary transition-colors group-hover:text-secondary">
                        {cat}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </Section>
      ))}

      <Section tone="default">
        <SectionHeading
          align="center"
          eyebrow="Customized Supply"
          title="Every sector supplied on its own terms"
          description={INDUSTRIES_NOTE}
        />
      </Section>

      <QuoteCta />
    </>
  );
}
