import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight, Check, ClipboardList } from "lucide-react";

import {
  COMPANY,
  HIGHLIGHTS,
  IMPORTING,
  INDUSTRIES,
  INDUSTRIES_NOTE,
  ORDER_PROCESS,
  ORDER_PROCESS_CLOSING,
  QUALITY_CLOSING,
  QUALITY_INTRO,
  QUALITY_POINTS,
  WHY_CHOOSE_CLOSING,
  WHY_CHOOSE_INTRO,
  WHY_CHOOSE_US,
} from "@/lib/company";
import {
  EQUIPMENT_CATEGORIES,
  CHEMICAL_CATEGORIES,
  INDUSTRY_IMAGES,
  SECTION_IMAGES,
  entriesInSection,
} from "@/data/catalogue";
import { getCategoryCounts, getFeaturedProducts } from "@/lib/catalogue-source";
import { generateSEO } from "@/lib/seo";

import { Icon } from "@/components/site/Icon";
import { Section, SectionHeading } from "@/components/site/Section";
import { Reveal, Stagger } from "@/components/site/motion";
import Counter from "@/components/site/Counter";
import Parallax from "@/components/site/Parallax";
import { ClientLogoMarquee } from "@/components/site/ClientLogos";
import ProductCard from "@/components/site/ProductCard";
import QuoteCta from "@/components/site/QuoteCta";

export const revalidate = false;

export const metadata: Metadata = generateSEO();

/** Card for the four profile product sections. */
function TypeCard({
  icon,
  name,
  description,
  href,
}: {
  icon: string;
  name: string;
  description: string | null;
  href: string;
}) {
  return (
    <Link href={href} className="card-surface card-hover group flex h-full gap-4 p-5">
      <span className="grid h-11 w-11 shrink-0 place-items-center rounded-md bg-accent text-secondary transition-colors group-hover:bg-secondary group-hover:text-white">
        <Icon name={icon} className="h-5 w-5" />
      </span>
      <span className="min-w-0">
        <span className="block font-display text-[15px] font-bold leading-snug text-primary transition-colors group-hover:text-secondary">
          {name}
        </span>
        {description && (
          <span className="mt-1.5 block text-[13.5px] leading-relaxed text-subtle">
            {description}
          </span>
        )}
      </span>
    </Link>
  );
}

/** Photograph panel used beside the themed product sections. */
function SectionImage({
  src,
  alt,
  className = "",
  priority = false,
}: {
  src: string;
  alt: string;
  className?: string;
  priority?: boolean;
}) {
  return (
    <div
      className={`relative overflow-hidden rounded-2xl bg-gradient-wash shadow-card ${className}`}
    >
      <Image
        src={src}
        alt={alt}
        fill
        priority={priority}
        loading={priority ? undefined : "lazy"}
        sizes="(max-width: 1024px) 100vw, 560px"
        className="object-cover"
      />
    </div>
  );
}

