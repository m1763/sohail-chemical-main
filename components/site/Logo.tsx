import Image from "next/image";
import Link from "next/link";
import { COMPANY } from "@/lib/company";

/**
 * Official company logo lockup.
 *
 * The mark is the logo extracted from the company profile, used as supplied —
 * never recoloured, redrawn or stretched. On dark navy surfaces it sits on a
 * white tile so the charcoal chevron stays legible.
 */
export default function Logo({
  variant = "light",
  size = "md",
  showText = true,
  href = "/",
  className = "",
}: {
  /** "light" = for light backgrounds, "dark" = for navy backgrounds */
  variant?: "light" | "dark";
  size?: "sm" | "md" | "lg";
  showText?: boolean;
  href?: string | null;
  className?: string;
}) {
  const dims = {
    sm: { box: 34, img: 26, title: "text-[13px]", sub: "text-[8px]" },
    md: {
      box: 46,
      img: 34,
      title: "text-[13px] xs:text-[15px] sm:text-base",
      sub: "text-[8px] sm:text-[9px]",
    },
    lg: { box: 62, img: 46, title: "text-lg sm:text-xl", sub: "text-[10px]" },
  }[size];

  const mark = (
    <span
      className="grid shrink-0 place-items-center rounded-md bg-white ring-1 ring-black/5"
      style={{ width: dims.box, height: dims.box }}
    >
      <Image
        src="/brand/logo.png"
        alt=""
        width={dims.img}
        height={Math.round(dims.img * (716 / 788))}
        priority
        className="h-auto"
        style={{ width: dims.img }}
      />
    </span>
  );

  const content = (
    <span className={`flex items-center gap-2.5 ${className}`}>
      {mark}
      {showText && (
        <span className="flex min-w-0 flex-col leading-none">
          <span
            className={`whitespace-nowrap font-display font-extrabold uppercase tracking-tight ${dims.title} ${
              variant === "dark" ? "text-white" : "text-primary"
            }`}
          >
            Sohail Chemical
          </span>
          <span
            className={`mt-1 whitespace-nowrap font-semibold uppercase tracking-[0.16em] ${dims.sub} ${
              variant === "dark" ? "text-secondary/90" : "text-secondary"
            }`}
          >
            &amp; Scientific Stores
          </span>
        </span>
      )}
    </span>
  );

  if (!href) return content;

  return (
    <Link
      href={href}
      aria-label={`${COMPANY.name} — home`}
      className="inline-flex rounded-md focus-visible:outline-offset-4"
    >
      {content}
    </Link>
  );
}
