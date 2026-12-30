import Link from "next/link";
import type { Metadata } from "next";

import { COMPANY } from "@/lib/company";
import { generateSEO } from "@/lib/seo";
import { PageHero, Section, SectionHeading } from "@/components/site/Section";
import { BreadcrumbSchema } from "@/components/seo/structured-data";
import QuoteCta from "@/components/site/QuoteCta";

export const metadata: Metadata = generateSEO({
  title: "Frequently Asked Questions",
  description: `Answers about ordering, quotations, delivery, product documentation and bulk supply from ${COMPANY.name}.`,
  path: "/faq",
});

type Faq = { q: string; a: string };

const GROUPS: { title: string; items: Faq[] }[] = [
  {
    title: "Ordering & quotations",
    items: [
      {
        q: "Why are there no prices on the website?",
        a: "Pricing depends on grade, purity, pack size, quantity and current supply conditions, so we quote each requirement individually rather than publishing a fixed price. Add what you need to your Quote Basket and our team will come back to you with a quotation.",
      },
      {
        q: "How do I request a quote?",
        a: "Browse the catalogue and use 'Add to Quote' on any product. Set the quantity, pack size and grade you need, add a note if there is anything specific, then open your Quote Basket and submit everything in one request. You can also call us or send your requirement by email or WhatsApp.",
      },
      {
        q: "Can I request several products in one go?",
        a: "Yes. The Quote Basket is designed for exactly that — add as many products as you need, each with its own quantity and specification, and send them as a single combined quotation request.",
      },
      {
        q: "What if the product I need isn't listed?",
        a: "We supply a far wider range than the catalogue shows. Describe what you need in the message field of the quote request, or contact us directly, and we will source it for you.",
      },
      {
        q: "Can I place an order by phone or in person?",
        a: `Yes. Orders can be placed online, via phone, or in person. Call ${COMPANY.phones
          .slice(0, 2)
          .map((p) => p.display)
          .join(" or ")}, or visit our store at ${COMPANY.address.full}.`,
      },
      {
        q: "How is payment handled?",
        a: "Payment is arranged directly with our team once your quotation is confirmed. Multiple payment methods are available to ensure a smooth transaction process. No payment is taken through this website.",
      },
    ],
  },
  {
    title: "Products & documentation",
    items: [
      {
        q: "Do you provide Material Safety Data Sheets?",
        a: "Yes. Material Safety Data Sheets (MSDS) are provided with all chemical products. Our team also provides expert guidance on handling, storage and disposal of hazardous materials.",
      },
      {
        q: "Can I get a Certificate of Analysis or technical datasheet?",
        a: "Include the product name and grade in your quote request and we will supply the relevant documentation along with the quotation. Where documents are already loaded for a product, they appear on that product's page.",
      },
      {
        q: "How do you assure product quality?",
        a: "We carry out rigorous testing of all products before distribution and source from ISO-certified manufacturers to maintain industry compliance, in line with Good Manufacturing Practices (GMP) and ASTM standards.",
      },
      {
        q: "Do you supply high-purity and research-grade materials?",
        a: "Yes — HPLC solvents for analytical applications, research-grade chemicals for laboratories and industrial R&D, and 99.999% pure metals for advanced research applications.",
      },
    ],
  },
  {
    title: "Bulk supply & delivery",
    items: [
      {
        q: "Do you supply in bulk?",
        a: "Yes. We offer bulk purchasing and customized packaging options, and supply bulk chemicals for a wide range of industrial applications. Mention your expected volume in the quote request so we can quote accordingly.",
      },
      {
        q: "How long does delivery take?",
        a: "Lead time depends on the product, grade and pack size, and whether the item is in stock, available on request or made to order. The expected lead time for your requirement is confirmed in your quotation.",
      },
      {
        q: "Why are your prices competitive?",
        a: "We import all our products directly from leading manufacturers worldwide and handle custom clearance and duties through our sister company, Trade Wheel. This eliminates middlemen costs, so our customers get the best quality at the most competitive prices.",
      },
      {
        q: "Who do you supply?",
        a: "Educational institutions, research laboratories, healthcare and medical facilities, and industrial and manufacturing units. Each industry has unique requirements, which is why we offer customized solutions and bulk supply options.",
      },
    ],
  },
];

