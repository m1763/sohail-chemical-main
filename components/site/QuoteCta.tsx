import Link from "next/link";
import { ClipboardList, Mail, MessageCircle, Phone } from "lucide-react";
import { getSiteSettings } from "@/lib/site-settings";
import { buildWhatsappLink } from "@/lib/site-settings-shared";
import { MoleculeLattice } from "@/components/site/LabArtwork";

/**
 * Request-a-Quote call to action. Sits above the footer on every major page.
 */
export default async function QuoteCta({
  title = "Need a quotation for your laboratory or plant?",
  description = "Send us your requirement — product, grade, pack size and quantity — and our team will get back to you with a quotation. We offer customized solutions and bulk supply options.",
}: {
  title?: string;
  description?: string;
}) {
  const settings = await getSiteSettings();
  return (
    <section className="relative overflow-hidden bg-gradient-hero py-16 text-white lg:py-20">
      <div className="absolute inset-0 lab-grid-dark" aria-hidden="true" />
      <div className="navy-glow absolute inset-0" aria-hidden="true" />
      <MoleculeLattice
        className="pointer-events-none absolute -right-16 -top-12 hidden h-[130%] w-auto text-secondary lg:block"
        opacity={0.35}
      />

      <div className="container relative">
        <div className="max-w-2xl">
          <div className="eyebrow text-secondary">Request a Quote</div>
          <h2 className="mt-3 font-display text-[26px] font-bold leading-tight text-white sm:text-[32px] lg:text-[38px]">
            {title}
          </h2>
          <div className="rule-accent mt-4" />
          <p className="mt-4 text-[15px] leading-relaxed text-white/80">
            {description}
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/quote"
              className="inline-flex items-center gap-2 rounded-md bg-secondary px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-white hover:text-primary"
            >
              <ClipboardList className="h-4 w-4" aria-hidden="true" />
              Request a Quote
            </Link>
            <a
              href={buildWhatsappLink(
                settings.whatsapp,
                `Hello ${settings.companyName}, I would like to request a quote.`,
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-md border border-white/25 px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:border-white hover:bg-white/10"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              WhatsApp {settings.whatsappDisplay}
            </a>
          </div>

          <div className="mt-9 grid gap-x-8 gap-y-3 border-t border-white/15 pt-7 sm:grid-cols-2">
            <div>
              <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-secondary">
                Call us
              </div>
              <ul className="mt-2 space-y-1.5">
                {settings.phones.map((p) => (
                  <li key={p.tel}>
                    <a
                      href={`tel:${p.tel}`}
                      className="inline-flex items-center gap-2 text-sm text-white/85 transition-colors hover:text-secondary"
                    >
                      <Phone className="h-3.5 w-3.5 text-secondary" aria-hidden="true" />
                      {p.display}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-secondary">
                Email us
              </div>
              <a
                href={`mailto:${settings.email}`}
                className="mt-2 inline-flex items-center gap-2 break-anywhere text-sm text-white/85 transition-colors hover:text-secondary"
              >
                <Mail className="h-3.5 w-3.5 shrink-0 text-secondary" aria-hidden="true" />
                {settings.email}
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
