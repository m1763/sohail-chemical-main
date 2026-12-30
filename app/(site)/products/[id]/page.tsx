import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import {
  AlertTriangle,
  BadgeCheck,
  Boxes,
  FileText,
  ShieldAlert,
  Thermometer,
} from "lucide-react";

import {
  getProductById,
  getProducts,
  getRelatedProducts,
} from "@/lib/catalogue-source";
import { generateProductSEO } from "@/lib/seo";
import { AVAILABILITY_LABEL, type Availability } from "@/lib/product-meta";
import { resolveGallery } from "@/lib/product-image";
import { categoryBySlug, categoryByName } from "@/data/catalogue";
import { Icon } from "@/components/site/Icon";
import { Section, SectionHeading } from "@/components/site/Section";
import { Reveal, Stagger } from "@/components/site/motion";
import ProductCard from "@/components/site/ProductCard";
import { BreadcrumbSchema, ProductSchema } from "@/components/seo/structured-data";
import QuoteCta from "@/components/site/QuoteCta";
import ProductActions from "./ProductActions";
import ProductGallery from "./ProductGallery";

export const revalidate = false;
export const dynamicParams = true;

export async function generateStaticParams() {
  const { data } = await getProducts();
  return data
    .filter((p) => p.active !== false)
    .slice(0, 500)
    .map((p) => ({ id: p.slug || p.id }));
}

export async function generateMetadata({
  params,
}: {
  params: { id: string };
}): Promise<Metadata> {
  const product = await getProductById(params.id);
  if (!product) return { title: "Product not found" };
  return generateProductSEO(product);
}

/** A specification row renders only when the field actually has a value. */
function SpecRow({
  label,
  value,
}: {
  label: string;
  value?: string | null | string[];
}) {
  const text = Array.isArray(value) ? value.join(", ") : value;
  if (!text || !String(text).trim()) return null;
  return (
    <div className="flex flex-col gap-1 border-b border-border py-3 sm:flex-row sm:gap-4">
      <dt className="w-full shrink-0 text-[13px] font-medium text-faint sm:w-52">
        {label}
      </dt>
      <dd className="break-anywhere text-[14px] font-medium text-foreground">
        {text}
      </dd>
    </div>
  );
}

function InfoBlock({
  icon: IconCmp,
  title,
  children,
  tone = "default",
}: {
  icon: typeof FileText;
  title: string;
  children: React.ReactNode;
  tone?: "default" | "warning";
}) {
  return (
    <div
      className={`rounded-lg border p-5 ${
        tone === "warning"
          ? "border-warning/30 bg-warning/[0.06]"
          : "border-border bg-white"
      }`}
    >
      <div className="flex items-center gap-2.5">
        <IconCmp
          className={`h-[18px] w-[18px] shrink-0 ${
            tone === "warning" ? "text-warning" : "text-secondary"
          }`}
          aria-hidden="true"
        />
        <h3 className="font-display text-[14px] font-bold text-primary">{title}</h3>
      </div>
      <div className="mt-2.5 whitespace-pre-line text-[13.5px] leading-relaxed text-subtle">
        {children}
      </div>
    </div>
  );
}

