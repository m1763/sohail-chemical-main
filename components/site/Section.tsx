import Link from "next/link";
import type { ReactNode } from "react";

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "left",
  tone = "light",
  action,
}: {
  eyebrow?: string;
  title: ReactNode;
  description?: ReactNode;
  align?: "left" | "center";
  tone?: "light" | "dark";
  action?: { href: string; label: string };
}) {
  const centered = align === "center";
  return (
    <div
      className={`mb-10 flex flex-col gap-5 lg:mb-12 ${
        centered
          ? "items-center text-center"
          : action
            ? "sm:flex-row sm:items-end sm:justify-between"
            : ""
      }`}
    >
      <div className={centered ? "max-w-2xl" : "max-w-2xl"}>
        {eyebrow && (
          <div
            className={`eyebrow ${tone === "dark" ? "text-secondary" : ""} ${
              centered ? "justify-center" : ""
            }`}
          >
            {eyebrow}
          </div>
        )}
        <h2
          className={`mt-3 font-display text-[26px] font-bold leading-tight sm:text-[32px] lg:text-[38px] ${
            tone === "dark" ? "text-white" : "text-primary"
          }`}
        >
          {title}
        </h2>
        <div className={`rule-accent mt-4 ${centered ? "mx-auto" : ""}`} />
        {description && (
          <p
            className={`mt-4 text-[15px] leading-relaxed ${
              tone === "dark" ? "text-white/75" : "text-subtle"
            }`}
          >
            {description}
          </p>
        )}
      </div>

      {action && !centered && (
        <Link
          href={action.href}
          className={`shrink-0 self-start text-sm font-semibold underline-offset-4 transition-colors hover:underline sm:self-auto ${
            tone === "dark"
              ? "text-secondary hover:text-white"
              : "text-secondary hover:text-primary"
          }`}
        >
          {action.label} →
        </Link>
      )}
    </div>
  );
}

export function Section({
  id,
  children,
  className = "",
  tone = "default",
  pattern,
}: {
  id?: string;
  children: ReactNode;
  className?: string;
  tone?: "default" | "wash" | "navy" | "white";
  pattern?: "grid" | "dots" | "none";
}) {
  const tones = {
    default: "bg-background",
    white: "bg-white",
    wash: "bg-gradient-wash",
    navy: "bg-primary text-white",
  }[tone];

  const patterns =
    pattern === "grid"
      ? tone === "navy"
        ? "lab-grid-dark"
        : "lab-grid"
      : pattern === "dots"
        ? tone === "navy"
          ? "molecule-dots-dark"
          : "molecule-dots"
        : "";

  return (
    <section
      id={id}
      className={`relative overflow-hidden py-16 lg:py-24 ${tones} ${className}`}
    >
      {patterns && (
        <div className={`absolute inset-0 ${patterns}`} aria-hidden="true" />
      )}
      <div className="container relative">{children}</div>
    </section>
  );
}

/** Page header used at the top of every inner page. */
export function PageHero({
  eyebrow,
  title,
  description,
  breadcrumbs,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  breadcrumbs?: { label: string; href?: string }[];
}) {
  return (
    <div className="relative overflow-hidden bg-gradient-hero text-white">
      <div className="absolute inset-0 lab-grid-dark" aria-hidden="true" />
      <div className="navy-glow absolute inset-0" aria-hidden="true" />
      <div className="container relative py-12 lg:py-16">
        {breadcrumbs && breadcrumbs.length > 0 && (
          <nav aria-label="Breadcrumb" className="mb-5">
            <ol className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[13px] text-white/60">
              {breadcrumbs.map((crumb, i) => (
                <li key={`${crumb.label}-${i}`} className="flex items-center gap-2">
                  {i > 0 && <span aria-hidden="true">/</span>}
                  {crumb.href ? (
                    <Link
                      href={crumb.href}
                      className="transition-colors hover:text-secondary"
                    >
                      {crumb.label}
                    </Link>
                  ) : (
                    <span className="text-white/90">{crumb.label}</span>
                  )}
                </li>
              ))}
            </ol>
          </nav>
        )}
        {eyebrow && <div className="eyebrow text-secondary">{eyebrow}</div>}
        <h1 className="mt-3 max-w-3xl font-display text-[30px] font-bold leading-tight text-white sm:text-[38px] lg:text-[44px]">
          {title}
        </h1>
        {description && (
          <p className="mt-4 max-w-2xl text-[15px] leading-relaxed text-white/80 sm:text-base">
            {description}
          </p>
        )}
      </div>
    </div>
  );
}
