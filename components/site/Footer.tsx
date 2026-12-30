import Link from "next/link";
import { ClipboardList, Mail, MapPin, Phone, Globe } from "lucide-react";
import { COMPANY } from "@/lib/company";
import { getSiteSettings } from "@/lib/site-settings";
import { EQUIPMENT_CATEGORIES } from "@/data/catalogue";
import Logo from "@/components/site/Logo";
import SocialLinks from "@/components/site/SocialLinks";

const QUICK_LINKS = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About Us" },
  { href: "/products", label: "Products" },
  { href: "/industries", label: "Industries" },
  { href: "/quality-safety", label: "Quality & Safety" },
  { href: "/clients", label: "Our Clients" },
  { href: "/contact", label: "Contact Us" },
];

const POLICY_LINKS = [
  { href: "/faq", label: "FAQs" },
  { href: "/shipping-policy", label: "Delivery Policy" },
  { href: "/return-policy", label: "Returns Policy" },
  { href: "/terms-conditions", label: "Terms & Conditions" },
  { href: "/privacy-policy", label: "Privacy Policy" },
];

export default async function Footer() {
  const year = new Date().getFullYear();
  const settings = await getSiteSettings();

  return (
    <footer className="relative overflow-hidden bg-primary text-white">
      <div className="absolute inset-0 lab-grid-dark" aria-hidden="true" />
      <div
        className="absolute inset-x-0 top-0 h-px bg-gradient-accent"
        aria-hidden="true"
      />

      <div className="container relative py-14 lg:py-16">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-12 lg:gap-8">
          {/* Brand */}
          <div className="lg:col-span-4">
            <Logo variant="dark" size="lg" />
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-white/75">
              Established in {COMPANY.established}, {settings.companyName} is a leading
              supplier of high-quality chemicals, scientific equipment and medical
              supplies to educational institutions, research laboratories,
              healthcare providers and industrial sectors.
            </p>
            <Link
              href="/quote"
              className="mt-6 inline-flex items-center gap-2 rounded-md bg-secondary px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-white hover:text-primary"
            >
              <ClipboardList className="h-4 w-4" aria-hidden="true" />
              Request a Quote
            </Link>

            {/* Renders nothing until social links are added in the admin panel. */}
            <SocialLinks variant="dark" className="mt-6" />
          </div>

          {/* Categories */}
          <div className="lg:col-span-3">
            <h2 className="text-[11px] font-semibold uppercase tracking-[0.16em] text-secondary">
              Product Categories
            </h2>
            <ul className="mt-4 space-y-2 text-sm">
              {EQUIPMENT_CATEGORIES.slice(0, 9).map((c) => (
                <li key={c.slug}>
                  <Link
                    href={`/products/category/${c.slug}`}
                    className="text-white/75 transition-colors hover:text-secondary"
                  >
                    {c.short}
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  href="/categories"
                  className="font-semibold text-secondary transition-colors hover:text-white"
                >
                  View all categories →
                </Link>
              </li>
            </ul>
          </div>

          {/* Navigation */}
          <div className="lg:col-span-2">
            <h2 className="text-[11px] font-semibold uppercase tracking-[0.16em] text-secondary">
              Company
            </h2>
            <ul className="mt-4 space-y-2 text-sm">
              {QUICK_LINKS.map((l) => (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    className="text-white/75 transition-colors hover:text-secondary"
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>

            <h2 className="mt-7 text-[11px] font-semibold uppercase tracking-[0.16em] text-secondary">
              Information
            </h2>
            <ul className="mt-4 space-y-2 text-sm">
              {POLICY_LINKS.map((l) => (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    className="text-white/75 transition-colors hover:text-secondary"
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div className="lg:col-span-3">
            <h2 className="text-[11px] font-semibold uppercase tracking-[0.16em] text-secondary">
              Contact Us
            </h2>

            <a
              href={settings.mapLinkUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 flex items-start gap-3 text-sm text-white/75 transition-colors hover:text-secondary"
            >
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-secondary" aria-hidden="true" />
              <span>{settings.address}</span>
            </a>

            <ul className="mt-4 space-y-2">
              {settings.phones.map((p) => (
                <li key={p.tel}>
                  <a
                    href={`tel:${p.tel}`}
                    className="flex items-center gap-3 text-sm text-white/75 transition-colors hover:text-secondary"
                  >
                    <Phone className="h-4 w-4 shrink-0 text-secondary" aria-hidden="true" />
                    {p.display}
                  </a>
                </li>
              ))}
            </ul>

            <a
              href={`mailto:${settings.email}`}
              className="mt-4 flex items-center gap-3 break-anywhere text-sm text-white/75 transition-colors hover:text-secondary"
            >
              <Mail className="h-4 w-4 shrink-0 text-secondary" aria-hidden="true" />
              {settings.email}
            </a>

            <a
              href={settings.websiteUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 flex items-center gap-3 break-anywhere text-sm text-white/75 transition-colors hover:text-secondary"
            >
              <Globe className="h-4 w-4 shrink-0 text-secondary" aria-hidden="true" />
              {settings.website}
            </a>
          </div>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="relative border-t border-white/10">
        <div className="container flex flex-col items-center justify-between gap-2 py-5 text-center text-xs text-white/60 sm:flex-row sm:text-left">
          <span>
            © {year} {settings.companyName}. All rights reserved.
          </span>
          <span>{settings.companyTagline}</span>
        </div>
      </div>
    </footer>
  );
}
