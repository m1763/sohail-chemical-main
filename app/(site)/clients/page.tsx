import type { Metadata } from "next";

import { CLIENTS, CLIENTS_INTRO } from "@/data/clients";
import { INDUSTRIES } from "@/lib/company";
import { generateSEO } from "@/lib/seo";
import { Icon } from "@/components/site/Icon";
import { PageHero, Section, SectionHeading } from "@/components/site/Section";
import { ClientLogoGrid } from "@/components/site/ClientLogos";
import { BreadcrumbSchema } from "@/components/seo/structured-data";
import QuoteCta from "@/components/site/QuoteCta";

export const metadata: Metadata = generateSEO({
  title: "Our Clients",
  description:
    "Sohail Chemical & Scientific Stores supplies universities, schools, hospitals, pharmaceutical manufacturers and industrial units across Pakistan — including COMSATS University Islamabad, International Islamic University Islamabad, Beaconhouse School System, Bestway Cement and many more.",
  path: "/clients",
});

export default function ClientsPage() {
  return (
    <>
      <BreadcrumbSchema
        items={[
          { name: "Home", path: "/" },
          { name: "Our Clients", path: "/clients" },
        ]}
      />

      <PageHero
        eyebrow="Our Clients"
        title="Trusted by institutions across Pakistan"
        description={CLIENTS_INTRO}
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Our Clients" }]}
      />

      <Section tone="white">
        <SectionHeading
          eyebrow={`${CLIENTS.length} organisations`}
          title="Our clients"
          description="Universities, schools, hospitals, pharmaceutical manufacturers and industrial units rely on us for their chemical, scientific and medical supplies."
        />
        <ClientLogoGrid />
      </Section>

      <Section tone="wash" pattern="dots">
        <SectionHeading
          align="center"
          eyebrow="Industries We Serve"
          title="The sectors behind these names"
        />
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {INDUSTRIES.map((ind) => (
            <li key={ind.slug} className="card-surface flex h-full flex-col p-6">
              <span className="grid h-11 w-11 place-items-center rounded-md bg-accent text-secondary">
                <Icon name={ind.icon} className="h-5 w-5" />
              </span>
              <h3 className="mt-4 font-display text-[15px] font-bold leading-snug text-primary">
                {ind.name}
              </h3>
              <p className="mt-2 text-[13.5px] leading-relaxed text-subtle">
                {ind.description}
              </p>
            </li>
          ))}
        </ul>
      </Section>

      <QuoteCta
        title="Join the institutions we supply"
        description="Send us your requirement — product, grade, pack size and quantity — and our team will get back to you with a quotation."
      />
    </>
  );
}
