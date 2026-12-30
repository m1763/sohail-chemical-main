import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight, Target, Telescope } from "lucide-react";

import {
  ABOUT_INTRO,
  COMPANY,
  HIGHLIGHTS,
  IMPORTING,
  INDUSTRIES,
  INDUSTRIES_NOTE,
  MISSION,
  VISION,
  WHY_CHOOSE_CLOSING,
  WHY_CHOOSE_INTRO,
  WHY_CHOOSE_US,
} from "@/lib/company";
import { generateSEO } from "@/lib/seo";
import { SECTION_IMAGES } from "@/data/catalogue";
import { Icon } from "@/components/site/Icon";
import { PageHero, Section, SectionHeading } from "@/components/site/Section";
import { Glassware, MoleculeLattice } from "@/components/site/LabArtwork";
import { Reveal, Stagger } from "@/components/site/motion";
import { BreadcrumbSchema } from "@/components/seo/structured-data";
import QuoteCta from "@/components/site/QuoteCta";

export const metadata: Metadata = generateSEO({
  title: "About Us",
  description:
    "Established in 1993, Sohail Chemical & Scientific Stores has over 30 years of experience supplying chemicals, scientific equipment and medical supplies. We import directly from leading manufacturers worldwide and clear customs through our sister company, Trade Wheel.",
  path: "/about",
});

