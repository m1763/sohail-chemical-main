"use client";

import Image from "next/image";
import { useState } from "react";
import { ImageOff } from "lucide-react";

/**
 * Product image gallery.
 *
 * Real individual product photography has not been supplied yet, so when the
 * only available image is the category photograph it is labelled as such
 * instead of being presented as a picture of this exact item.
 */
export default function ProductGallery({
  images,
  productName,
}: {
  images: { src: string; alt: string; isFallback: boolean }[];
  productName: string;
}) {
  const [active, setActive] = useState(0);
  const current = images[Math.min(active, images.length - 1)];

  if (!current) {
    return (
      <div className="grid aspect-[16/10] place-items-center rounded-xl border border-border bg-gradient-wash text-faint">
        <ImageOff className="h-10 w-10" aria-hidden="true" />
      </div>
    );
  }

  return (
    <div>
      <div className="relative aspect-[16/10] overflow-hidden rounded-xl border border-border bg-gradient-wash">
        <div className="absolute inset-0 lab-grid" aria-hidden="true" />
        <Image
          key={current.src}
          src={current.src}
          alt={current.alt}
          fill
          priority
          sizes="(max-width: 1024px) 100vw, 700px"
          className="animate-in fade-in object-contain duration-500 p-2"
        />
        {current.isFallback && (
          <div className="absolute inset-x-0 bottom-0 bg-primary/75 px-4 py-2 backdrop-blur-sm">
            <p className="text-[11.5px] leading-snug text-white/90">
              Category image shown — a photograph of this exact item is not
              available yet. Request a quote for full details.
            </p>
          </div>
        )}
      </div>

      {images.length > 1 && (
        <ul className="mt-3 flex flex-wrap gap-2.5">
          {images.map((img, i) => (
            <li key={img.src}>
              <button
                type="button"
                onClick={() => setActive(i)}
                aria-label={`Show image ${i + 1} of ${productName}`}
                aria-current={i === active}
                className={`relative h-20 w-20 overflow-hidden rounded-md border bg-white transition-all duration-200 ${
                  i === active
                    ? "border-secondary ring-2 ring-secondary/30"
                    : "border-border hover:border-secondary/60"
                }`}
              >
                <Image
                  src={img.src}
                  alt=""
                  fill
                  sizes="80px"
                  loading="lazy"
                  className="object-cover"
                />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
