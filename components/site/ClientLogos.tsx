"use client";

import Image from "next/image";
import useEmblaCarousel from "embla-carousel-react";
import { useCallback, useEffect, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

import { CLIENTS, type Client } from "@/data/clients";

/**
 * Client logo card. Logos are shown exactly as supplied in the company profile
 * — contained, never stretched or cropped — on a neutral white tile so every
 * mark reads consistently.
 */
function LogoCard({ client, priority = false }: { client: Client; priority?: boolean }) {
  return (
    <div className="card-surface flex h-[124px] items-center justify-center p-5 transition-shadow duration-300 hover:shadow-elevated sm:h-[136px]">
      <Image
        src={`/clients/${client.file}`}
        alt={client.name}
        width={client.width}
        height={client.height}
        priority={priority}
        loading={priority ? undefined : "lazy"}
        sizes="(max-width: 640px) 40vw, (max-width: 1024px) 22vw, 180px"
        className="max-h-full w-auto max-w-full object-contain"
        style={{ height: "auto" }}
      />
    </div>
  );
}

/** Responsive grid — used on the Our Clients page. */
export function ClientLogoGrid({ limit }: { limit?: number }) {
  const list = limit ? CLIENTS.slice(0, limit) : CLIENTS;
  return (
    <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-5">
      {list.map((client, i) => (
        <li key={client.file}>
          <LogoCard client={client} priority={i < 5} />
        </li>
      ))}
    </ul>
  );
}

/**
 * Slow automatic logo carousel.
 *
 * Uses embla-carousel-react (already a project dependency) so it is
 * drag/swipe-friendly on touch devices and keyboard reachable. Autoplay pauses
 * on hover, on focus, while the pointer is down, when the tab is hidden and
 * under prefers-reduced-motion.
 */
export function ClientLogoMarquee() {
  const [emblaRef, embla] = useEmblaCarousel({
    loop: true,
    align: "start",
    dragFree: false,
    // A long scroll duration is what makes the advance read as a slow glide
    // rather than a snap.
    duration: 60,
  });
  const [paused, setPaused] = useState(false);
  const [canScroll, setCanScroll] = useState(false);

  useEffect(() => {
    if (!embla) return;
    const update = () => setCanScroll(embla.canScrollNext() || embla.canScrollPrev());
    update();
    embla.on("reInit", update);
    return () => {
      embla.off("reInit", update);
    };
  }, [embla]);

  // Slow automatic advance. Uses only Embla's public API so it cannot break on
  // a library update, and skips a tick whenever the carousel should be paused.
  useEffect(() => {
    if (!embla) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const id = window.setInterval(() => {
      if (paused || document.hidden) return;
      embla.scrollNext();
    }, 2600);

    return () => window.clearInterval(id);
  }, [embla, paused]);

  const scrollPrev = useCallback(() => embla?.scrollPrev(), [embla]);
  const scrollNext = useCallback(() => embla?.scrollNext(), [embla]);

  return (
    <div className="relative">
      <div
        className="edge-fade overflow-hidden"
        ref={emblaRef}
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onFocusCapture={() => setPaused(true)}
        onBlurCapture={() => setPaused(false)}
        onTouchStart={() => setPaused(true)}
        onTouchEnd={() => setPaused(false)}
      >
        <ul className="flex touch-pan-y">
          {CLIENTS.map((client, i) => (
            <li
              key={client.file}
              className="w-1/2 shrink-0 grow-0 basis-1/2 pr-3 sm:w-1/3 sm:basis-1/3 sm:pr-4 lg:w-1/5 lg:basis-1/5"
            >
              <LogoCard client={client} priority={i < 4} />
            </li>
          ))}
        </ul>
      </div>

      {canScroll && (
        <div className="mt-5 flex items-center justify-center gap-2">
          <button
            type="button"
            onClick={scrollPrev}
            aria-label="Previous clients"
            className="rounded-full border border-border bg-white p-2 text-subtle transition-colors hover:border-secondary hover:text-secondary"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={scrollNext}
            aria-label="Next clients"
            className="rounded-full border border-border bg-white p-2 text-subtle transition-colors hover:border-secondary hover:text-secondary"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  );
}