export default function AboutPage() {
  return (
    <>
      <BreadcrumbSchema
        items={[
          { name: "Home", path: "/" },
          { name: "About Us", path: "/about" },
        ]}
      />

      <PageHero
        eyebrow="About Us"
        title="Partners in progress since 1993"
        description={`${COMPANY.name} is a leading supplier of high-quality chemicals, scientific equipment and medical supplies, with over 30 years of industry experience.`}
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "About Us" }]}
      />

      {/* Introduction */}
      <Section tone="white">
        <div className="grid gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:gap-14">
          <div>
            <SectionHeading eyebrow="Introduction" title="Who we are" />
            <Reveal zoom className="-mt-4 mb-7 block">
              <div className="relative aspect-[16/9] overflow-hidden rounded-2xl bg-gradient-wash shadow-card">
                <Image
                  src={SECTION_IMAGES.aboutTeam.src}
                  alt={SECTION_IMAGES.aboutTeam.alt}
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 680px"
                  className="object-cover"
                />
              </div>
            </Reveal>
            <div className="space-y-5 text-[15px] leading-relaxed text-subtle">
              {ABOUT_INTRO.map((para, i) => (
                <Reveal as="p" key={para.slice(0, 40)} index={i}>
                  {para}
                </Reveal>
              ))}
            </div>
          </div>

          <aside className="relative overflow-hidden rounded-2xl bg-gradient-hero p-8 text-white">
            <div className="absolute inset-0 lab-grid-dark" aria-hidden="true" />
            <MoleculeLattice
              className="absolute -right-8 -top-6 h-48 w-auto text-secondary"
              opacity={0.45}
            />
            <div className="relative">
              <div className="text-[11px] font-semibold uppercase tracking-[0.16em] text-secondary">
                At a glance
              </div>
              <dl className="mt-6 space-y-5">
                {HIGHLIGHTS.map((h) => (
                  <div key={h.label} className="flex gap-3.5">
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-md bg-white/10 text-secondary">
                      <Icon name={h.icon} className="h-5 w-5" />
                    </span>
                    <div className="min-w-0">
                      <dt className="font-display text-base font-bold text-white">
                        {h.value} <span className="font-semibold">{h.label}</span>
                      </dt>
                      <dd className="mt-0.5 text-[13px] leading-relaxed text-white/70">
                        {h.detail}
                      </dd>
                    </div>
                  </div>
                ))}
              </dl>
              <Glassware className="mx-auto mt-8 h-28 w-auto text-white/70" />
            </div>
          </aside>
        </div>
      </Section>

      {/* Mission & Vision */}
      <Section tone="wash" pattern="dots">
        <SectionHeading
          align="center"
          eyebrow="Mission & Vision"
          title="What drives us forward"
        />
        <div className="grid gap-4 lg:grid-cols-2 lg:gap-6">
          <article className="card-surface p-8">
            <span className="grid h-12 w-12 place-items-center rounded-md bg-gradient-primary text-white">
              <Target className="h-6 w-6" aria-hidden="true" />
            </span>
            <h3 className="mt-5 font-display text-xl font-bold text-primary">
              Mission
            </h3>
            <div className="rule-accent mt-3" />
            <p className="mt-4 text-[15px] leading-relaxed text-subtle">{MISSION}</p>
          </article>

          <article className="card-surface p-8">
            <span className="grid h-12 w-12 place-items-center rounded-md bg-gradient-accent text-white">
              <Telescope className="h-6 w-6" aria-hidden="true" />
            </span>
            <h3 className="mt-5 font-display text-xl font-bold text-primary">
              Vision
            </h3>
            <div className="rule-accent mt-3" />
            <p className="mt-4 text-[15px] leading-relaxed text-subtle">{VISION}</p>
          </article>
        </div>
      </Section>

      {/* Direct importing / Trade Wheel */}
      <Section tone="navy" pattern="grid">
        <div className="grid gap-10 lg:grid-cols-2 lg:gap-16">
          <div>
            <SectionHeading
              tone="dark"
              eyebrow="Our Advantage"
              title={IMPORTING.heading}
              description={IMPORTING.body[0]}
            />
            <p className="-mt-4 text-[15px] leading-relaxed text-white/70">
              {IMPORTING.body[1]}
            </p>
            <div className="mt-7 rounded-lg border border-white/15 bg-white/[0.06] p-6">
              <div className="text-[11px] font-semibold uppercase tracking-[0.16em] text-secondary">
                Sister company
              </div>
              <div className="mt-2 font-display text-xl font-bold text-white">
                {COMPANY.sisterCompany}
              </div>
              <p className="mt-2 text-[13.5px] leading-relaxed text-white/70">
                Handles custom clearance and duties for all our imports.
              </p>
            </div>
          </div>

          <ul className="grid content-start gap-4">
            <li>
              <Reveal zoom>
                <div className="relative aspect-[16/10] overflow-hidden rounded-xl">
                  <Image
                    src={SECTION_IMAGES.directImporting.src}
                    alt={SECTION_IMAGES.directImporting.alt}
                    fill
                    loading="lazy"
                    sizes="(max-width: 1024px) 100vw, 560px"
                    className="object-cover"
                  />
                </div>
              </Reveal>
            </li>
            {IMPORTING.points.map((p) => (
              <li
                key={p.title}
                className="flex gap-4 rounded-lg border border-white/15 bg-white/[0.06] p-6"
              >
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-md bg-secondary/20 text-secondary">
                  <Icon name={p.icon} className="h-5 w-5" />
                </span>
                <span>
                  <span className="block font-display text-[15px] font-bold text-white">
                    {p.title}
                  </span>
                  <span className="mt-1.5 block text-[13.5px] leading-relaxed text-white/70">
                    {p.text}
                  </span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      </Section>

      {/* Industries served */}
      <Section tone="white">
        <SectionHeading
          eyebrow="Industries We Serve"
          title="Who we supply"
          description={INDUSTRIES_NOTE}
          action={{ href: "/industries", label: "See industry detail" }}
        />
        <ul className="grid gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-4">
          {INDUSTRIES.map((ind) => (
            <li key={ind.slug}>
              <Link
                href={`/industries#${ind.slug}`}
                className="card-surface card-hover group flex h-full flex-col p-6"
              >
                <span className="grid h-11 w-11 place-items-center rounded-md bg-accent text-secondary transition-colors group-hover:bg-secondary group-hover:text-white">
                  <Icon name={ind.icon} className="h-5 w-5" />
                </span>
                <span className="mt-4 font-display text-[15px] font-bold leading-snug text-primary">
                  {ind.name}
                </span>
                <span className="mt-2 text-[13.5px] leading-relaxed text-subtle">
                  {ind.description}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </Section>

      {/* Why choose us */}
      <Section tone="wash">
        <SectionHeading
          eyebrow="Why Choose Us"
          title="A supplier chosen for consistency"
          description={WHY_CHOOSE_INTRO}
        />
        <ul className="grid gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
          {WHY_CHOOSE_US.map((w, i) => (
            <li key={w.title} className="card-surface reveal reveal-up flex h-full gap-4 p-6" style={{ "--reveal-i": String(i) } as never}>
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
            </li>
          ))}
        </ul>
        <p className="mt-8 max-w-2xl text-[15px] leading-relaxed text-subtle">
          {WHY_CHOOSE_CLOSING}
        </p>

        <div className="mt-9 flex flex-wrap gap-3">
          <Link
            href="/products"
            className="inline-flex items-center gap-2 rounded-md bg-primary px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-secondary"
          >
            Browse Products
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
          <Link
            href="/contact"
            className="inline-flex items-center gap-2 rounded-md border border-border bg-white px-6 py-3.5 text-sm font-semibold text-primary transition-colors hover:border-secondary hover:text-secondary"
          >
            Contact Us
          </Link>
        </div>
      </Section>

      <QuoteCta />
    </>
  );
}
