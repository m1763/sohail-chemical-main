"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ChevronDown,
  ClipboardList,
  PackageSearch,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";

import { useAppStore, type Product } from "@/store/AppStore";
import { AVAILABILITY_LABEL, type Availability } from "@/lib/product-meta";
import ProductCard from "@/components/site/ProductCard";
import { Icon } from "@/components/site/Icon";
import { Reveal, Stagger } from "@/components/site/motion";
import { CATEGORIES, categoryByName } from "@/data/catalogue";

const PER_PAGE = 24;

type FacetKey =
  | "subcategory"
  | "brand"
  | "origin"
  | "grade"
  | "purity"
  | "packSize"
  | "availability";

const FACET_LABELS: Record<FacetKey, string> = {
  subcategory: "Subcategory",
  brand: "Brand",
  origin: "Country of Origin",
  grade: "Grade",
  purity: "Purity / Concentration",
  packSize: "Capacity / Size",
  availability: "Availability",
};

/**
 * Sort options.
 * There are deliberately no price-based options — the catalogue publishes no
 * pricing.
 */
const SORT_OPTIONS = [
  { value: "featured", label: "Featured" },
  { value: "name-asc", label: "Name: A to Z" },
  { value: "name-desc", label: "Name: Z to A" },
  { value: "category", label: "Category" },
] as const;

type SortValue = (typeof SORT_OPTIONS)[number]["value"];

const EMPTY_FACETS: Record<FacetKey, string[]> = {
  subcategory: [],
  brand: [],
  origin: [],
  grade: [],
  purity: [],
  packSize: [],
  availability: [],
};

function valuesFor(products: Product[], key: FacetKey): string[] {
  const set = new Set<string>();
  for (const p of products) {
    if (key === "packSize") {
      p.packSizes?.forEach((s) => s && set.add(s));
    } else if (key === "availability") {
      if (p.availability) set.add(p.availability);
    } else {
      const v = p[key];
      if (v) set.add(String(v));
    }
  }
  return Array.from(set).sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
}