export default async function HomePage() {
  const [counts, featured] = await Promise.all([
    getCategoryCounts(),
    getFeaturedProducts(6),
  ]);

  const totalProducts = Object.values(counts).reduce((n, c) => n + c, 0);
  const labChemicals = entriesInSection("Laboratory & Research Chemicals");
  const industrial = entriesInSection("Industrial Chemicals");
  const equipment = entriesInSection("Scientific Equipment & Lab Essentials");
  const medical = entriesInSection("Medical & Healthcare Supplies");

  return (
    <>
      {/* ── Hero ──────────────────────────────────────────────────── */}
      <section className="relative overflow-hidden bg-primary text-white">
        <Parallax strength={0.06} className="absolute inset-0">
          <Image
            src={SECTION_IMAGES.hero.src}
            alt={SECTION_IMAGES.hero.alt}
            fill
            priority
            sizes="100vw"
            className="scale-105 object-cover object-[70%_center] sm:object-center"
          />
        </Parallax>

        {/*
          Two scrims, because the text sits over the whole width on phones but
          only over the left half on wider screens. The supplied photograph
          already fades to navy on its left, so the horizontal scrim can stay
          light and let the glassware and microscope stay clearly visible.
        */}
        <div
          className="absolute inset-0 sm:hidden"
          style={{
            background:
              "linear-gradient(180deg, hsl(var(--primary) / 0.94) 0%, hsl(var(--primary) / 0.80) 45%, hsl(var(--primary) / 0.92) 100%)",
          }}
          aria-hidden="true"
        />
        <div
          className="absolute inset-0 hidden sm:block"
          style={{
            background:
              "linear-gradient(90deg, hsl(var(--primary)) 0%, hsl(var(--primary) / 0.90) 34%, hsl(var(--primary) / 0.45) 58%, hsl(var(--primary) / 0.10) 100%)",
          }}
          aria-hidden="true"
        />
        <div className="absolute inset-0 lab-grid-dark opacity-40" aria-hidden="true" />

        <div className="container relative py-16 lg:py-24">
          <div className="max-w-2xl">
            <Reveal delay={60} direction="none">
              <div className="chip border-white/25 bg-white/10 text-white backdrop-blur-sm">
                <span
                  className="h-1.5 w-1.5 rounded-full bg-secondary"
                  aria-hidden="true"
                />
                Established {COMPANY.established} · Over 30 years of experience
              </div>
            </Reveal>

            <Reveal delay={160}>
              <h1 className="mt-6 font-display text-[32px] font-extrabold leading-[1.08] text-white sm:text-[46px] lg:text-[56px]">
                Your Trusted Partner in{" "}
                <span className="text-gradient-primary">Science and Innovation.</span>
              </h1>
            </Reveal>

            <Reveal delay={280}>
              <p className="mt-6 max-w-xl text-[15px] leading-relaxed text-white/85 sm:text-base">
                Established in {COMPANY.established}, {COMPANY.name} is a leading
                supplier of high-quality chemicals, scientific equipment and medical
                supplies — serving educational institutions, research laboratories,
                healthcare providers and industrial sectors.
              </p>
            </Reveal>

            <Reveal delay={380}>
              <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-white/70">
                We import all our products directly from leading manufacturers
                worldwide, eliminating middlemen costs so our customers get the best
                quality at the most competitive prices.
              </p>
            </Reveal>

            <Reveal delay={480}>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link
                  href="/products"
                  className="group inline-flex items-center gap-2 rounded-md bg-secondary px-6 py-3.5 text-sm font-semibold text-white transition-all duration-200 hover:bg-white hover:text-primary active:scale-[0.98]"
                >
                  Browse Products
                  <ArrowRight
                    className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </Link>
                <Link
                  href="/quote"
                  className="inline-flex items-center gap-2 rounded-md border border-white/30 px-6 py-3.5 text-sm font-semibold text-white backdrop-blur-sm transition-all duration-200 hover:border-white hover:bg-white/10 active:scale-[0.98]"
                >
                  <ClipboardList className="h-4 w-4" aria-hidden="true" />
                  Request a Quote
                </Link>
              </div>
            </Reveal>

            {totalProducts > 0 && (
              <Reveal delay={600}>
                <p className="mt-7 text-[13px] text-white/60">
                  <Counter
                    value={`${totalProducts}`}
                    className="font-display text-base font-bold text-secondary"
                  />{" "}
                  products in the current catalogue across{" "}
                  {EQUIPMENT_CATEGORIES.length + CHEMICAL_CATEGORIES.length} categories
                </p>
              </Reveal>
            )}
          </div>
        </div>
      </section>

      {/* ── Trust / company highlights ─────────────────────────────── */}
      <section className="border-b border-border bg-white py-10 lg:py-12">
        <div className="container">
          <Stagger step={80}>
            <ul className="grid gap-x-6 gap-y-8 sm:grid-cols-2 lg:grid-cols-5">
              {HIGHLIGHTS.map((h, i) => (
                <Reveal as="li" key={h.label} index={i} className="flex gap-3.5">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-md bg-accent text-secondary">
                    <Icon name={h.icon} className="h-5 w-5" />
                  </span>
                  <span className="min-w-0">
                    <Counter
                      value={h.value}
                      className="block font-display text-lg font-bold leading-none text-primary"
                    />
                    <span className="mt-1 block text-[13px] font-semibold text-foreground">
                      {h.label}
                    </span>
                    <span className="mt-1 block text-[12.5px] leading-relaxed text-faint">
                      {h.detail}
                    </span>
                  </span>
                </Reveal>
              ))}
            </ul>
          </Stagger>
        </div>
      </section>

      {/* ── Product categories ─────────────────────────────────────── */}
      <Section tone="default" pattern="grid">
        <SectionHeading
          eyebrow="Products & Services"
          title="A diverse product range for science and industry"
          description="Sohail Chemical & Scientific Stores offers a diverse range of products tailored to meet the needs of scientific and medical communities."
          action={{ href: "/products", label: "Browse the full catalogue" }}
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
                        loading="lazy"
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
                </Link>
              </Reveal>
            ))}
          </ul>
        </Stagger>

        {/* Chemical ranges */}
        <div className="mt-6">
          <Stagger step={45}>
            <ul className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
              {CHEMICAL_CATEGORIES.map((c, i) => (
                <Reveal as="li" key={c.slug} index={i}>
                  <Link
                    href={`/products/category/${c.slug}`}
                    className="card-surface card-hover group flex h-full items-center gap-3 p-4"
                  >
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-md bg-accent text-secondary transition-colors group-hover:bg-secondary group-hover:text-white">
                      <Icon name={c.icon} className="h-[18px] w-[18px]" />
                    </span>
                    <span className="min-w-0 font-display text-[13.5px] font-bold leading-snug text-primary transition-colors group-hover:text-secondary">
                      {c.name}
                    </span>
                  </Link>
                </Reveal>
              ))}
            </ul>
          </Stagger>
        </div>
      </Section>

      {/* ── Featured products ──────────────────────────────────────── */}
      {featured.length > 0 && (
        <Section tone="white">
          <SectionHeading
            eyebrow="Featured"
            title="From our current catalogue"
            description="A cross-section of what we stock and supply. Every product is available to quote."
            action={{ href: "/products", label: "See all products" }}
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

      {/* ── Laboratory & research chemicals ────────────────────────── */}
      <Section tone="wash">
        <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-14">
          <Reveal direction="right">
            <SectionHeading
              eyebrow="Laboratory & Research Chemicals"
              title="High-purity chemistry for analysis and R&D"
              description="Premium chemicals and high-purity materials for analytical laboratories, academic research and industrial R&D."
            />
            <ul className="-mt-4 grid gap-3">
              {labChemicals.map((e) => (
                <li key={e.slug}>
                  <TypeCard
                    icon={e.icon}
                    name={e.name}
                    description={e.description}
                    href={`/products?category=${encodeURIComponent(e.category)}`}
                  />
                </li>
              ))}
            </ul>
          </Reveal>
          <Reveal direction="left" zoom>
            <SectionImage
              src={SECTION_IMAGES.laboratoryChemicals.src}
              alt={SECTION_IMAGES.laboratoryChemicals.alt}
              className="aspect-[4/3] w-full"
            />
          </Reveal>
        </div>
      </Section>

      {/* ── Industrial chemicals ───────────────────────────────────── */}
      <Section tone="white">
        <SectionHeading
          eyebrow="Industrial Chemicals"
          title="Bulk chemicals for manufacturing and processing"
          description="Supplying bulk chemicals for a wide range of industrial applications, with customized solutions and bulk supply options."
          action={{
            href: "/products/category/industrial-chemicals",
            label: "View industrial chemicals",
          }}
        />
        <Stagger step={60}>
          <ul className="grid gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
            {industrial.map((e, i) => (
              <Reveal as="li" key={e.slug} index={i}>
                <TypeCard
                  icon={e.icon}
                  name={e.name}
                  description={e.description}
                  href={`/products?category=${encodeURIComponent(e.category)}`}
                />
              </Reveal>
            ))}
          </ul>
        </Stagger>
      </Section>

      {/* ── Scientific equipment & lab essentials ──────────────────── */}
      <Section tone="wash">
        <div className="grid items-center gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14">
          <Reveal direction="left" zoom className="lg:order-2">
            <SectionImage
              src={SECTION_IMAGES.scientificEquipment.src}
              alt={SECTION_IMAGES.scientificEquipment.alt}
              className="aspect-[4/3] w-full"
            />
          </Reveal>
          <Reveal direction="right" className="lg:order-1">
            <SectionHeading
              eyebrow="Scientific Equipment & Lab Essentials"
              title="Instruments, glassware and teaching laboratory kits"
              description="Equipment for educational and professional research, precision measuring instruments, and complete laboratory kits for schools and universities."
            />
            <ul className="-mt-4 grid gap-3 sm:grid-cols-2">
              {equipment.map((e) => (
                <li key={e.slug}>
                  <TypeCard
                    icon={e.icon}
                    name={e.name}
                    description={e.description}
                    href={`/products?category=${encodeURIComponent(e.category)}`}
                  />
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </Section>

      {/* ── Medical & healthcare supplies ──────────────────────────── */}
      <Section tone="white">
        <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-14">
          <Reveal direction="right">
            <SectionHeading
              eyebrow="Medical & Healthcare Supplies"
              title="Essential supplies for hospitals, clinics and laboratories"
              description="Diagnostic tools, sterilization equipment and safety gear for hospitals and clinics, plus disposable lab supplies for secure handling of biological samples."
            />
            <ul className="-mt-4 grid gap-3 sm:grid-cols-2">
              {medical.map((e) => (
                <li key={e.slug}>
                  <TypeCard
                    icon={e.icon}
                    name={e.name}
                    description={e.description}
                    href={`/products?category=${encodeURIComponent(e.category)}`}
                  />
                </li>
              ))}
            </ul>
          </Reveal>
          <Reveal direction="left" zoom>
            <SectionImage
              src={SECTION_IMAGES.medicalSupplies.src}
              alt={SECTION_IMAGES.medicalSupplies.alt}
              className="aspect-[4/3] w-full"
            />
          </Reveal>
        </div>
      </Section>

      {/* ── Industries we serve ────────────────────────────────────── */}
      <Section tone="navy" pattern="grid">
        <SectionHeading
          tone="dark"
          eyebrow="Industries We Serve"
          title="Built around how each sector actually works"
          description={INDUSTRIES_NOTE}
          action={{ href: "/industries", label: "Explore all industries" }}
        />
        <Stagger step={80}>
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {INDUSTRIES.map((ind, i) => {
              const img = INDUSTRY_IMAGES[ind.slug];
              return (
                <Reveal as="li" key={ind.slug} index={i}>
                  <Link
                    href={`/industries#${ind.slug}`}
                    className="group flex h-full flex-col overflow-hidden rounded-lg border border-white/15 bg-white/[0.06] transition-colors hover:border-secondary/60 hover:bg-white/[0.1]"
                  >
                    {img && (
                      <span className="relative block aspect-[16/10] overflow-hidden">
                        <Image
                          src={img.src}
                          alt={img.alt}
                          fill
                          loading="lazy"
                          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 45vw, 300px"
                          className="object-cover transition-transform duration-[700ms] ease-out group-hover:scale-[1.06]"
                        />
                        <span
                          className="absolute inset-0 bg-gradient-to-t from-primary/80 via-primary/20 to-transparent"
                          aria-hidden="true"
                        />
                      </span>
                    )}
                    <span className="flex flex-1 flex-col p-5">
                      <span className="grid h-10 w-10 place-items-center rounded-md bg-secondary/20 text-secondary transition-colors group-hover:bg-secondary group-hover:text-white">
                        <Icon name={ind.icon} className="h-[18px] w-[18px]" />
                      </span>
                      <span className="mt-3.5 font-display text-[15px] font-bold leading-snug text-white">
                        {ind.name}
                      </span>
                      <span className="mt-2 text-[13px] leading-relaxed text-white/70">
                        {ind.description}
                      </span>
                    </span>
                  </Link>
                </Reveal>
              );
            })}
          </ul>
        </Stagger>
      </Section>

      {/* ── Direct importing advantage ─────────────────────────────── */}
      <Section tone="white">
        <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-14">
          <Reveal direction="right">
            <SectionHeading
              eyebrow="Our Advantage"
              title={IMPORTING.heading}
              description={IMPORTING.body[0]}
            />
            <p className="-mt-4 text-[15px] leading-relaxed text-subtle">
              {IMPORTING.body[1]}
            </p>
            <ul className="mt-6 grid gap-3">
              {IMPORTING.points.map((p) => (
                <li key={p.title} className="card-surface flex gap-4 p-5">
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-md bg-gradient-primary text-white">
                    <Icon name={p.icon} className="h-5 w-5" />
                  </span>
                  <span>
                    <span className="block font-display text-[15px] font-bold text-primary">
                      {p.title}
                    </span>
                    <span className="mt-1.5 block text-[13.5px] leading-relaxed text-subtle">
                      {p.text}
                    </span>
                  </span>
                </li>
              ))}
            </ul>
            <Link
              href="/about"
              className="group mt-6 inline-flex items-center gap-2 text-sm font-semibold text-secondary underline-offset-4 transition-colors hover:text-primary hover:underline"
            >
              More about our company
              <ArrowRight
                className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </Link>
          </Reveal>
          <Reveal direction="left" zoom>
            <SectionImage
              src={SECTION_IMAGES.directImporting.src}
              alt={SECTION_IMAGES.directImporting.alt}
              className="aspect-[4/3] w-full lg:aspect-[3/4]"
            />
          </Reveal>
        </div>
      </Section>

      {/* ── Quality assurance & safety ─────────────────────────────── */}
      <Section tone="wash" pattern="dots">
        <div className="grid items-start gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-14">
          <Reveal direction="right">
            <SectionHeading
              eyebrow="Quality Assurance & Safety"
              title="Quality and safety are our top priorities"
              description={QUALITY_INTRO}
            />
            <SectionImage
              src={SECTION_IMAGES.qualitySafety.src}
              alt={SECTION_IMAGES.qualitySafety.alt}
              className="aspect-[4/3] w-full"
            />
            <p className="mt-5 text-[15px] leading-relaxed text-subtle">
              {QUALITY_CLOSING}
            </p>
            <Link
              href="/quality-safety"
              className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-secondary underline-offset-4 hover:underline"
            >
              Read our full approach →
            </Link>
          </Reveal>

          <Stagger step={60}>
            <ul className="grid gap-3 sm:grid-cols-2 sm:gap-4">
              {QUALITY_POINTS.map((q, i) => (
                <Reveal as="li" key={q.title} index={i}>
                  <div className="card-surface flex h-full flex-col p-6">
                    <span className="grid h-11 w-11 place-items-center rounded-md bg-accent text-secondary">
                      <Icon name={q.icon} className="h-5 w-5" />
                    </span>
                    <span className="mt-4 font-display text-[15px] font-bold leading-snug text-primary">
                      {q.title}
                    </span>
                    <span className="mt-2 text-[13.5px] leading-relaxed text-subtle">
                      {q.text}
                    </span>
                  </div>
                </Reveal>
              ))}
            </ul>
          </Stagger>
        </div>
      </Section>

      {/* ── Why choose us ──────────────────────────────────────────── */}
      <Section tone="white">
        <SectionHeading
          eyebrow="Why Choose Us"
          title="Why Sohail Chemical & Scientific Stores"
          description={WHY_CHOOSE_INTRO}
        />
        <Stagger step={65}>
          <ul className="grid gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
            {WHY_CHOOSE_US.map((w, i) => (
              <Reveal as="li" key={w.title} index={i}>
                <div className="card-surface card-hover flex h-full gap-4 p-6">
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-md bg-accent text-secondary">
                    <Icon name={w.icon} className="h-5 w-5" />
                  </span>
                  <span className="min-w-0">
                    <span className="block font-display text-[15px] font-bold leading-snug text-primary">
                      {w.title}
                    </span>
                    <span className="mt-1.5 block text-[13.5px] leading-relaxed text-subtle">
                      {w.text}
                    </span>
                  </span>
                </div>
              </Reveal>
            ))}
          </ul>
        </Stagger>
        <p className="mt-8 max-w-2xl text-[15px] leading-relaxed text-subtle">
          {WHY_CHOOSE_CLOSING}
        </p>
      </Section>

      {/* ── Our clients ────────────────────────────────────────────── */}
      <Section tone="default" className="py-16 lg:py-20">
        <SectionHeading
          align="center"
          eyebrow="Our Clients"
          title="Trusted across education, research, healthcare and industry"
        />
        <Reveal>
          <ClientLogoMarquee />
        </Reveal>
        <Reveal delay={120}>
          <div className="mt-10 text-center">
            <Link
              href="/clients"
              className="group inline-flex items-center gap-2 rounded-md border border-border bg-white px-6 py-3 text-sm font-semibold text-primary transition-colors hover:border-secondary hover:text-secondary"
            >
              View all clients
              <ArrowRight
                className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </Link>
          </div>
        </Reveal>
      </Section>

      {/* ── Ordering & delivery process ────────────────────────────── */}
      <Section tone="white">
        <SectionHeading
          eyebrow="Ordering & Delivery"
          title="A simple, efficient process from enquiry to delivery"
          description="Our ordering process is simple and efficient."
        />

        <Stagger step={90}>
          <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {ORDER_PROCESS.map((step, i) => (
              <Reveal as="li" key={step.title} index={i}>
                <div className="card-surface flex h-full flex-col p-6">
                  <div className="flex items-center gap-3">
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-md bg-primary text-[13px] font-bold text-white">
                      {i + 1}
                    </span>
                    <Icon name={step.icon} className="h-5 w-5 text-secondary" />
                  </div>
                  <h3 className="mt-4 font-display text-[15px] font-bold leading-snug text-primary">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-[13.5px] leading-relaxed text-subtle">
                    {step.text}
                  </p>
                </div>
              </Reveal>
            ))}
          </ol>
        </Stagger>

        <p className="mt-8 max-w-2xl text-[15px] leading-relaxed text-subtle">
          {ORDER_PROCESS_CLOSING}
        </p>

        <Reveal delay={80}>
          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 rounded-lg border border-border bg-accent px-5 py-4 text-[13.5px] text-primary">
            <span className="inline-flex items-center gap-2 font-semibold">
              <Check className="h-4 w-4 text-secondary" aria-hidden="true" />
              Bulk purchasing
            </span>
            <span className="inline-flex items-center gap-2 font-semibold">
              <Check className="h-4 w-4 text-secondary" aria-hidden="true" />
              Customized packaging options
            </span>
            <span className="inline-flex items-center gap-2 font-semibold">
              <Check className="h-4 w-4 text-secondary" aria-hidden="true" />
              Expert support on handling &amp; safety
            </span>
          </div>
        </Reveal>
      </Section>

      <QuoteCta />
    </>
  );
}