export default async function ProductDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const product = await getProductById(params.id);
  if (!product) notFound();

  const related = await getRelatedProducts(product, 4);
  const gallery = resolveGallery(product);
  const category = categoryByName(product.category);

  const hasDocuments =
    product.datasheetUrl || product.msdsUrl || product.coaAvailable;

  const hasFewSpecs =
    !product.model &&
    !product.brand &&
    !product.casNumber &&
    !product.grade &&
    !product.purity &&
    !product.origin &&
    (product.packSizes?.length ?? 0) === 0;

  const categoryHref = category
    ? `/products/category/${category.slug}`
    : `/products?category=${encodeURIComponent(product.category)}`;

  return (
    <>
      <ProductSchema product={product} />
      <BreadcrumbSchema
        items={[
          { name: "Home", path: "/" },
          { name: "Products", path: "/products" },
          { name: product.category, path: categoryHref },
          { name: product.name, path: `/products/${product.slug || product.id}` },
        ]}
      />

      {/* Breadcrumb strip */}
      <div className="border-b border-border bg-white">
        <div className="container py-3.5">
          <nav aria-label="Breadcrumb">
            <ol className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[13px] text-faint">
              <li>
                <Link href="/" className="transition-colors hover:text-secondary">
                  Home
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li>
                <Link
                  href="/products"
                  className="transition-colors hover:text-secondary"
                >
                  Products
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li>
                <Link href={categoryHref} className="transition-colors hover:text-secondary">
                  {product.category}
                </Link>
              </li>
              {product.subcategory && (
                <>
                  <li aria-hidden="true">/</li>
                  <li>
                    <Link
                      href={`${categoryHref}?subcategory=${encodeURIComponent(product.subcategory)}`}
                      className="transition-colors hover:text-secondary"
                    >
                      {product.subcategory}
                    </Link>
                  </li>
                </>
              )}
              <li aria-hidden="true">/</li>
              <li className="text-primary">{product.name}</li>
            </ol>
          </nav>
        </div>
      </div>

      <div className="container py-10 lg:py-14">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_380px] lg:gap-12">
          {/* ── Main column ── */}
          <div className="min-w-0">
            <Reveal>
              <ProductGallery images={gallery} productName={product.name} />
            </Reveal>

            <Reveal delay={90}>
              <div className="mt-8">
                <div className="flex flex-wrap items-center gap-2.5">
                  <Link
                    href={categoryHref}
                    className="text-[11.5px] font-semibold uppercase tracking-[0.12em] text-secondary transition-colors hover:text-primary"
                  >
                    {product.category}
                  </Link>
                  {product.subcategory && (
                    <>
                      <span className="text-faint" aria-hidden="true">·</span>
                      <span className="text-[11.5px] font-medium uppercase tracking-[0.12em] text-faint">
                        {product.subcategory}
                      </span>
                    </>
                  )}
                </div>

                <h1 className="mt-3 font-display text-[26px] font-bold leading-tight text-primary sm:text-[32px]">
                  {product.name}
                </h1>

                <div className="mt-4 flex flex-wrap items-center gap-2.5">
                  {product.model && (
                    <span className="inline-flex items-center gap-2 rounded-full border border-border bg-white px-3.5 py-1.5 text-[12.5px] font-semibold text-primary">
                      <span className="text-faint">Model</span>
                      <span className="font-mono">{product.model}</span>
                    </span>
                  )}
                  {product.availability && (
                    <span className="inline-flex items-center gap-2 rounded-full bg-accent px-3.5 py-1.5 text-[12.5px] font-semibold text-primary">
                      <BadgeCheck className="h-4 w-4 text-secondary" aria-hidden="true" />
                      {AVAILABILITY_LABEL[product.availability as Availability]}
                    </span>
                  )}
                  {product.price && (
                    <span className="inline-flex items-center gap-2 rounded-full bg-secondary/10 px-3.5 py-1.5 text-[12.5px] font-semibold text-secondary">
                      {product.price}
                    </span>
                  )}
                </div>

                {product.description && (
                  <p className="mt-5 whitespace-pre-line text-[15px] leading-relaxed text-subtle">
                    {product.description}
                  </p>
                )}
              </div>
            </Reveal>

            {/* Specifications */}
            <Reveal delay={120}>
              <div className="mt-9">
                <h2 className="font-display text-lg font-bold text-primary">
                  Specifications
                </h2>
                <div className="rule-accent mt-3" />
                <dl className="mt-4">
                  <SpecRow label="Category" value={product.category} />
                  <SpecRow label="Subcategory" value={product.subcategory} />
                  <SpecRow label="Model / catalogue number" value={product.model} />
                  <SpecRow label="Manufacturer / brand" value={product.brand} />
                  <SpecRow label="Chemical formula" value={product.formula} />
                  <SpecRow label="CAS number" value={product.casNumber} />
                  <SpecRow label="Grade" value={product.grade} />
                  <SpecRow label="Purity / concentration" value={product.purity} />
                  <SpecRow label="Capacity / size" value={product.packSizes} />
                  <SpecRow label="Packing" value={product.packaging} />
                  <SpecRow label="Supplied per" value={product.unit} />
                  <SpecRow label="Country of origin" value={product.origin} />
                  <SpecRow label="Minimum order quantity" value={product.moq} />
                  <SpecRow label="Price" value={product.price} />
                  {product.specs
                    ?.filter(
                      (s) =>
                        !["Capacity / Size", "Packing", "Supplied Per"].includes(
                          s.label,
                        ),
                    )
                    .map((s) => (
                      <SpecRow key={s.label} label={s.label} value={s.value} />
                    ))}
                </dl>

                {hasFewSpecs && (
                  <p className="mt-4 text-[13.5px] leading-relaxed text-faint">
                    Full technical specifications for this product are confirmed on
                    enquiry. Tell us the grade, purity and pack size you need and our
                    team will respond with exact details.
                  </p>
                )}
              </div>
            </Reveal>

            {/* Applications */}
            {(product.applications?.length ?? 0) > 0 && (
              <Reveal delay={140}>
                <div className="mt-9">
                  <h2 className="font-display text-lg font-bold text-primary">
                    Applications
                  </h2>
                  <div className="rule-accent mt-3" />
                  <ul className="mt-4 flex flex-wrap gap-2">
                    {product.applications.map((a) => (
                      <li key={a} className="chip">
                        {a}
                      </li>
                    ))}
                  </ul>
                </div>
              </Reveal>
            )}

            {/* Storage / safety / documents */}
            {(product.storage || product.safety || hasDocuments) && (
              <div className="mt-9 grid gap-4 sm:grid-cols-2">
                {product.storage && (
                  <Reveal index={0}>
                    <InfoBlock icon={Thermometer} title="Storage instructions">
                      {product.storage}
                    </InfoBlock>
                  </Reveal>
                )}
                {product.safety && (
                  <Reveal index={1}>
                    <InfoBlock icon={ShieldAlert} title="Safety information" tone="warning">
                      {product.safety}
                    </InfoBlock>
                  </Reveal>
                )}
                {hasDocuments && (
                  <Reveal index={2}>
                    <InfoBlock icon={FileText} title="Technical documents">
                      <ul className="space-y-1.5">
                        {product.datasheetUrl && (
                          <li>
                            <a
                              href={product.datasheetUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="font-semibold text-secondary underline-offset-4 hover:underline"
                            >
                              Technical datasheet →
                            </a>
                          </li>
                        )}
                        {product.msdsUrl && (
                          <li>
                            <a
                              href={product.msdsUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="font-semibold text-secondary underline-offset-4 hover:underline"
                            >
                              MSDS / SDS →
                            </a>
                          </li>
                        )}
                        {product.coaAvailable && (
                          <li>Certificate of Analysis available on request.</li>
                        )}
                      </ul>
                    </InfoBlock>
                  </Reveal>
                )}
              </div>
            )}

            {/* MSDS availability — profile-supported */}
            <Reveal delay={80}>
              <div className="mt-6 flex gap-3 rounded-lg border border-border bg-accent p-5">
                <AlertTriangle
                  className="mt-0.5 h-[18px] w-[18px] shrink-0 text-secondary"
                  aria-hidden="true"
                />
                <p className="text-[13.5px] leading-relaxed text-primary">
                  Material Safety Data Sheets (MSDS) are provided with all chemical
                  products, along with expert guidance on handling, storage and
                  disposal of hazardous materials.{" "}
                  <Link
                    href="/quality-safety"
                    className="font-semibold underline underline-offset-4"
                  >
                    Read our quality &amp; safety approach
                  </Link>
                  .
                </p>
              </div>
            </Reveal>
          </div>

          {/* ── Sidebar ── */}
          <aside className="lg:sticky lg:top-28 lg:self-start">
            <ProductActions product={product as never} />

            <div className="card-surface mt-4 p-6">
              <div className="flex items-center gap-2.5">
                <Boxes className="h-[18px] w-[18px] text-secondary" aria-hidden="true" />
                <h2 className="font-display text-[14px] font-bold text-primary">
                  Bulk &amp; customized supply
                </h2>
              </div>
              <p className="mt-2.5 text-[13.5px] leading-relaxed text-subtle">
                We offer bulk purchasing and customized packaging options. For larger
                or recurring requirements, include your expected volume in the quote
                request.
              </p>
            </div>

            {category && (
              <Link
                href={categoryHref}
                className="card-surface card-hover mt-4 flex items-center gap-3.5 p-5"
              >
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-md bg-accent text-secondary">
                  <Icon name={category.icon} className="h-5 w-5" />
                </span>
                <span className="min-w-0">
                  <span className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-secondary">
                    Browse category
                  </span>
                  <span className="mt-0.5 block text-[13.5px] font-semibold leading-snug text-primary">
                    {category.name}
                  </span>
                </span>
              </Link>
            )}
          </aside>
        </div>
      </div>

      {/* Related products */}
      {related.length > 0 && (
        <Section tone="white" className="py-14 lg:py-16">
          <SectionHeading
            eyebrow="Related"
            title={`More in ${product.subcategory || product.category}`}
            action={{ href: categoryHref, label: "View category" }}
          />
          <Stagger step={80}>
            <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {related.map((p, i) => (
                <Reveal as="li" key={p.id} index={i}>
                  <ProductCard product={p as never} />
                </Reveal>
              ))}
            </ul>
          </Stagger>
        </Section>
      )}

      <QuoteCta />
    </>
  );
}
