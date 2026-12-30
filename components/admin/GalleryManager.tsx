"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  ImagePlus,
  Loader2,
  Star,
  Trash2,
  TriangleAlert,
} from "lucide-react";

import { toast } from "@/hooks/use-toast";

export type GalleryImage = { url: string; alt?: string | null; order?: number };

const MAX_BYTES = 10 * 1024 * 1024;

/**
 * Product image manager for the admin panel.
 *
 * Uploads go to Cloudinary through /api/upload — the project's existing storage
 * — so images survive redeploys and server restarts. The main image is simply
 * the first entry, which keeps ordering and "which one is the main picture"
 * a single, unambiguous piece of state.
 *
 * Reordering uses buttons rather than drag-and-drop so it works with a keyboard
 * and on touch devices.
 */
export default function GalleryManager({
  images,
  onChange,
  folder = "sohail-chemical/products",
}: {
  images: GalleryImage[];
  onChange: (next: GalleryImage[]) => void;
  folder?: string;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const commit = (next: GalleryImage[]) =>
    onChange(next.map((img, i) => ({ ...img, order: i })));

  const uploadFiles = async (files: File[]) => {
    const valid = files.filter((f) => {
      if (!f.type.startsWith("image/")) {
        toast({
          title: "Skipped a file",
          description: `${f.name} is not an image.`,
          variant: "destructive",
        });
        return false;
      }
      if (f.size > MAX_BYTES) {
        toast({
          title: "Skipped a file",
          description: `${f.name} is larger than 10MB.`,
          variant: "destructive",
        });
        return false;
      }
      return true;
    });
    if (valid.length === 0) return;

    setError(null);
    setUploading(valid.length);
    const uploaded: GalleryImage[] = [];

    for (const file of valid) {
      try {
        const fd = new FormData();
        fd.append("file", file);
        fd.append("folder", folder);
        const res = await fetch("/api/upload", { method: "POST", body: fd });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data.error ?? "Upload failed");
        uploaded.push({ url: data.url, alt: "" });
      } catch (e) {
        const message = e instanceof Error ? e.message : "Upload failed";
        setError(message);
        toast({
          title: `Could not upload ${file.name}`,
          description: message,
          variant: "destructive",
        });
      } finally {
        setUploading((n) => Math.max(0, n - 1));
      }
    }

    if (uploaded.length > 0) {
      commit([...images, ...uploaded]);
      toast({
        title: `${uploaded.length} image${uploaded.length === 1 ? "" : "s"} uploaded`,
        description: images.length === 0 ? "The first image is the main image." : undefined,
      });
    }
  };

  const move = (from: number, to: number) => {
    if (to < 0 || to >= images.length) return;
    const next = [...images];
    const [item] = next.splice(from, 1);
    next.splice(to, 0, item);
    commit(next);
  };

  const makeMain = (index: number) => {
    if (index === 0) return;
    move(index, 0);
    toast({ title: "Main image updated" });
  };

  const remove = (index: number) => {
    commit(images.filter((_, i) => i !== index));
  };

  const setAlt = (index: number, alt: string) => {
    onChange(images.map((img, i) => (i === index ? { ...img, alt } : img)));
  };

  return (
    <div className="sm:col-span-2">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h4 className="text-[13px] font-semibold text-primary">Product images</h4>
          <p className="mt-0.5 text-[12px] text-faint">
            The first image is the main image. Leave empty to fall back to the
            category photograph.
          </p>
        </div>
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={uploading > 0}
          className="inline-flex items-center gap-2 rounded-md border border-border bg-white px-4 py-2 text-[12.5px] font-semibold text-primary transition-colors hover:border-secondary hover:text-secondary disabled:opacity-60"
        >
          {uploading > 0 ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Uploading {uploading}…
            </>
          ) : (
            <>
              <ImagePlus className="h-4 w-4" />
              Add images
            </>
          )}
        </button>
      </div>

      {error && (
        <div
          role="alert"
          className="mt-3 flex gap-2.5 rounded-md border border-warning/30 bg-warning/[0.07] p-3 text-[12.5px]"
        >
          <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0 text-warning" aria-hidden="true" />
          <span className="text-subtle">
            {error} If uploads keep failing, check that the Cloudinary environment
            variables are set.
          </span>
        </div>
      )}

      {images.length === 0 ? (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          onDrop={(e) => {
            e.preventDefault();
            uploadFiles(Array.from(e.dataTransfer.files));
          }}
          onDragOver={(e) => e.preventDefault()}
          className="mt-3 flex h-32 w-full flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed border-border text-faint transition-colors hover:border-secondary hover:bg-accent/40"
        >
          <ImagePlus className="h-6 w-6" aria-hidden="true" />
          <span className="text-[13px] font-medium">Click or drop images here</span>
          <span className="text-[11.5px]">PNG, JPG or WebP, up to 10MB each</span>
        </button>
      ) : (
        <ul className="mt-3 space-y-2.5">
          {images.map((img, i) => (
            <li
              key={`${img.url}-${i}`}
              className="flex gap-3 rounded-lg border border-border bg-white p-3"
            >
              <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-md bg-muted">
                <Image
                  src={img.url}
                  alt=""
                  fill
                  sizes="80px"
                  className="object-cover"
                  unoptimized
                />
                {i === 0 && (
                  <span className="absolute inset-x-0 bottom-0 bg-primary/85 py-0.5 text-center text-[9.5px] font-semibold uppercase tracking-wide text-white">
                    Main
                  </span>
                )}
              </div>

              <div className="min-w-0 flex-1">
                <label
                  htmlFor={`alt-${i}`}
                  className="block text-[11.5px] font-semibold text-primary"
                >
                  Alt text
                  <span className="ml-1 font-normal text-faint">
                    (describes the image for screen readers and search engines)
                  </span>
                </label>
                <input
                  id={`alt-${i}`}
                  type="text"
                  value={img.alt ?? ""}
                  onChange={(e) => setAlt(i, e.target.value)}
                  placeholder="e.g. Borosilicate conical flask, 250 ml, side view"
                  className="mt-1 w-full rounded-md border border-border px-2.5 py-1.5 text-[12.5px] placeholder:text-faint focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                />

                <div className="mt-2 flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => move(i, i - 1)}
                    disabled={i === 0}
                    aria-label="Move image earlier"
                    className="rounded border border-border p-1.5 text-subtle transition-colors hover:border-secondary hover:text-secondary disabled:opacity-40"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => move(i, i + 1)}
                    disabled={i === images.length - 1}
                    aria-label="Move image later"
                    className="rounded border border-border p-1.5 text-subtle transition-colors hover:border-secondary hover:text-secondary disabled:opacity-40"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => makeMain(i)}
                    disabled={i === 0}
                    className="inline-flex items-center gap-1.5 rounded border border-border px-2.5 py-1.5 text-[11.5px] font-semibold text-subtle transition-colors hover:border-secondary hover:text-secondary disabled:opacity-40"
                  >
                    <Star className="h-3.5 w-3.5" />
                    Set as main
                  </button>
                  <button
                    type="button"
                    onClick={() => remove(i)}
                    className="ml-auto inline-flex items-center gap-1.5 rounded border border-border px-2.5 py-1.5 text-[11.5px] font-semibold text-subtle transition-colors hover:border-destructive hover:text-destructive"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Remove
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={(e) => {
          const files = Array.from(e.target.files ?? []);
          if (files.length) uploadFiles(files);
          e.target.value = "";
        }}
      />
    </div>
  );
}