function FilterGroup({
  title,
  options,
  selected,
  onToggle,
  labelFor,
  defaultOpen = true,
}: {
  title: string;
  options: string[];
  selected: string[];
  onToggle: (value: string) => void;
  labelFor?: (value: string) => string;
  defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);
  if (options.length === 0) return null;

  return (
    <div className="border-b border-border py-4">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="flex w-full items-center justify-between text-left"
      >
        <span className="text-[12px] font-semibold uppercase tracking-[0.12em] text-primary">
          {title}
        </span>
        <ChevronDown
          className={`h-4 w-4 text-faint transition-transform duration-300 ${open ? "rotate-180" : ""}`}
          aria-hidden="true"
        />
      </button>

      <div
        className="grid transition-[grid-template-rows,opacity] duration-300 ease-out"
        style={{ gridTemplateRows: open ? "1fr" : "0fr", opacity: open ? 1 : 0 }}
      >
        <ul className="scrollbar-slim max-h-56 space-y-1.5 overflow-y-auto overflow-x-hidden pr-1 pt-3">
          {options.map((opt) => (
            <li key={opt}>
              <label className="flex cursor-pointer items-start gap-2.5 text-[13.5px] text-subtle transition-colors hover:text-primary">
                <input
                  type="checkbox"
                  checked={selected.includes(opt)}
                  onChange={() => onToggle(opt)}
                  className="mt-0.5 h-4 w-4 shrink-0 rounded border-border accent-[#2881D3]"
                />
                <span className="break-anywhere">{labelFor ? labelFor(opt) : opt}</span>
              </label>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function CardSkeleton() {
  return (
    <div className="card-surface overflow-hidden" aria-hidden="true">
      <div className="aspect-[4/3] animate-pulse bg-muted" />
      <div className="space-y-3 p-5">
        <div className="h-2.5 w-24 animate-pulse rounded bg-muted" />
        <div className="h-4 w-3/4 animate-pulse rounded bg-muted" />
        <div className="h-3 w-full animate-pulse rounded bg-muted" />
        <div className="h-9 w-full animate-pulse rounded bg-muted" />
      </div>
    </div>
  );
}

export default function ProductCatalogue({
  lockedCategory,
  initialProducts,
  initialCategory = "",
  initialSearch = "",
  initialSubcategory = "",
}: {
  /** Set on a category page so the category filter is fixed. */
  lockedCategory?: string;
  /**
   * Products fetched on the server. Rendering from these means the grid is in
   * the initial HTML — which matters for search engines and first paint — while
   * the store takes over once it has the full catalogue for filtering.
   */
  initialProducts?: Product[];
  /**
   * Query values are passed in from the server page rather than read with
   * useSearchParams: that hook makes Next render this subtree on the client
   * only, which would leave the product grid out of the server HTML entirely.
   */
  initialCategory?: string;
  initialSearch?: string;
  initialSubcategory?: string;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { products, categories, loading, quoteCount } = useAppStore();

  // Prefer the store once it has data; fall back to the server-rendered list.
  const source = products.length > 0 ? products : (initialProducts ?? []);
  const isLoading = loading && source.length === 0;

  const urlCategory = lockedCategory ?? (searchParams.get("category") ?? initialCategory);
  const urlSearch = searchParams.get("search") ?? initialSearch;
  const urlSubcategory = searchParams.get("subcategory") ?? initialSubcategory;

  const [search, setSearch] = useState(urlSearch);
  const [category, setCategory] = useState(urlCategory);
  const [facets, setFacets] = useState<Record<FacetKey, string[]>>(() => ({
    ...EMPTY_FACETS,
    subcategory: urlSubcategory ? [urlSubcategory] : [],
  }));
  const [sort, setSort] = useState<SortValue>("featured");
  const [page, setPage] = useState(1);
  const [drawerOpen, setDrawerOpen] = useState(false);

  // Track the previous URL-derived search so we only reset local state when
  // the user actually navigates to a new URL (e.g. /products?search=foo),
  // not on every re-render caused by the store loading.
  const prevUrlSearch = useRef(urlSearch);
  const prevUrlCategory = useRef(urlCategory);

  useEffect(() => {
    if (urlCategory !== prevUrlCategory.current) {
      prevUrlCategory.current = urlCategory;
      setCategory(urlCategory);
      setPage(1);
    }
  }, [urlCategory]);

  useEffect(() => {
    if (urlSearch !== prevUrlSearch.current) {
      prevUrlSearch.current = urlSearch;
      setSearch(urlSearch);
      setPage(1);
    }
  }, [urlSearch]);

  useEffect(() => {
    setFacets((f) => ({
      ...f,
      subcategory: urlSubcategory ? [urlSubcategory] : f.subcategory,
    }));
  }, [urlSubcategory]);

  useEffect(() => {
    document.body.style.overflow = drawerOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [drawerOpen]);

  const pushCategory = useCallback(
    (next: string) => {
      if (lockedCategory) return;
      const params = new URLSearchParams();
      if (next) params.set("category", next);
      if (search.trim()) params.set("search", search.trim());
      router.push(`/products${params.toString() ? `?${params}` : ""}`, {
        scroll: false,
      });
    },
    [router, lockedCategory, search],
  );

  const toggleFacet = (key: FacetKey, value: string) => {
    setFacets((f) => ({
      ...f,
      [key]: f[key].includes(value)
        ? f[key].filter((v) => v !== value)
        : [...f[key], value],
    }));
    setPage(1);
  };

  const clearAll = () => {
    setFacets({ ...EMPTY_FACETS });
    setSearch("");
    setPage(1);
    if (!lockedCategory) pushCategory("");
  };

  // Facet options derive from the products in the chosen category, so filters
  // only ever offer values that actually exist.
  const inCategory = useMemo(
    () => (category ? source.filter((p) => p.category === category) : source),
    [source, category],
  );

  const facetOptions = useMemo(
    () =>
      ({
        subcategory: valuesFor(inCategory, "subcategory"),
        brand: valuesFor(inCategory, "brand"),
        origin: valuesFor(inCategory, "origin"),
        grade: valuesFor(inCategory, "grade"),
        purity: valuesFor(inCategory, "purity"),
        packSize: valuesFor(inCategory, "packSize"),
        availability: valuesFor(inCategory, "availability"),
      }) as Record<FacetKey, string[]>,
    [inCategory],
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const terms = q ? q.split(/\s+/).filter(Boolean) : [];

    let list = inCategory.filter((p) => {
      if (terms.length) {
        // Search covers name, category, model and specifications.
        const haystack = [
          p.name,
          p.model,
          p.shortDesc,
          p.description,
          p.category,
          p.subcategory,
          p.brand,
          p.origin,
          p.casNumber,
          p.formula,
          p.grade,
          p.purity,
          ...(p.packSizes ?? []),
          ...(p.applications ?? []),
          ...(p.specs ?? []).map((s) => `${s.label} ${s.value}`),
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();
        if (!terms.every((t) => haystack.includes(t))) return false;
      }
      if (
        facets.subcategory.length &&
        !facets.subcategory.includes(p.subcategory ?? "")
      ) {
        return false;
      }
      if (facets.brand.length && !facets.brand.includes(p.brand ?? "")) return false;
      if (facets.origin.length && !facets.origin.includes(p.origin ?? "")) return false;
      if (facets.grade.length && !facets.grade.includes(p.grade ?? "")) return false;
      if (facets.purity.length && !facets.purity.includes(p.purity ?? "")) return false;
      if (
        facets.packSize.length &&
        !(p.packSizes ?? []).some((s) => facets.packSize.includes(s))
      ) {
        return false;
      }
      if (
        facets.availability.length &&
        !facets.availability.includes(p.availability ?? "")
      ) {
        return false;
      }
      return true;
    });

    list = [...list];
    if (sort === "name-asc") list.sort((a, b) => a.name.localeCompare(b.name));
    else if (sort === "name-desc") list.sort((a, b) => b.name.localeCompare(a.name));
    else if (sort === "category")
      list.sort(
        (a, b) => a.category.localeCompare(b.category) || a.name.localeCompare(b.name),
      );
    else
      list.sort(
        (a, b) =>
          Number(Boolean(b.featured)) - Number(Boolean(a.featured)) ||
          (a.order ?? 0) - (b.order ?? 0),
      );

    return list;
  }, [inCategory, search, facets, sort]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
  const currentPage = Math.min(page, totalPages);
  const visible = filtered.slice((currentPage - 1) * PER_PAGE, currentPage * PER_PAGE);

  const activeFilterCount =
    Object.values(facets).reduce((n, arr) => n + arr.length, 0) +
    (category && !lockedCategory ? 1 : 0) +
    (search.trim() ? 1 : 0);

  const categoryList = categories.length ? categories : CATEGORIES;
  const iconFor = (name: string) => categoryByName(name)?.icon ?? "FlaskConical";
  const countFor = (name: string) =>
    products.reduce((n, p) => (p.category === name ? n + 1 : n), 0);
  const totalCount = products.length || source.length;

  const pageNumbers = useMemo(() => {
    const span = 2;
    const out: (number | "…")[] = [];
    for (let i = 1; i <= totalPages; i += 1) {
      if (i === 1 || i === totalPages || Math.abs(i - currentPage) <= span) out.push(i);
      else if (out[out.length - 1] !== "…") out.push("…");
    }
    return out;
  }, [totalPages, currentPage]);

  const filterPanel = (
    <>
      <FilterGroup
        title={FACET_LABELS.subcategory}
        options={facetOptions.subcategory}
        selected={facets.subcategory}
        onToggle={(v) => toggleFacet("subcategory", v)}
      />
      <FilterGroup
        title={FACET_LABELS.availability}
        options={facetOptions.availability}
        selected={facets.availability}
        onToggle={(v) => toggleFacet("availability", v)}
        labelFor={(v) => AVAILABILITY_LABEL[v as Availability] ?? v}
      />
      <FilterGroup
        title={FACET_LABELS.brand}
        options={facetOptions.brand}
        selected={facets.brand}
        onToggle={(v) => toggleFacet("brand", v)}
      />
      <FilterGroup
        title={FACET_LABELS.origin}
        options={facetOptions.origin}
        selected={facets.origin}
        onToggle={(v) => toggleFacet("origin", v)}
      />
      <FilterGroup
        title={FACET_LABELS.packSize}
        options={facetOptions.packSize}
        selected={facets.packSize}
        onToggle={(v) => toggleFacet("packSize", v)}
        defaultOpen={false}
      />
      <FilterGroup
        title={FACET_LABELS.grade}
        options={facetOptions.grade}
        selected={facets.grade}
        onToggle={(v) => toggleFacet("grade", v)}
        defaultOpen={false}
      />
      <FilterGroup
        title={FACET_LABELS.purity}
        options={facetOptions.purity}
        selected={facets.purity}
        onToggle={(v) => toggleFacet("purity", v)}
        defaultOpen={false}
      />
    </>
  );

  return (
    <div className="container py-10 lg:py-14">
      <div className="grid gap-8 lg:grid-cols-[264px_minmax(0,1fr)] lg:gap-10">
        {/* ── Sidebar (desktop) ── */}
        <aside className="hidden lg:block">
          <div className="sticky top-28">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-base font-bold text-primary">Filters</h2>
              {activeFilterCount > 0 && (
                <button
                  type="button"
                  onClick={clearAll}
                  className="text-[12.5px] font-semibold text-secondary underline-offset-4 hover:underline"
                >
                  Clear all
                </button>
              )}
            </div>

            <div className="mt-4 border-t border-border">
              {!lockedCategory && (
                <div className="border-b border-border py-4">
                  <div className="text-[12px] font-semibold uppercase tracking-[0.12em] text-primary">
                    Category
                  </div>
                  <ul className="scrollbar-slim mt-3 max-h-80 space-y-0.5 overflow-y-auto pr-1">
                    <li>
                      <button
                        type="button"
                        onClick={() => pushCategory("")}
                        className={`w-full rounded-md px-2 py-1.5 text-left text-[13.5px] transition-colors ${
                          !category
                            ? "bg-accent font-semibold text-primary"
                            : "text-subtle hover:bg-accent hover:text-primary"
                        }`}
                      >
                        All Categories
                        <span className="ml-1.5 text-faint">{totalCount}</span>
                      </button>
                    </li>
                    {categoryList.map((c) => (
                      <li key={c.name}>
                        <button
                          type="button"
                          onClick={() => pushCategory(c.name)}
                          className={`flex w-full items-start gap-2 rounded-md px-2 py-1.5 text-left text-[13.5px] transition-colors ${
                            category === c.name
                              ? "bg-accent font-semibold text-primary"
                              : "text-subtle hover:bg-accent hover:text-primary"
                          }`}
                        >
                          <Icon
                            name={iconFor(c.name)}
                            className="mt-0.5 h-4 w-4 shrink-0 text-secondary"
                          />
                          <span className="min-w-0 flex-1">{c.name}</span>
                          <span className="shrink-0 text-faint">{countFor(c.name)}</span>
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {filterPanel}
            </div>

            <div className="mt-6 overflow-hidden rounded-lg bg-gradient-hero p-5 text-white">
              <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-secondary">
                Can&apos;t find it?
              </div>
              <p className="mt-2 text-[13px] leading-relaxed text-white/80">
                We supply thousands of products beyond this catalogue. Send us your
                requirement and we&apos;ll source it.
              </p>
              <Link
                href="/quote"
                className="mt-4 inline-flex items-center gap-2 rounded-md bg-secondary px-4 py-2.5 text-[13px] font-semibold text-white transition-colors hover:bg-white hover:text-primary"
              >
                <ClipboardList className="h-4 w-4" aria-hidden="true" />
                Request a Quote
              </Link>
            </div>
          </div>
        </aside>

        {/* ── Results ── */}
        <div className="min-w-0">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="flex min-w-0 flex-1 items-center gap-2 rounded-md border border-border bg-white px-3.5 transition-shadow focus-within:ring-2 focus-within:ring-ring">
              <Search className="h-4 w-4 shrink-0 text-secondary" aria-hidden="true" />
              <label htmlFor="catalogue-search" className="sr-only">
                Search the catalogue
              </label>
              <input
                id="catalogue-search"
                type="search"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="Search by name, model, brand or specification…"
                className="min-w-0 flex-1 bg-transparent py-3 text-sm text-foreground placeholder:text-faint focus:outline-none"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  aria-label="Clear search"
                  className="shrink-0 rounded p-1 text-faint hover:text-primary"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setDrawerOpen(true)}
                className="inline-flex items-center gap-2 rounded-md border border-border bg-white px-4 py-3 text-[13px] font-semibold text-primary transition-colors hover:border-secondary lg:hidden"
              >
                <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
                Filters
                {activeFilterCount > 0 && (
                  <span className="grid h-5 min-w-[20px] place-items-center rounded-full bg-secondary px-1 text-[11px] text-white">
                    {activeFilterCount}
                  </span>
                )}
              </button>

              <label htmlFor="catalogue-sort" className="sr-only">
                Sort products
              </label>
              <select
                id="catalogue-sort"
                value={sort}
                onChange={(e) => setSort(e.target.value as SortValue)}
                className="rounded-md border border-border bg-white px-3 py-3 text-[13px] font-medium text-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {SORT_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Active filter chips */}
          {activeFilterCount > 0 && (
            <div className="mt-4 flex flex-wrap items-center gap-2">
              {category && !lockedCategory && (
                <button
                  type="button"
                  onClick={() => pushCategory("")}
                  className="chip transition-colors hover:border-secondary"
                >
                  {category}
                  <X className="h-3 w-3" aria-hidden="true" />
                </button>
              )}
              {search.trim() && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  className="chip transition-colors hover:border-secondary"
                >
                  “{search.trim()}”
                  <X className="h-3 w-3" aria-hidden="true" />
                </button>
              )}
              {(Object.keys(facets) as FacetKey[]).flatMap((key) =>
                facets[key].map((v) => (
                  <button
                    key={`${key}-${v}`}
                    type="button"
                    onClick={() => toggleFacet(key, v)}
                    className="chip transition-colors hover:border-secondary"
                  >
                    {key === "availability"
                      ? (AVAILABILITY_LABEL[v as Availability] ?? v)
                      : v}
                    <X className="h-3 w-3" aria-hidden="true" />
                  </button>
                )),
              )}
              <button
                type="button"
                onClick={clearAll}
                className="text-[12.5px] font-semibold text-secondary underline-offset-4 hover:underline"
              >
                Clear all
              </button>
            </div>
          )}

          <p className="mt-5 text-[13.5px] text-faint" aria-live="polite">
            {isLoading
              ? "Loading catalogue…"
              : `${filtered.length.toLocaleString("en-GB")} ${
                  filtered.length === 1 ? "product" : "products"
                }${category ? ` in ${category}` : ""}`}
          </p>

          {isLoading ? (
            <ul className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <li key={i}>
                  <CardSkeleton />
                </li>
              ))}
            </ul>
          ) : visible.length === 0 ? (
            <div className="card-surface mt-5 animate-in fade-in px-6 py-16 text-center duration-500">
              <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-accent text-secondary">
                <PackageSearch className="h-7 w-7" aria-hidden="true" />
              </span>
              <h2 className="mt-5 font-display text-lg font-bold text-primary">
                No products match your filters
              </h2>
              <p className="mx-auto mt-2 max-w-md text-[14px] leading-relaxed text-subtle">
                Try removing a filter or searching a different term. We supply many
                products beyond this catalogue — tell us what you need and we&apos;ll
                source it for you.
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <button
                  type="button"
                  onClick={clearAll}
                  className="rounded-md border border-border px-5 py-2.5 text-[13px] font-semibold text-primary transition-colors hover:border-secondary hover:text-secondary"
                >
                  Clear filters
                </button>
                <Link
                  href="/quote"
                  className="inline-flex items-center gap-2 rounded-md bg-primary px-5 py-2.5 text-[13px] font-semibold text-white transition-colors hover:bg-secondary"
                >
                  <ClipboardList className="h-4 w-4" aria-hidden="true" />
                  Request a Quote
                </Link>
              </div>
            </div>
          ) : (
            <>
              <Stagger step={45}>
                <ul
                  key={`${category}-${sort}-${currentPage}-${search}`}
                  className="mt-5 grid animate-in fade-in gap-4 duration-300 sm:grid-cols-2 xl:grid-cols-3"
                >
                  {visible.map((p, i) => (
                    <Reveal as="li" key={p.id} index={Math.min(i, 8)}>
                      <ProductCard product={p} priority={currentPage === 1 && i < 3} />
                    </Reveal>
                  ))}
                </ul>
              </Stagger>

              {totalPages > 1 && (
                <nav
                  aria-label="Pagination"
                  className="mt-10 flex flex-wrap items-center justify-center gap-2"
                >
                  <button
                    type="button"
                    onClick={() => {
                      setPage((p) => Math.max(1, p - 1));
                      window.scrollTo({ top: 0, behavior: "smooth" });
                    }}
                    disabled={currentPage === 1}
                    className="rounded-md border border-border px-4 py-2 text-[13px] font-semibold text-primary transition-colors hover:border-secondary disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Previous
                  </button>
                  {pageNumbers.map((n, i) =>
                    n === "…" ? (
                      <span key={`gap-${i}`} className="px-1 text-faint">
                        …
                      </span>
                    ) : (
                      <button
                        key={n}
                        type="button"
                        onClick={() => {
                          setPage(n);
                          window.scrollTo({ top: 0, behavior: "smooth" });
                        }}
                        aria-current={currentPage === n ? "page" : undefined}
                        className={`h-9 min-w-9 rounded-md px-2 text-[13px] font-semibold transition-colors ${
                          currentPage === n
                            ? "bg-primary text-white"
                            : "border border-border text-primary hover:border-secondary"
                        }`}
                      >
                        {n}
                      </button>
                    ),
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setPage((p) => Math.min(totalPages, p + 1));
                      window.scrollTo({ top: 0, behavior: "smooth" });
                    }}
                    disabled={currentPage === totalPages}
                    className="rounded-md border border-border px-4 py-2 text-[13px] font-semibold text-primary transition-colors hover:border-secondary disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Next
                  </button>
                </nav>
              )}
            </>
          )}
        </div>
      </div>

      {/* ── Mobile filter drawer ── */}
      {drawerOpen && (
        <div className="fixed inset-0 z-[90] lg:hidden">
          <button
            type="button"
            aria-label="Close filters"
            onClick={() => setDrawerOpen(false)}
            className="absolute inset-0 animate-in cursor-default bg-primary-dark/60 fade-in duration-200"
          />
          <div className="absolute inset-y-0 right-0 flex w-[88%] max-w-sm animate-in flex-col bg-white shadow-elevated slide-in-from-right duration-300">
            <div className="flex items-center justify-between border-b border-border px-5 py-4">
              <h2 className="font-display text-base font-bold text-primary">Filters</h2>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="Close filters"
                className="rounded-md p-2 text-subtle hover:bg-accent"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="scrollbar-slim flex-1 overflow-y-auto px-5">
              {!lockedCategory && (
                <div className="border-b border-border py-4">
                  <div className="text-[12px] font-semibold uppercase tracking-[0.12em] text-primary">
                    Category
                  </div>
                  <ul className="mt-3 space-y-0.5">
                    <li>
                      <button
                        type="button"
                        onClick={() => pushCategory("")}
                        className={`w-full rounded-md px-2 py-2 text-left text-[13.5px] ${
                          !category ? "bg-accent font-semibold text-primary" : "text-subtle"
                        }`}
                      >
                        All Categories
                      </button>
                    </li>
                    {categoryList.map((c) => (
                      <li key={c.name}>
                        <button
                          type="button"
                          onClick={() => pushCategory(c.name)}
                          className={`flex w-full items-center justify-between gap-2 rounded-md px-2 py-2 text-left text-[13.5px] ${
                            category === c.name
                              ? "bg-accent font-semibold text-primary"
                              : "text-subtle"
                          }`}
                        >
                          <span className="min-w-0">{c.name}</span>
                          <span className="shrink-0 text-faint">{countFor(c.name)}</span>
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {filterPanel}
            </div>

            <div className="flex gap-2 border-t border-border px-5 py-4">
              <button
                type="button"
                onClick={clearAll}
                className="flex-1 rounded-md border border-border py-3 text-[13px] font-semibold text-primary"
              >
                Clear all
              </button>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="flex-1 rounded-md bg-primary py-3 text-[13px] font-semibold text-white"
              >
                Show {filtered.length} {filtered.length === 1 ? "result" : "results"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Sticky quote bar once items are added */}
      {quoteCount > 0 && (
        <div className="pointer-events-none fixed inset-x-0 bottom-0 z-30 flex justify-center px-4 pb-4 pr-[5.5rem] sm:pr-24 lg:pr-4">
          <Link
            href="/quote"
            className="pointer-events-auto inline-flex animate-in items-center gap-2.5 rounded-full bg-primary px-6 py-3.5 text-sm font-semibold text-white shadow-elevated transition-colors slide-in-from-bottom-4 duration-300 hover:bg-secondary"
          >
            <ClipboardList className="h-4 w-4" aria-hidden="true" />
            Review quote request
            <span className="grid h-6 min-w-[24px] place-items-center rounded-full bg-white/20 px-1.5 text-[12px]">
              {quoteCount}
            </span>
          </Link>
        </div>
      )}
    </div>
  );
}