export default function FaqPage() {
  return (
    <>
      <BreadcrumbSchema
        items={[
          { name: "Home", path: "/" },
          { name: "FAQs", path: "/faq" },
        ]}
      />

      {/* FAQPage structured data — every answer below is drawn from the
          company profile or describes how this website works. */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: GROUPS.flatMap((g) =>
              g.items.map((item) => ({
                "@type": "Question",
                name: item.q,
                acceptedAnswer: { "@type": "Answer", text: item.a },
              })),
            ),
          }),
        }}
      />

      <PageHero
        eyebrow="Help & Support"
        title="Frequently Asked Questions"
        description="Answers about quotations, product documentation, bulk supply and delivery."
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "FAQs" }]}
      />

      <Section tone="white">
        <div className="grid gap-10 lg:grid-cols-[240px_minmax(0,1fr)] lg:gap-14">
          <nav aria-label="FAQ sections" className="lg:sticky lg:top-28 lg:self-start">
            <h2 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-secondary">
              Sections
            </h2>
            <ul className="mt-3 space-y-2">
              {GROUPS.map((g, i) => (
                <li key={g.title}>
                  <a
                    href={`#faq-${i}`}
                    className="block text-[13.5px] leading-snug text-subtle transition-colors hover:text-secondary"
                  >
                    {g.title}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="min-w-0 space-y-10">
            {GROUPS.map((group, gi) => (
              <section key={group.title} id={`faq-${gi}`} className="scroll-mt-28">
                <h2 className="font-display text-xl font-bold text-primary">
                  {group.title}
                </h2>
                <div className="rule-accent mt-3" />

                <div className="mt-5 space-y-3">
                  {group.items.map((item) => (
                    <details
                      key={item.q}
                      className="card-surface group overflow-hidden [&_summary::-webkit-details-marker]:hidden"
                    >
                      <summary className="flex cursor-pointer list-none items-start justify-between gap-4 p-5 text-[15px] font-semibold text-primary transition-colors hover:text-secondary">
                        {item.q}
                        <span
                          className="mt-1 shrink-0 text-secondary transition-transform group-open:rotate-45"
                          aria-hidden="true"
                        >
                          <svg
                            width="16"
                            height="16"
                            viewBox="0 0 16 16"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                          >
                            <path d="M8 3v10M3 8h10" />
                          </svg>
                        </span>
                      </summary>
                      <div className="faq-answer">
                        <p className="border-t border-border px-5 py-4 text-[14px] leading-relaxed text-subtle">
                          {item.a}
                        </p>
                      </div>
                    </details>
                  ))}
                </div>
              </section>
            ))}

            <div className="card-surface p-6">
              <h2 className="font-display text-[15px] font-bold text-primary">
                Still have a question?
              </h2>
              <p className="mt-2 text-[14px] leading-relaxed text-subtle">
                Our expert team is available for any enquiries, returns or safety
                guidelines.
              </p>
              <div className="mt-4 flex flex-wrap gap-3">
                <Link
                  href="/contact"
                  className="rounded-md bg-primary px-5 py-2.5 text-[13px] font-semibold text-white transition-colors hover:bg-secondary"
                >
                  Contact Us
                </Link>
                <Link
                  href="/quote"
                  className="rounded-md border border-border px-5 py-2.5 text-[13px] font-semibold text-primary transition-colors hover:border-secondary hover:text-secondary"
                >
                  Request a Quote
                </Link>
              </div>
            </div>
          </div>
        </div>
      </Section>

      <QuoteCta />
    </>
  );
}
