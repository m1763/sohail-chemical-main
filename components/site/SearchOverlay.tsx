"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { ArrowRight, Loader2, PackageSearch, Search, X } from "lucide-react";

import { type Product } from "@/store/AppStore";
import { categoryByName, CATEGORIES } from "@/data/catalogue";
import { resolveProductImage } from "@/lib/product-image";
import { Icon } from "@/components/site/Icon";

const DEBOUNCE_MS = 280;
const MAX_RESULTS = 8;

/** Build the href for a product detail page. */
function productHref(p: Product) {
  return `/products/${p.slug || p.id}`;
}

/** Build the href for a product's category page. */
function categoryHref(categoryName: string) {
  const cat = categoryByName(categoryName);
  return cat
    ? `/products/category/${cat.slug}`
    : `/products?category=${encodeURIComponent(categoryName)}`;
}

/** Highlight the matched portion of text in bold. */
function Highlight({ text, query }: { text: string; query: string }) {
  if (!query.trim()) return <>{text}</>;
  const idx = text.toLowerCase().indexOf(query.trim().toLowerCase());
  if (idx === -1) return <>{text}</>;
  return (
    <>
      {text.slice(0, idx)}
      <mark className="bg-transparent font-bold text-primary">
        {text.slice(idx, idx + query.trim().length)}
      </mark>
      {text.slice(idx + query.trim().length)}
    </>
  );
}

interface Props {
  open: boolean;
  onClose: () => void;
}

