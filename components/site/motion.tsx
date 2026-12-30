import type { CSSProperties, ElementType, ReactNode } from "react";

/**
 * Animation primitives.
 *
 * `Reveal` and `Stagger` are **pure CSS and render on the server** — they emit
 * a class plus two custom properties, and the animation itself lives in
 * globals.css. Chromium drives it from the native scroll timeline
 * (`animation-timeline: view()`); other browsers play the entrance once on
 * load. Either way the content ends up visible, which an observer-driven
 * implementation cannot promise: if its callback never fires, the section is
 * left blank. That failure mode is not acceptable on a client site, so nothing
 * here depends on JavaScript running.
 *
 * Only `transform` and `opacity` are animated, so everything stays on the
 * compositor, and `prefers-reduced-motion` disables the animation entirely.
 */

export type RevealDirection = "up" | "down" | "left" | "right" | "none";

const DIRECTION_CLASS: Record<RevealDirection, string> = {
  up: "reveal-up",
  down: "reveal-down",
  left: "reveal-left",
  right: "reveal-right",
  none: "reveal-none",
};

/**
 * Fades and slides its children in as they enter the viewport.
 *
 * `index` staggers a group; `Stagger` sets the step between them.
 */
export function Reveal({
  children,
  as: Tag = "div",
  direction = "up",
  index = 0,
  /** Extra delay in ms, used on browsers without scroll-driven animation. */
  delay,
  duration,
  zoom = false,
  className = "",
  style,
}: {
  children: ReactNode;
  as?: ElementType;
  direction?: RevealDirection;
  index?: number;
  delay?: number;
  duration?: number;
  /** Subtle scale-in, for image panels. */
  zoom?: boolean;
  className?: string;
  style?: CSSProperties;
}) {
  const vars: Record<string, string> = { "--reveal-i": String(index) };
  if (delay != null) {
    // Expressed as index x step so a single custom property drives both paths.
    vars["--reveal-i"] = "1";
    vars["--reveal-step"] = `${delay}ms`;
  }
  if (duration != null) vars["--reveal-duration"] = `${duration}ms`;

  return (
    <Tag
      className={`reveal ${DIRECTION_CLASS[direction]}${zoom ? " reveal-zoom" : ""} ${className}`}
      style={{ ...vars, ...style } as CSSProperties}
    >
      {children}
    </Tag>
  );
}

/**
 * Sets the stagger step for the <Reveal> children inside it.
 *
 * Uses `display: contents` by default so it never disturbs a grid or flex
 * layout; pass a className to make it a real box.
 */
export function Stagger({
  children,
  step = 70,
  className,
}: {
  children: ReactNode;
  /** Milliseconds between successive children. */
  step?: number;
  className?: string;
}) {
  return (
    <div
      className={className ?? "contents"}
      style={{ "--reveal-step": `${step}ms` } as CSSProperties}
    >
      {children}
    </div>
  );
}
