"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

/**
 * Very subtle vertical parallax for hero imagery.
 *
 * Translate-only and deliberately small, so it adds depth without hijacking or
 * desynchronising the scroll. Disabled under reduced motion and on narrow
 * screens, where the effect costs more than it gives. If the scroll listener
 * never runs the image simply sits still — nothing is hidden either way.
 */
export default function Parallax({
  children,
  strength = 0.08,
  className = "",
}: {
  children: ReactNode;
  strength?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [offset, setOffset] = useState(0);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (window.matchMedia("(max-width: 767px)").matches) return;

    let timer: ReturnType<typeof setTimeout> | null = null;
    const measure = () => {
      timer = null;
      const el = ref.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 1;
      // progress of the element through the viewport, roughly -1 to 1
      const progress = (rect.top + rect.height / 2 - vh / 2) / vh;
      setOffset(progress * rect.height * strength);
    };
    const onScroll = () => {
      if (timer) return;
      timer = setTimeout(measure, 16);
    };

    measure();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      if (timer) clearTimeout(timer);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [strength]);

  return (
    <div ref={ref} className={className}>
      {/*
        `relative h-full w-full` matters: a transform makes this div the
        containing block for absolutely positioned descendants, so a next/image
        `fill` child resolves height:100% against it. Without an explicit
        height the div collapses and the image renders at zero height.
      */}
      <div
        className="relative h-full w-full"
        style={{
          transform: `translate3d(0, ${offset.toFixed(2)}px, 0)`,
          willChange: offset !== 0 ? "transform" : undefined,
        }}
      >
        {children}
      </div>
    </div>
  );
}