export default function SearchOverlay({ open, onClose }: Props) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Product[]>([]);
  const [status, setStatus] = useState<"idle" | "loading" | "done" | "error">("idle");
  const debounceRef = useRef<ReturnType<typeof setTimeout>>();

  // Focus input when opened, reset when closed
  useEffect(() => {
    if (open) {
      const t = setTimeout(() => inputRef.current?.focus(), 40);
      return () => clearTimeout(t);
    } else {
      setQuery("");
      setResults([]);
      setStatus("idle");
    }
  }, [open]);

  // Close on Escape
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  // Debounced fetch from DB
  const search = useCallback((q: string) => {
    clearTimeout(debounceRef.current);
    if (!q.trim()) {
      setResults([]);
      setStatus("idle");
      return;
    }
    setStatus("loading");
    debounceRef.current = setTimeout(async () => {
      try {
        const res = await fetch(
          `/api/products?q=${encodeURIComponent(q.trim())}&limit=${MAX_RESULTS}`,
        );
        if (!res.ok) throw new Error("fetch failed");
        const data: Product[] = await res.json();
        setResults(data);
        setStatus("done");
      } catch {
        setStatus("error");
      }
    }, DEBOUNCE_MS);
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setQuery(val);
    search(val);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = query.trim();
    if (!q) return;
    onClose();
    router.push(`/products?search=${encodeURIComponent(q)}`);
  };

  const handleResultClick = () => {
    onClose();
  };

  // Deduplicate categories from results
  const matchedCategories = Array.from(
    new Map<string, ReturnType<typeof categoryByName>>(
      results
        .map((p): [string, ReturnType<typeof categoryByName>] => [p.category, categoryByName(p.category)])
        .filter(([, c]) => c != null),
    ).entries(),
  ).slice(0, 3);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-start justify-center px-4 pt-20 sm:pt-28">
      {/* Backdrop */}
      <button
        type="button"
        aria-label="Close search"
        className="absolute inset-0 cursor-default bg-primary-dark/70 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Panel */}
      <div className="relative w-full max-w-2xl overflow-hidden rounded-xl bg-white shadow-elevated">

        {/* Input row */}
        <form onSubmit={handleSubmit} className="flex items-center">
          <Search className="ml-5 h-5 w-5 shrink-0 text-secondary" aria-hidden="true" />
          <label htmlFor="site-search" className="sr-only">Search products</label>
          <input
            id="site-search"
            ref={inputRef}
            type="search"
            value={query}
            onChange={handleChange}
            placeholder="Search products, categories, CAS number…"
            className="min-w-0 flex-1 bg-transparent px-4 py-5 text-base text-foreground placeholder:text-faint focus:outline-none"
            autoComplete="off"
          />
          {status === "loading" ? (
            <Loader2 className="mr-4 h-4 w-4 shrink-0 animate-spin text-faint" />
          ) : query ? (
            <button
              type="button"
              onClick={() => { setQuery(""); setResults([]); setStatus("idle"); inputRef.current?.focus(); }}
              className="mr-2 rounded p-1.5 text-faint hover:text-primary"
              aria-label="Clear"
            >
              <X className="h-4 w-4" />
            </button>
          ) : null}
          <button
            type="submit"
            className="m-2.5 shrink-0 rounded-md bg-primary px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-secondary"
          >
            Search
          </button>
        </form>

        {/* ── Live results ── */}
        {query.trim() && status !== "idle" && (
          <div className="border-t border-border">

            {/* Loading skeleton */}
            {status === "loading" && (
              <div className="space-y-0.5 px-2 py-2">
                {[...Array(4)].map((_, i) => (
                  <div key={i} className="flex items-center gap-3 rounded-lg px-3 py-2.5">
                    <div className="h-9 w-9 shrink-0 animate-pulse rounded-md bg-muted" />
                    <div className="flex-1 space-y-1.5">
                      <div className="h-3 w-1/2 animate-pulse rounded bg-muted" />
                      <div className="h-2.5 w-1/3 animate-pulse rounded bg-muted" />
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Error */}
            {status === "error" && (
              <p className="px-5 py-4 text-sm text-faint">
                Something went wrong. Try again.
              </p>
            )}

            {/* No results */}
            {status === "done" && results.length === 0 && (
              <div className="flex flex-col items-center gap-2 px-5 py-8 text-center">
                <PackageSearch className="h-8 w-8 text-faint" />
                <p className="text-sm font-medium text-primary">No products found</p>
                <p className="text-xs text-faint">
                  Try a different term or{" "}
                  <Link
                    href="/products"
                    onClick={handleResultClick}
                    className="text-secondary underline-offset-2 hover:underline"
                  >
                    browse the full catalogue
                  </Link>
                  .
                </p>
              </div>
            )}

            {/* Results */}
            {status === "done" && results.length > 0 && (
              <>
                {/* Product results */}
                <ul className="max-h-[340px] overflow-y-auto px-2 py-2" role="listbox" aria-label="Search results">
                  {results.map((p) => {
                    const { src, isFallback } = resolveProductImage(p);
                    const catCat = categoryByName(p.category);
                    return (
                      <li key={p.id} role="option" aria-selected="false">
                        <Link
                          href={productHref(p)}
                          onClick={handleResultClick}
                          className="flex items-center gap-3 rounded-lg px-3 py-2.5 transition-colors hover:bg-accent"
                        >
                          {/* Thumbnail */}
                          <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-md bg-muted">
                            <Image
                              src={src}
                              alt={p.imageAlt || p.name}
                              fill
                              sizes="40px"
                              className={`object-cover ${isFallback ? "opacity-70" : ""}`}
                            />
                          </div>

                          {/* Text */}
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-[13.5px] font-semibold text-primary">
                              <Highlight text={p.name} query={query} />
                            </p>
                            <div className="mt-0.5 flex items-center gap-1.5 text-[11.5px] text-faint">
                              {catCat && (
                                <Icon
                                  name={catCat.icon}
                                  className="h-3 w-3 shrink-0 text-secondary"
                                />
                              )}
                              <span className="truncate">{p.category}</span>
                              {p.model && (
                                <>
                                  <span className="text-border">·</span>
                                  <span className="truncate font-mono">{p.model}</span>
                                </>
                              )}
                              {p.casNumber && (
                                <>
                                  <span className="text-border">·</span>
                                  <span className="truncate font-mono">
                                    <Highlight text={p.casNumber} query={query} />
                                  </span>
                                </>
                              )}
                            </div>
                          </div>

                          <ArrowRight className="h-3.5 w-3.5 shrink-0 text-faint" />
                        </Link>
                      </li>
                    );
                  })}
                </ul>

                {/* Matched categories strip */}
                {matchedCategories.length > 0 && (
                  <div className="border-t border-border px-4 py-3">
                    <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-faint">
                      Categories
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {matchedCategories.map(([name, cat]) => (
                        <Link
                          key={name}
                          href={categoryHref(name)}
                          onClick={handleResultClick}
                          className="inline-flex items-center gap-1.5 rounded-full border border-border bg-accent px-3 py-1 text-[12px] font-medium text-primary transition-colors hover:border-secondary hover:text-secondary"
                        >
                          {cat && (
                            <Icon name={cat.icon} className="h-3.5 w-3.5 shrink-0 text-secondary" />
                          )}
                          {cat?.short ?? name}
                        </Link>
                      ))}
                    </div>
                  </div>
                )}

                {/* View all link */}
                <div className="border-t border-border px-4 py-3">
                  <Link
                    href={`/products?search=${encodeURIComponent(query.trim())}`}
                    onClick={handleResultClick}
                    className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-secondary transition-colors hover:text-primary"
                  >
                    View all results for &ldquo;{query.trim()}&rdquo;
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </>
            )}
          </div>
        )}

        {/* ── Popular categories (shown when no query) ── */}
        {!query.trim() && (
          <div className="flex flex-wrap items-center gap-2 border-t border-border px-5 py-3">
            <span className="mr-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-faint">
              Popular
            </span>
            {CATEGORIES.slice(0, 5).map((c) => (
              <Link
                key={c.slug}
                href={`/products/category/${c.slug}`}
                onClick={handleResultClick}
                className="rounded-full border border-border px-3 py-1 text-xs text-subtle transition-colors hover:border-secondary hover:text-secondary"
              >
                {c.short}
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
