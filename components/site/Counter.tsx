"use client";

import { useEffect, useState } from "react";

/**
 * Counts up to a number shortly after mount.
 *
 * The value is passed as text so profile-sourced figures like "30+" or "1993"
 * keep their exact formatting — only the digits animate. If the animation
 * cannot run for any reason the final value is what is rendered, so the figure
 * is never wrong or missing.
 */
export default function Counter({
  value,
  duration = 1400,
  className = "",
}: {
  value: string;
  duration?: number;
  className?: string;
}) {
  const match = value.match(/^(\D*)(\d[\d,]*)(.*)$/);
  const target = match ? Number(match[2].replace(/,/g, "")) : null;

  // Starts at the target so server output and the no-JS case are both correct.
  const [shown, setShown] = useState<number | null>(target);

  useEffect(() => {
    if (target == null) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    setShown(0);
    const start = Date.now();
    const id = setInterval(() => {
      const t = Math.min(1, (Date.now() - start) / duration);
      setShown(Math.round(target * (1 - Math.pow(1 - t, 3))));
      if (t >= 1) clearInterval(id);
    }, 32);
    return () => clearInterval(id);
  }, [target, duration]);

  if (target == null || match == null) {
    return <span className={className}>{value}</span>;
  }

  const display = shown ?? target;
  // Years stay unformatted; larger counts get thousand separators.
  const isYear = /^\d{4}$/.test(match[2]);
  return (
    <span className={className}>
      {match[1]}
      {!isYear && target >= 1000 ? display.toLocaleString("en-GB") : display}
      {match[3]}
    </span>
  );
}
