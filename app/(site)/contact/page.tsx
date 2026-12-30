import Link from "next/link";
import type { Metadata } from "next";
import {
  ClipboardList,
  Globe,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
} from "lucide-react";

import { COMPANY } from "@/lib/company";
import { getSiteSettings } from "@/lib/site-settings";
import { buildWhatsappLink } from "@/lib/site-settings-shared";
import { generateSEO } from "@/lib/seo";
import { PageHero, Section } from "@/components/site/Section";
import { BreadcrumbSchema } from "@/components/seo/structured-data";
import ContactForm from "./ContactForm";

export const metadata: Metadata = generateSEO({
  title: "Contact Us",
  description: `Contact Sohail Chemical & Scientific Stores — ${COMPANY.address.full}. Call 051-5552337, 0300-5178458, 051-5530315, or email ${COMPANY.email}.`,
  path: "/contact",
});

export default async function ContactPage() {
  const settings = await getSiteSettings();
  return (
    <>
      <BreadcrumbSchema
        items={[
          { name: "Home", path: "/" },
          { name: "Contact Us", path: "/contact" },
        ]}
      />

      <PageHero
        eyebrow="Contact Us"
        title="Talk to our team"
        description="Our expert team is available for any enquiries, returns or safety guidelines. Reach us by phone, WhatsApp or email — or visit our store in Rawalpindi."
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Contact Us" }]}
      />

      <Section tone="white">
        <div className="grid gap-8 lg:grid-cols-[380px_minmax(0,1fr)] lg:gap-12">
          {/* ── Contact details ── */}
          <div>
            <div className="card-surface p-6 sm:p-7">
              <h2 className="font-display text-xl font-bold text-primary">
                Contact details
              </h2>
              <div className="rule-accent mt-3" />

              {/* Address */}
              <div className="mt-6">
                <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-secondary">
                  Address
                </div>
                <a
                  href={settings.mapLinkUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-2 flex items-start gap-3 text-[14px] leading-relaxed text-subtle transition-colors hover:text-secondary"
                >
                  <MapPin
                    className="mt-0.5 h-[18px] w-[18px] shrink-0 text-secondary"
                    aria-hidden="true"
                  />
                  {settings.address}
                </a>
              </div>

              {/* Phones */}
              <div className="mt-6">
                <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-secondary">
                  Phone
                </div>
                <ul className="mt-2 space-y-2">
                  {settings.phones.map((p) => (
                    <li key={p.tel}>
                      <a
                        href={`tel:${p.tel}`}
                        className="flex items-center gap-3 text-[14px] font-medium text-subtle transition-colors hover:text-secondary"
                      >
                        <Phone
                          className="h-[18px] w-[18px] shrink-0 text-secondary"
                          aria-hidden="true"
                        />
                        {p.display}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Email + website */}
              <div className="mt-6">
                <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-secondary">
                  Email &amp; Web
                </div>
                <a
                  href={`mailto:${settings.email}`}
                  className="mt-2 flex items-center gap-3 break-anywhere text-[14px] text-subtle transition-colors hover:text-secondary"
                >
                  <Mail
                    className="h-[18px] w-[18px] shrink-0 text-secondary"
                    aria-hidden="true"
                  />
                  {settings.email}
                </a>
                <a
                  href={settings.websiteUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-2 flex items-center gap-3 break-anywhere text-[14px] text-subtle transition-colors hover:text-secondary"
                >
                  <Globe
                    className="h-[18px] w-[18px] shrink-0 text-secondary"
                    aria-hidden="true"
                  />
                  {settings.website}
                </a>
              </div>

              {/* Actions */}
              <div className="mt-7 space-y-2.5">
                <a
                  href={buildWhatsappLink(
                    settings.whatsapp,
                    `Hello ${settings.companyName}, I would like to make an enquiry.`,
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex w-full items-center justify-center gap-2 rounded-md bg-[#25D366] px-5 py-3 text-sm font-semibold text-white transition-opacity hover:opacity-90"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  WhatsApp {settings.whatsappDisplay}
                </a>
                <Link
                  href="/quote"
                  className="flex w-full items-center justify-center gap-2 rounded-md bg-primary px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-secondary"
                >
                  <ClipboardList className="h-4 w-4" aria-hidden="true" />
                  Request a Quote
                </Link>
              </div>
            </div>

            <div className="card-surface mt-4 p-6">
              <h2 className="font-display text-[15px] font-bold text-primary">
                Established {COMPANY.established}
              </h2>
              <p className="mt-2 text-[13.5px] leading-relaxed text-subtle">
                With over 30 years of industry experience, we supply chemicals,
                scientific equipment and medical supplies across Pakistan — with
                customized solutions and bulk supply options.
              </p>
            </div>
          </div>

          {/* ── Form ── */}
          <ContactForm />
        </div>
      </Section>

      {/* ── Map ── */}
      <section aria-labelledby="map-heading" className="bg-gradient-wash pb-16 lg:pb-20">
        <div className="container">
          <h2
            id="map-heading"
            className="font-display text-xl font-bold text-primary"
          >
            Find us
          </h2>
          <div className="rule-accent mt-3" />
          <p className="mt-3 text-[14px] text-subtle">{settings.address}</p>

          {/*
            Address-based embed — no invented coordinates.
            The fallback below sits underneath the iframe, so if the embed is
            blocked or fails to load the visitor still gets the address and a
            working link instead of an empty box.
          */}
          <div className="relative mt-6 h-[320px] overflow-hidden rounded-xl border border-border bg-gradient-wash shadow-card sm:h-[420px]">
            <div className="absolute inset-0 lab-grid" aria-hidden="true" />
            <div className="absolute inset-0 grid place-items-center p-6 text-center">
              <div>
                <span className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-accent text-secondary">
                  <MapPin className="h-6 w-6" aria-hidden="true" />
                </span>
                <p className="mt-4 font-display text-base font-bold text-primary">
                  {settings.companyName}
                </p>
                <p className="mx-auto mt-1.5 max-w-sm text-[14px] leading-relaxed text-subtle">
                  {settings.address}
                </p>
                <a
                  href={settings.mapLinkUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-5 inline-flex items-center gap-2 rounded-md bg-primary px-5 py-2.5 text-[13px] font-semibold text-white transition-colors hover:bg-secondary"
                >
                  <MapPin className="h-4 w-4" aria-hidden="true" />
                  View on Google Maps
                </a>
              </div>
            </div>

            <iframe
              title={`Map showing ${settings.companyName}, ${settings.address}`}
              src={settings.mapEmbedUrl}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="absolute inset-0 h-full w-full border-0"
            />
          </div>

          <a
            href={settings.mapLinkUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 inline-flex items-center gap-2 text-[13.5px] font-semibold text-secondary underline-offset-4 hover:underline"
          >
            <MapPin className="h-4 w-4" aria-hidden="true" />
            Open in Google Maps →
          </a>
        </div>
      </section>
    </>
  );
}
