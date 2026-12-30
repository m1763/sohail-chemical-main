"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, useCallback } from "react";
import {
  ChevronDown,
  ClipboardList,
  Mail,
  Menu,
  Phone,
  Search,
  User,
  X,
} from "lucide-react";
import { useAppStore } from "@/store/AppStore";
import { useSiteSettings } from "@/components/providers/site-settings-provider";
import { COMPANY } from "@/lib/company";
import { CATEGORIES, categoryByName } from "@/data/catalogue";
import Logo from "@/components/site/Logo";
import { Icon } from "@/components/site/Icon";
import QuoteCartButton from "@/components/site/QuoteCartButton";
import SearchOverlay from "@/components/site/SearchOverlay";

const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "About Us", href: "/about" },
  { label: "Products", href: "/products", mega: true },
  { label: "Industries", href: "/industries" },
  { label: "Quality & Safety", href: "/quality-safety" },
  { label: "Our Clients", href: "/clients" },
  { label: "Contact Us", href: "/contact" },
];

/**
 * Mega-menu columns. Equipment categories carry the imported catalogue;
 * chemical categories are the quote-only ranges from the company profile.
 */
const MEGA_GROUPS = [
  { title: "Equipment & Instruments", keys: ["equipment"] as const, take: [0, 7] },
  { title: "Labware & Supplies", keys: ["equipment"] as const, take: [7, 14] },
  { title: "Chemical Ranges", keys: ["chemical"] as const, take: [0, 8] },
];

