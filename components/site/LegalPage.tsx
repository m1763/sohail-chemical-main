import Link from "next/link";
import { getSiteSettings } from "@/lib/site-settings";
import { PageHero } from "@/components/site/Section";

export type LegalSection = {
  heading: string;
  paragraphs?: string[];
  bullets?: string[];
};

/**
 * Shared layout for the policy pages.
 *
 * Policy copy describes how this website actually operates — a catalogue and
 * quotation portal with no online payment. It deliberately contains no
 * invented timeframes, fees or guarantees.
 */
export default async function LegalPage({
  eyebrow,
  title,
  intro,
  sections,
  lastUpdated,
}: {
  eyebrow: string;
  title: string;
  intro: string;
  sections: LegalSection[];
  lastUpdated: string;
}) {
  const settings = await getSiteSettings();
  return (
    <>
      <PageHero
        eyebrow={eyebrow}
        title={title}
        breadcrumbs={[{ label: "Home", href: "/" }, { label: title }]}
      />

      <div className="bg-white py-12 lg:py-16">
        <div className="container">
          <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_260px] lg:gap-14">
            <article className="min-w-0 max-w-3xl">
              <p className="text-[15px] leading-relaxed text-subtle">{intro}</p>

              <div className="mt-10 space-y-9">
                {sections.map((section, i) => (
                  <section key={section.heading} id={`s-${i + 1}`} className="scroll-mt-28">
                    <h2 className="font-display text-lg font-bold text-primary sm:text-xl">
                      {i + 1}. {section.heading}
                    </h2>
                    <div className="rule-accent mt-3" />

                    {section.paragraphs?.map((p) => (
                      <p
                        key={p.slice(0, 40)}
                        className="mt-4 text-[15px] leading-relaxed text-subtle"
                      >
                        {p}
                      </p>
                    ))}

                    {section.bullets && (
                      <ul className="mt-4 space-y-2.5">
                        {section.bullets.map((b) => (
                          <li
                            key={b.slice(0, 40)}
                            className="flex gap-3 text-[15px] leading-relaxed text-subtle"
                          >
                            <span
                              className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-secondary"
                              aria-hidden="true"
                            />
                            {b}
                          </li>
                        ))}
                      </ul>
                    )}
                  </section>
                ))}
              </div>

              <p className="mt-12 border-t border-border pt-6 text-[13px] text-faint">
                Last updated: {lastUpdated} · {settings.companyName}
              </p>
            </article>

            {/* Contents + contact */}
            <aside className="lg:sticky lg:top-28 lg:self-start">
              <nav aria-label="On this page" className="card-surface p-5">
                <h2 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-secondary">
                  On this page
                </h2>
                <ol className="mt-3 space-y-2">
                  {sections.map((section, i) => (
                    <li key={section.heading}>
                      <a
                        href={`#s-${i + 1}`}
                        className="block text-[13px] leading-snug text-subtle transition-colors hover:text-secondary"
                      >
                        {i + 1}. {section.heading}
                      </a>
                    </li>
                  ))}
                </ol>
              </nav>

              <div className="card-surface mt-4 p-5">
                <h2 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-secondary">
                  Questions?
                </h2>
                <p className="mt-2.5 text-[13px] leading-relaxed text-subtle">
                  Our team is available for any enquiries, returns or safety
                  guidelines.
                </p>
                <a
                  href={`mailto:${settings.email}`}
                  className="mt-3 block break-anywhere text-[13px] font-semibold text-secondary underline-offset-4 hover:underline"
                >
                  {settings.email}
                </a>
                {settings.phones[0] && (
                  <a
                    href={`tel:${settings.phones[0].tel}`}
                    className="mt-1 block text-[13px] font-semibold text-secondary underline-offset-4 hover:underline"
                  >
                    {settings.phones[0].display}
                  </a>
                )}
                <Link
                  href="/contact"
                  className="mt-4 block rounded-md bg-primary px-4 py-2.5 text-center text-[13px] font-semibold text-white transition-colors hover:bg-secondary"
                >
                  Contact Us
                </Link>
              </div>
            </aside>
          </div>
        </div>
      </div>
    </>
  );
}
