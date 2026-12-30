"use client";

import { useEffect, useState } from "react";
import { ArrowUp } from "lucide-react";

/**
 * Back-to-top control.
 *
 * Appears once the page has been scrolled a screen or so, and sits above the
 * WhatsApp button so the two never overlap.
 */
export default function BackToTop() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | null = null;
    const measure = () => {
      timer = null;
      setVisible(window.scrollY > (window.innerHeight || 700) * 0.9);
    };
    const onScroll = () => {
      if (timer) return;
      timer = setTimeout(measure, 120);
    };
    measure();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      if (timer) clearTimeout(timer);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  return (
    <button
      type="button"
      onClick={() =>
        window.scrollTo({
          top: 0,
          behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
            ? "auto"
            : "smooth",
        })
      }
      aria-label="Back to top"
      tabIndex={visible ? 0 : -1}
      aria-hidden={!visible}
      className={`fixed bottom-[5.75rem] right-5 z-40 grid h-11 w-11 place-items-center rounded-full border border-border bg-white text-primary shadow-card transition-all duration-300 hover:border-secondary hover:text-secondary sm:bottom-24 sm:right-6 ${
        visible
          ? "pointer-events-auto translate-y-0 opacity-100"
          : "pointer-events-none translate-y-3 opacity-0"
      }`}
    >
      <ArrowUp className="h-[18px] w-[18px]" aria-hidden="true" />
    </button>
  );
}