export default function Navbar() {
  const pathname = usePathname();
  const { categories } = useAppStore();
  const settings = useSiteSettings();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileProductsOpen, setMobileProductsOpen] = useState(false);
  const [megaOpen, setMegaOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const megaTimer = useRef<ReturnType<typeof setTimeout>>();

  const closeSearch = useCallback(() => setSearchOpen(false), []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close everything on navigation
  useEffect(() => {
    setMobileOpen(false);
    setMegaOpen(false);
    setSearchOpen(false);
  }, [pathname]);

  // Lock body scroll while the mobile menu is open
  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setMegaOpen(false);
      setMobileOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  // Prefer live categories from the database; fall back to the profile list.
  const liveCategories = categories.length ? categories : CATEGORIES;
  const groupOf = (name: string) => categoryByName(name)?.group ?? "chemical";
  const iconOf = (name: string) => categoryByName(name)?.icon ?? "FlaskConical";
  /** Category landing page when we know the slug, else a filtered search. */
  const hrefOf = (name: string) => {
    const slug = categoryByName(name)?.slug;
    return slug
      ? `/products/category/${slug}`
      : `/products?category=${encodeURIComponent(name)}`;
  };

  return (
    <>
      {/* ── Announcement / contact bar ── */}
      <div className="hidden bg-primary text-white md:block">
        <div className="container flex h-10 items-center justify-between gap-6 text-[12.5px]">
          <div className="flex items-center gap-6">
            {settings.phones[0] && (
              <a
                href={`tel:${settings.phones[0].tel}`}
                className="inline-flex items-center gap-2 text-white/85 transition-colors hover:text-white"
              >
                <Phone className="h-3.5 w-3.5 text-secondary" aria-hidden="true" />
                {settings.phones[0].display}
              </a>
            )}
            {settings.phones[1] && (
              <a
                href={`tel:${settings.phones[1].tel}`}
                className="hidden items-center gap-2 text-white/85 transition-colors hover:text-white lg:inline-flex"
              >
                <Phone className="h-3.5 w-3.5 text-secondary" aria-hidden="true" />
                {settings.phones[1].display}
              </a>
            )}
            <a
              href={`mailto:${settings.email}`}
              className="inline-flex items-center gap-2 text-white/85 transition-colors hover:text-white"
            >
              <Mail className="h-3.5 w-3.5 text-secondary" aria-hidden="true" />
              {settings.email}
            </a>
          </div>
          <div className="flex items-center gap-5">
            <span className="hidden text-white/70 lg:inline">
              Supplying science and industry since {COMPANY.established}
            </span>
            <Link
              href="/quote"
              className="font-semibold text-secondary transition-colors hover:text-white"
            >
              Request a Quote →
            </Link>
          </div>
        </div>
      </div>

      {/* ── Search overlay ── */}
      <SearchOverlay open={searchOpen} onClose={closeSearch} />

      {/* ── Main header ── */}
      <header
        className={`sticky top-0 z-50 bg-white transition-shadow duration-200 ${
          scrolled ? "shadow-card" : "border-b border-border"
        }`}
      >
        <div className="container">
          <div className="flex h-[68px] items-center justify-between gap-4 lg:h-[76px]">
            <Logo size="md" />

            {/* Desktop nav */}
            <nav aria-label="Main" className="hidden items-center gap-0.5 xl:flex">
              {NAV_LINKS.map((link) =>
                link.mega ? (
                  <div
                    key={link.href}
                    className="relative"
                    onMouseEnter={() => {
                      clearTimeout(megaTimer.current);
                      setMegaOpen(true);
                    }}
                    onMouseLeave={() => {
                      megaTimer.current = setTimeout(() => setMegaOpen(false), 120);
                    }}
                  >
                    <Link
                      href={link.href}
                      aria-expanded={megaOpen}
                      className={`flex items-center gap-1 rounded-md px-3 py-2 text-[13.5px] font-medium transition-colors ${
                        isActive(link.href)
                          ? "text-secondary"
                          : "text-subtle hover:text-primary"
                      }`}
                    >
                      {link.label}
                      <ChevronDown
                        className={`h-3.5 w-3.5 transition-transform ${megaOpen ? "rotate-180" : ""}`}
                        aria-hidden="true"
                      />
                    </Link>
                  </div>
                ) : (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={`rounded-md px-3 py-2 text-[13.5px] font-medium transition-colors ${
                      isActive(link.href)
                        ? "text-secondary"
                        : "text-subtle hover:text-primary"
                    }`}
                  >
                    {link.label}
                  </Link>
                ),
              )}
            </nav>

            {/* Actions */}
            <div className="flex items-center gap-1.5 sm:gap-2">
              <button
                type="button"
                onClick={() => setSearchOpen(true)}
                aria-label="Search products"
                className="rounded-md p-2 text-subtle transition-colors hover:bg-accent hover:text-primary"
              >
                <Search className="h-[19px] w-[19px]" />
              </button>

              <QuoteCartButton />

              <Link
                href="/profile"
                aria-label="Your account"
                className="hidden rounded-md p-2 text-subtle transition-colors hover:bg-accent hover:text-primary sm:block"
              >
                <User className="h-[19px] w-[19px]" />
              </Link>

              <Link
                href="/quote"
                className="hidden items-center gap-2 rounded-md bg-primary px-4 py-2.5 text-[13px] font-semibold text-white transition-colors hover:bg-secondary lg:inline-flex"
              >
                <ClipboardList className="h-4 w-4" aria-hidden="true" />
                Request a Quote
              </Link>

              <button
                type="button"
                onClick={() => setMobileOpen((v) => !v)}
                aria-label={mobileOpen ? "Close menu" : "Open menu"}
                aria-expanded={mobileOpen}
                className="rounded-md p-2 text-primary transition-colors hover:bg-accent xl:hidden"
              >
                {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </button>
            </div>
          </div>
        </div>

        {/* ── Mega menu ── */}
        {megaOpen && (
          <div
            className="absolute inset-x-0 top-full hidden border-t border-border bg-white shadow-elevated xl:block"
            onMouseEnter={() => clearTimeout(megaTimer.current)}
            onMouseLeave={() => setMegaOpen(false)}
          >
            <div className="container grid grid-cols-[repeat(3,minmax(0,1fr))_260px] gap-8 py-8">
              {MEGA_GROUPS.map((group) => (
                <div key={group.title}>
                  <div className="mb-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-secondary">
                    {group.title}
                  </div>
                  <ul className="space-y-0.5">
                    {liveCategories
                      .filter((c) => group.keys.includes(groupOf(c.name) as never))
                      .slice(group.take[0], group.take[1])
                      .map((c) => (
                        <li key={c.name}>
                          <Link
                            href={hrefOf(c.name)}
                            className="group flex items-start gap-2.5 rounded-md px-2 py-2 transition-colors hover:bg-accent"
                          >
                            <Icon
                              name={iconOf(c.name)}
                              className="mt-0.5 h-4 w-4 shrink-0 text-secondary"
                            />
                            <span className="text-[13.5px] leading-snug text-subtle transition-colors group-hover:text-primary">
                              {c.name}
                            </span>
                          </Link>
                        </li>
                      ))}
                  </ul>
                </div>
              ))}

              <div className="rounded-xl bg-gradient-hero p-6 text-white">
                <div className="text-[11px] font-semibold uppercase tracking-[0.16em] text-secondary">
                  Bulk &amp; Custom
                </div>
                <p className="mt-2.5 text-sm leading-relaxed text-white/85">
                  We offer customized solutions and bulk supply options across every
                  category.
                </p>
                <Link
                  href="/quote"
                  className="mt-5 inline-flex items-center gap-2 rounded-md bg-secondary px-4 py-2.5 text-[13px] font-semibold text-white transition-colors hover:bg-white hover:text-primary"
                >
                  <ClipboardList className="h-4 w-4" aria-hidden="true" />
                  Request a Quote
                </Link>
                <Link
                  href="/products"
                  className="mt-3 block text-[13px] font-medium text-white/80 underline-offset-4 hover:text-white hover:underline"
                >
                  Browse all products →
                </Link>
              </div>
            </div>
          </div>
        )}
      </header>

      {/* ── Mobile menu ── */}
      {mobileOpen && (
        <div className="fixed inset-0 top-[68px] z-40 overflow-y-auto bg-white xl:hidden">
          <div className="container py-5">
            <button
              type="button"
              onClick={() => { setMobileOpen(false); setSearchOpen(true); }}
              className="mb-5 flex w-full items-center gap-2 rounded-md border border-border px-3 py-2.5 text-sm text-faint"
            >
              <Search className="h-4 w-4 shrink-0 text-secondary" aria-hidden="true" />
              Search products…
            </button>

            <nav aria-label="Mobile" className="space-y-1">
              {NAV_LINKS.map((link) =>
                link.mega ? (
                  <div key={link.href} className="border-b border-border">
                    <div className="flex items-center">
                      <Link
                        href={link.href}
                        className={`flex-1 py-3.5 text-[15px] font-medium ${
                          isActive(link.href) ? "text-secondary" : "text-primary"
                        }`}
                      >
                        {link.label}
                      </Link>
                      <button
                        type="button"
                        onClick={() => setMobileProductsOpen((v) => !v)}
                        aria-label={
                          mobileProductsOpen
                            ? "Hide product categories"
                            : "Show product categories"
                        }
                        aria-expanded={mobileProductsOpen}
                        className="p-2 text-subtle"
                      >
                        <ChevronDown
                          className={`h-4 w-4 transition-transform ${
                            mobileProductsOpen ? "rotate-180" : ""
                          }`}
                        />
                      </button>
                    </div>
                    {mobileProductsOpen && (
                      <ul className="space-y-0.5 pb-3 pl-3">
                        {liveCategories.map((c) => (
                          <li key={c.name}>
                            <Link
                              href={hrefOf(c.name)}
                              className="flex items-center gap-2.5 rounded-md px-2 py-2.5 text-[13.5px] text-subtle"
                            >
                              <Icon
                                name={iconOf(c.name)}
                                className="h-4 w-4 shrink-0 text-secondary"
                              />
                              {c.name}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                ) : (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={`block border-b border-border py-3.5 text-[15px] font-medium ${
                      isActive(link.href) ? "text-secondary" : "text-primary"
                    }`}
                  >
                    {link.label}
                  </Link>
                ),
              )}
            </nav>

            <div className="mt-6 space-y-2.5">
              <Link
                href="/quote"
                className="flex items-center justify-center gap-2 rounded-md bg-primary px-4 py-3.5 text-sm font-semibold text-white"
              >
                <ClipboardList className="h-4 w-4" aria-hidden="true" />
                Request a Quote
              </Link>
              <Link
                href="/profile"
                className="flex items-center justify-center gap-2 rounded-md border border-border px-4 py-3.5 text-sm font-semibold text-primary"
              >
                <User className="h-4 w-4" aria-hidden="true" />
                My Account
              </Link>
            </div>

            <div className="mt-7 space-y-2.5 border-t border-border pt-6 text-sm">
              {settings.phones.map((p) => (
                <a
                  key={p.tel}
                  href={`tel:${p.tel}`}
                  className="flex items-center gap-3 text-subtle"
                >
                  <Phone className="h-4 w-4 shrink-0 text-secondary" aria-hidden="true" />
                  {p.display}
                </a>
              ))}
              <a
                href={`mailto:${settings.email}`}
                className="flex items-center gap-3 break-anywhere text-subtle"
              >
                <Mail className="h-4 w-4 shrink-0 text-secondary" aria-hidden="true" />
                {settings.email}
              </a>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
