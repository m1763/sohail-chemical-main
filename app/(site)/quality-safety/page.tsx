import Image from "next/image";
import type { Metadata } from "next";
import { FileText, FolderOpen, ShieldCheck } from "lucide-react";

import {
  COMPANY,
  QUALITY_CLOSING,
  QUALITY_INTRO,
  QUALITY_POINTS,
} from "@/lib/company";
import { generateSEO } from "@/lib/seo";
import { SECTION_IMAGES } from "@/data/catalogue";
import { Icon } from "@/components/site/Icon";
import { PageHero, Section, SectionHeading } from "@/components/site/Section";
import { Chromatogram } from "@/components/site/LabArtwork";
import { Reveal } from "@/components/site/motion";
import { BreadcrumbSchema } from "@/components/seo/structured-data";
import QuoteCta from "@/components/site/QuoteCta";

export const metadata: Metadata = generateSEO({
  title: "Quality & Safety",
  description:
    "Quality and safety are top priorities at Sohail Chemical & Scientific Stores: rigorous product testing, sourcing from ISO-certified manufacturers, GMP and ASTM standards compliance, MSDS with all chemical products, and expert guidance on handling, storage and disposal.",
  path: "/quality-safety",
});

/**
 * Placeholders for document libraries the client will populate later.
 * These describe what the section is for — no certificate, seal, compliance
 * number or document is fabricated here.
 */
const DOCUMENT_AREAS = [
  {
    icon: ShieldCheck,
    title: "Certifications",
    text: "Certification documents will be published here once supplied. In the meantime our team can share them on request.",
  },
  {
    icon: FileText,
    title: "MSDS / SDS Documents",
    text: "Material Safety Data Sheets are provided with all chemical products, and can be attached to individual products in the catalogue.",
  },
  {
    icon: FolderOpen,
    title: "Technical Datasheets & Quality Documents",
    text: "Product datasheets and quality documentation can be linked to each catalogue entry, or requested directly from our team.",
  },
];

export default function QualitySafetyPage() {
  return (
    <>
      <BreadcrumbSchema
        items={[
          { name: "Home", path: "/" },
          { name: "Quality & Safety", path: "/quality-safety" },
        ]}
      />

      <PageHero
        eyebrow="Quality Assurance & Safety"
        title="Quality and safety are our top priorities"
        description={`At ${COMPANY.name}, every product is checked before it reaches your laboratory, plant or facility.`}
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Quality & Safety" }]}
      />

      <Section tone="white">
        <SectionHeading eyebrow="Our Commitment" title="We ensure:" description={QUALITY_INTRO} />

        <Reveal zoom className="mb-10 block">
          <div className="relative aspect-[21/9] overflow-hidden rounded-2xl bg-gradient-wash shadow-card">
            <Image
              src={SECTION_IMAGES.qualitySafety.src}
              alt={SECTION_IMAGES.qualitySafety.alt}
              fill
              priority
              sizes="100vw"
              className="object-cover object-center"
            />
          </div>
        </Reveal>

        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {QUALITY_POINTS.map((q, i) => (
            <li
              key={q.title}
              className="card-surface card-hover reveal reveal-up flex h-full flex-col p-6"
              style={{ "--reveal-i": String(i) } as never}
            >
              <span className="grid h-12 w-12 place-items-center rounded-md bg-gradient-primary text-white">
                <Icon name={q.icon} className="h-6 w-6" />
              </span>
              <h3 className="mt-5 font-display text-[16px] font-bold leading-snug text-primary">
                {q.title}
              </h3>
              <p className="mt-2.5 text-[14px] leading-relaxed text-subtle">{q.text}</p>
            </li>
          ))}
        </ul>

        <div className="mt-10 overflow-hidden rounded-xl bg-gradient-hero p-8 text-white sm:p-10">
          <div className="relative">
            <p className="max-w-2xl font-display text-lg font-bold leading-snug text-white sm:text-xl">
              {QUALITY_CLOSING}
            </p>
            <Chromatogram className="mt-6 h-16 w-full text-secondary" />
          </div>
        </div>
      </Section>

      {/* Document library — structure ready, content supplied by the client */}
      <Section tone="wash" pattern="dots">
        <SectionHeading
          eyebrow="Documentation"
          title="Product documentation"
          description="Safety and quality documentation can be attached to any product in the catalogue — technical datasheets, MSDS/SDS files and Certificate of Analysis availability all appear on the product page when supplied."
        />

        <ul className="grid gap-4 lg:grid-cols-3">
          {DOCUMENT_AREAS.map((d) => (
            <li key={d.title} className="card-surface flex h-full flex-col p-6">
              <span className="grid h-11 w-11 place-items-center rounded-md bg-accent text-secondary">
                <d.icon className="h-5 w-5" aria-hidden="true" />
              </span>
              <h3 className="mt-4 font-display text-[15px] font-bold leading-snug text-primary">
                {d.title}
              </h3>
              <p className="mt-2 text-[13.5px] leading-relaxed text-subtle">{d.text}</p>
            </li>
          ))}
        </ul>

        <div className="mt-8 rounded-lg border border-border bg-white p-6">
          <h3 className="font-display text-[15px] font-bold text-primary">
            Need documentation for a specific product?
          </h3>
          <p className="mt-2 max-w-3xl text-[14px] leading-relaxed text-subtle">
            Include the product name and grade in your quote request and we will
            supply the relevant Material Safety Data Sheet, technical datasheet or
            Certificate of Analysis along with your quotation. Our team also provides
            expert guidance on handling, storage and disposal of hazardous materials,
            and supplies protective gear and spill management solutions.
          </p>
        </div>
      </Section>

      <QuoteCta
        title="Request documentation with your quotation"
        description="Tell us the products and grades you need. We'll confirm availability and include the relevant safety and quality documentation."
      />
    </>
  );
}
