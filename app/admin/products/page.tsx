"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Loader2,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Trash2,
  TriangleAlert,
  X,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { toast } from "@/hooks/use-toast";
import GalleryManager, { type GalleryImage } from "@/components/admin/GalleryManager";
import { ICON_NAMES, Icon } from "@/components/site/Icon";

type Category = { id: string; name: string; subcategories?: string[] };

type Spec = { label: string; value: string };

type Product = {
  id: string;
  name: string;
  slug?: string | null;
  category: string;
  subcategory?: string | null;
  model?: string | null;
  featured?: boolean;
  imageAlt?: string | null;
  gallery?: GalleryImage[];
  shortDesc: string;
  description: string;
  brand?: string | null;
  formula?: string | null;
  casNumber?: string | null;
  grade?: string | null;
  purity?: string | null;
  packSizes?: string[];
  origin?: string | null;
  applications?: string[];
  storage?: string | null;
  safety?: string | null;
  moq?: string | null;
  availability?: "InStock" | "OnRequest" | "MadeToOrder";
  price?: string | null;
  datasheetUrl?: string | null;
  msdsUrl?: string | null;
  coaAvailable?: boolean;
  specs?: Spec[];
  icon?: string;
  image?: string | null;
  active?: boolean;
  order?: number;
  sourcePage?: number | null;
};

const AVAILABILITY = [
  { value: "InStock", label: "In Stock" },
  { value: "OnRequest", label: "Available on Request" },
  { value: "MadeToOrder", label: "Made to Order" },
] as const;

const emptyForm = () => ({
  name: "",
  slug: "",
  category: "",
  subcategory: "",
  model: "",
  featured: false,
  imageAlt: "",
  gallery: [] as GalleryImage[],
  shortDesc: "",
  description: "",
  brand: "",
  formula: "",
  casNumber: "",
  grade: "",
  purity: "",
  packSizes: "",
  origin: "",
  applications: "",
  storage: "",
  safety: "",
  moq: "",
  availability: "OnRequest" as Product["availability"],
  price: "",
  datasheetUrl: "",
  msdsUrl: "",
  coaAvailable: false,
  specs: [] as Spec[],
  icon: "FlaskConical",
  active: true,
  order: 0,
});

type Form = ReturnType<typeof emptyForm>;

/** Turns "500 ml, 2.5 L" into ["500 ml", "2.5 L"]. */
const toList = (value: string) =>
  value
    .split(/[,\n]/)
    .map((s) => s.trim())
    .filter(Boolean);

function Section({
  title,
  hint,
  children,
}: {
  title: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="border-t border-border pt-5 first:border-0 first:pt-0">
      <h3 className="font-display text-[14px] font-bold text-primary">{title}</h3>
      {hint && <p className="mt-1 text-[12.5px] text-faint">{hint}</p>}
      <div className="mt-3.5 grid gap-4 sm:grid-cols-2">{children}</div>
    </section>
  );
}

function TextField({
  id,
  label,
  value,
  onChange,
  placeholder,
  full,
  required,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  full?: boolean;
  required?: boolean;
}) {
  return (
    <div className={full ? "sm:col-span-2" : ""}>
      <Label htmlFor={id} className="text-[12.5px] font-semibold text-primary">
        {label}
        {required && <span className="ml-0.5 text-destructive">*</span>}
      </Label>
      <Input
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="mt-1.5"
      />
    </div>
  );
}

function TextArea({
  id,
  label,
  value,
  onChange,
  placeholder,
  rows = 3,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  rows?: number;
}) {
  return (
    <div className="sm:col-span-2">
      <Label htmlFor={id} className="text-[12.5px] font-semibold text-primary">
        {label}
      </Label>
      <textarea
        id={id}
        rows={rows}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="mt-1.5 w-full resize-y rounded-md border border-border bg-white px-3 py-2.5 text-sm placeholder:text-faint focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      />
    </div>
  );
}

export default function AdminProducts() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);
  const [form, setForm] = useState<Form>(emptyForm());
  const [saving, setSaving] = useState(false);
  const [savingNew, setSavingNew] = useState(false);
  // Snapshot of the form as it was when the edit dialog opened.
  // Used to restore state after "Save as New Product".
  const originalForm = useRef<Form | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [page, setPage] = useState(1);

  // The catalogue already runs to hundreds of rows and is meant to hold
  // thousands, so the table is paged rather than rendered in one pass.
  const PER_PAGE = 50;

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [pRes, cRes] = await Promise.all([
        fetch("/api/products?fresh=1", { cache: "no-store" }),
        fetch("/api/categories?fresh=1", { cache: "no-store" }),
      ]);
      const pData = await pRes.json();
      const cData = await cRes.json();
      setProducts(Array.isArray(pData) ? pData : []);
      setCategories(Array.isArray(cData) ? cData : []);
    } catch {
      setError("Could not load products. Check the database connection.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const set = <K extends keyof Form>(key: K) => (value: Form[K]) =>
    setForm((f) => ({ ...f, [key]: value }));

  // Offer the curated subcategories for the chosen category, plus anything
  // products already use, so a name can be reused or a new one typed.
  const subcategoryOptions = useMemo(() => {
    const set = new Set<string>();
    categories
      .find((c) => c.name === form.category)
      ?.subcategories?.forEach((v) => v && set.add(v));
    products
      .filter((p) => p.category === form.category)
      .forEach((p) => p.subcategory && set.add(p.subcategory));
    return Array.from(set).sort();
  }, [categories, products, form.category]);

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    if (!needle) return products;
    return products.filter((p) =>
      [p.name, p.category, p.subcategory, p.model, p.brand, p.casNumber]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(needle)),
    );
  }, [products, q]);

  useEffect(() => {
    setPage(1);
  }, [q]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
  const currentPage = Math.min(page, totalPages);
  const visible = useMemo(
    () => filtered.slice((currentPage - 1) * PER_PAGE, currentPage * PER_PAGE),
    [filtered, currentPage],
  );

  const openCreate = () => {
    setEditing(null);
    setForm({ ...emptyForm(), category: categories[0]?.name ?? "" });
    setOpen(true);
  };

  const openEdit = (p: Product) => {
    setEditing(p);
    setForm({
      name: p.name,
      slug: p.slug ?? "",
      category: p.category,
      subcategory: p.subcategory ?? "",
      model: p.model ?? "",
      featured: p.featured ?? false,
      imageAlt: p.imageAlt ?? "",
      gallery: (p.gallery ?? [])
        .slice()
        .sort((a, b) => (a.order ?? 0) - (b.order ?? 0)),
      shortDesc: p.shortDesc ?? "",
      description: p.description ?? "",
      brand: p.brand ?? "",
      formula: p.formula ?? "",
      casNumber: p.casNumber ?? "",
      grade: p.grade ?? "",
      purity: p.purity ?? "",
      packSizes: (p.packSizes ?? []).join(", "),
      origin: p.origin ?? "",
      applications: (p.applications ?? []).join(", "),
      storage: p.storage ?? "",
      safety: p.safety ?? "",
      moq: p.moq ?? "",
      availability: p.availability ?? "OnRequest",
      price: p.price ?? "",
      datasheetUrl: p.datasheetUrl ?? "",
      msdsUrl: p.msdsUrl ?? "",
      coaAvailable: p.coaAvailable ?? false,
      specs: p.specs ?? [],
      icon: p.icon ?? "FlaskConical",
      active: p.active ?? true,
      order: p.order ?? 0,
    });
    // Snapshot the original so we can restore after "Save as New Product"
    originalForm.current = {
      name: p.name,
      slug: p.slug ?? "",
      category: p.category,
      subcategory: p.subcategory ?? "",
      model: p.model ?? "",
      featured: p.featured ?? false,
      imageAlt: p.imageAlt ?? "",
      gallery: (p.gallery ?? []).slice().sort((a, b) => (a.order ?? 0) - (b.order ?? 0)),
      shortDesc: p.shortDesc ?? "",
      description: p.description ?? "",
      brand: p.brand ?? "",
      formula: p.formula ?? "",
      casNumber: p.casNumber ?? "",
      grade: p.grade ?? "",
      purity: p.purity ?? "",
      packSizes: (p.packSizes ?? []).join(", "),
      origin: p.origin ?? "",
      applications: (p.applications ?? []).join(", "),
      storage: p.storage ?? "",
      safety: p.safety ?? "",
      moq: p.moq ?? "",
      availability: p.availability ?? "OnRequest",
      price: p.price ?? "",
      datasheetUrl: p.datasheetUrl ?? "",
      msdsUrl: p.msdsUrl ?? "",
      coaAvailable: p.coaAvailable ?? false,
      specs: p.specs ?? [],
      icon: p.icon ?? "FlaskConical",
      active: p.active ?? true,
      order: p.order ?? 0,
    };
    setOpen(true);
  };

  const onSave = async () => {
    if (!form.name.trim()) {
      toast({
        title: "Name required",
        description: "Please enter a product name.",
        variant: "destructive",
      });
      return;
    }
    if (!form.category.trim()) {
      toast({
        title: "Category required",
        description: "Please choose a category.",
        variant: "destructive",
      });
      return;
    }

    setSaving(true);
    // The main image is simply the first gallery entry, so ordering and
    // "which picture is the main one" are one unambiguous piece of state.
    const gallery = form.gallery.map((img, i) => ({
      url: img.url,
      alt: img.alt?.trim() || null,
      order: i,
    }));

    const payload = {
      ...form,
      gallery,
      image: gallery[0]?.url ?? null,
      imageAlt: gallery[0]?.alt ?? (form.imageAlt.trim() || null),
      packSizes: toList(form.packSizes),
      applications: toList(form.applications),
      specs: form.specs.filter((s) => s.label.trim() && s.value.trim()),
      order: Number(form.order) || 0,
    };

    try {
      const res = await fetch(
        editing ? `/api/products/${editing.id}` : "/api/products",
        {
          method: editing ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        },
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Failed to save product");

      toast({
        title: editing ? "Product updated" : "Product created",
        description: form.name,
      });
      setOpen(false);
      await load();
    } catch (e) {
      toast({
        title: "Could not save product",
        description: e instanceof Error ? e.message : "Please try again.",
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  };

  // Creates a brand-new product from the current (modified) form state,
  // then restores the form to the original product's data so the existing
  // product is unchanged and the edit dialog reflects its unmodified state.
  const onSaveAsNew = async () => {
    if (!form.name.trim()) {
      toast({ title: "Name required", description: "Please enter a product name.", variant: "destructive" });
      return;
    }
    if (!form.category.trim()) {
      toast({ title: "Category required", description: "Please choose a category.", variant: "destructive" });
      return;
    }

    setSavingNew(true);
    const gallery = form.gallery.map((img, i) => ({
      url: img.url,
      alt: img.alt?.trim() || null,
      order: i,
    }));
    const payload = {
      ...form,
      // Strip the slug — a new product needs a unique one or none at all
      slug: null,
      gallery,
      image: gallery[0]?.url ?? null,
      imageAlt: gallery[0]?.alt ?? (form.imageAlt.trim() || null),
      packSizes: toList(form.packSizes),
      applications: toList(form.applications),
      specs: form.specs.filter((s) => s.label.trim() && s.value.trim()),
      order: Number(form.order) || 0,
    };

    try {
      const res = await fetch("/api/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Failed to create product");

      toast({ title: "New product created", description: form.name });

      // Restore the form to the original product's data
      if (originalForm.current) {
        setForm(originalForm.current);
      }
      await load();
    } catch (e) {
      toast({
        title: "Could not create product",
        description: e instanceof Error ? e.message : "Please try again.",
        variant: "destructive",
      });
    } finally {
      setSavingNew(false);
    }
  };

  const onDelete = async (p: Product) => {
    if (!window.confirm(`Delete "${p.name}"? This cannot be undone.`)) return;
    setDeletingId(p.id);
    try {
      const res = await fetch(`/api/products/${p.id}`, { method: "DELETE" });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error ?? "Failed to delete product");
      toast({ title: "Product deleted", description: p.name });
      await load();
    } catch (e) {
      toast({
        title: "Could not delete product",
        description: e instanceof Error ? e.message : "Please try again.",
        variant: "destructive",
      });
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="font-display text-2xl font-bold text-primary">Products</h2>
          <p className="mt-1.5 text-[14px] text-subtle">
            Manage the catalogue — products, pricing and technical specifications.
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={load} disabled={loading}>
            <RefreshCw className={`mr-2 h-4 w-4 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </Button>
          <Button onClick={openCreate}>
            <Plus className="mr-2 h-4 w-4" />
            Add product
          </Button>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="flex gap-2.5 rounded-md border border-warning/30 bg-warning/[0.07] p-4 text-[13px]"
        >
          <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0 text-warning" aria-hidden="true" />
          <span className="text-subtle">{error}</span>
        </div>
      )}

      {/* Search */}
      <div className="flex items-center gap-2 rounded-md border border-border bg-white px-3.5">
        <Search className="h-4 w-4 shrink-0 text-secondary" aria-hidden="true" />
        <label htmlFor="admin-product-search" className="sr-only">
          Search products
        </label>
        <input
          id="admin-product-search"
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search by name, category, subcategory, model, brand or CAS number…"
          className="min-w-0 flex-1 bg-transparent py-2.5 text-sm placeholder:text-faint focus:outline-none"
        />
      </div>

      {/* Table */}
      {loading ? (
        <div className="card-surface flex items-center justify-center gap-2.5 p-12 text-sm text-faint">
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          Loading products…
        </div>
      ) : filtered.length === 0 ? (
        <div className="card-surface p-12 text-center">
          <h3 className="font-display text-lg font-bold text-primary">
            {products.length === 0 ? "No products yet" : "No products match"}
          </h3>
          <p className="mx-auto mt-2 max-w-md text-[14px] text-subtle">
            {products.length === 0
              ? "Run `npm run db:seed` to load the category structure from the company profile, then add your products here."
              : "Try a different search term."}
          </p>
          {products.length === 0 && (
            <Button onClick={openCreate} className="mt-5">
              <Plus className="mr-2 h-4 w-4" />
              Add your first product
            </Button>
          )}
        </div>
      ) : (
        <div className="card-surface overflow-x-auto">
          <table className="w-full min-w-[720px] text-left">
            <thead>
              <tr className="border-b border-border bg-surface-subtle">
                <th className="px-5 py-3 text-[11px] font-semibold uppercase tracking-wide text-faint">
                  Product
                </th>
                <th className="px-5 py-3 text-[11px] font-semibold uppercase tracking-wide text-faint">
                  Category
                </th>
                <th className="px-5 py-3 text-[11px] font-semibold uppercase tracking-wide text-faint">
                  Model
                </th>
                <th className="px-5 py-3 text-[11px] font-semibold uppercase tracking-wide text-faint">
                  Price
                </th>
                <th className="px-5 py-3 text-[11px] font-semibold uppercase tracking-wide text-faint">
                  Specs
                </th>
                <th className="px-5 py-3 text-[11px] font-semibold uppercase tracking-wide text-faint">
                  Status
                </th>
                <th className="px-5 py-3 text-right text-[11px] font-semibold uppercase tracking-wide text-faint">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {visible.map((p) => (
                <tr key={p.id} className="hover:bg-accent/40">
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-3">
                      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-md bg-accent text-secondary">
                        <Icon name={p.icon} className="h-4 w-4" />
                      </span>
                      <div className="min-w-0">
                        <div className="truncate text-[14px] font-semibold text-primary">
                          {p.name}
                        </div>
                        {p.shortDesc && (
                          <div className="truncate text-[12.5px] text-faint">
                            {p.shortDesc}
                          </div>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-3.5 text-[13px] text-subtle">
                    {p.category}
                    {p.subcategory && (
                      <span className="block text-[11.5px] text-faint">
                        {p.subcategory}
                      </span>
                    )}
                  </td>
                  <td className="px-5 py-3.5 font-mono text-[12.5px] text-subtle">
                    {p.model || "—"}
                  </td>
                  <td className="px-5 py-3.5 text-[13px] font-semibold text-primary">
                    {p.price || <span className="text-faint font-normal">—</span>}
                  </td>
                  <td className="px-5 py-3.5 text-[12.5px] text-faint">
                    {[
                      p.brand,
                      p.grade,
                      p.casNumber && `CAS ${p.casNumber}`,
                      p.packSizes?.length && `${p.packSizes.length} pack sizes`,
                    ]
                      .filter(Boolean)
                      .join(" · ") || "—"}
                  </td>
                  <td className="px-5 py-3.5">
                    <div className="flex flex-wrap gap-1.5">
                      <span
                        className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                          p.active === false
                            ? "bg-muted text-muted-foreground"
                            : "bg-success/12 text-success"
                        }`}
                      >
                        {p.active === false ? "Hidden" : "Live"}
                      </span>
                      {p.featured && (
                        <span className="rounded-full bg-secondary/12 px-2.5 py-1 text-[11px] font-semibold text-secondary">
                          Featured
                        </span>
                      )}
                      {(p.gallery?.length ?? 0) === 0 && !p.image && (
                        <span
                          className="rounded-full bg-warning/12 px-2.5 py-1 text-[11px] font-semibold text-warning"
                          title="No product photo yet — the category image is shown instead"
                        >
                          No photo
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="px-5 py-3.5">
                    <div className="flex justify-end gap-1.5">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => openEdit(p)}
                        aria-label={`Edit ${p.name}`}
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => onDelete(p)}
                        disabled={deletingId === p.id}
                        aria-label={`Delete ${p.name}`}
                        className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                      >
                        {deletingId === p.id ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <Trash2 className="h-4 w-4" />
                        )}
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {!loading && filtered.length > PER_PAGE && (
        <nav
          aria-label="Product pagination"
          className="flex flex-wrap items-center justify-between gap-3"
        >
          <p className="text-[12.5px] text-faint">
            Showing {(currentPage - 1) * PER_PAGE + 1}–
            {Math.min(currentPage * PER_PAGE, filtered.length)} of{" "}
            {filtered.length.toLocaleString("en-GB")}
          </p>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPage((n) => Math.max(1, n - 1))}
              disabled={currentPage === 1}
            >
              Previous
            </Button>
            <span className="text-[12.5px] font-semibold text-primary">
              Page {currentPage} of {totalPages}
            </span>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPage((n) => Math.min(totalPages, n + 1))}
              disabled={currentPage === totalPages}
            >
              Next
            </Button>
          </div>
        </nav>
      )}

      {/* ── Editor dialog ── */}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[90vh] max-w-3xl overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editing ? "Edit product" : "Add product"}</DialogTitle>
          </DialogHeader>

          <div className="space-y-6 py-2">
            <Section title="Basics">
              <TextField
                id="p-name"
                label="Product name"
                required
                value={form.name}
                onChange={set("name")}
                placeholder="e.g. Acetonitrile HPLC Grade"
              />
              <div>
                <Label htmlFor="p-category" className="text-[12.5px] font-semibold text-primary">
                  Category <span className="text-destructive">*</span>
                </Label>
                <Select value={form.category} onValueChange={set("category")}>
                  <SelectTrigger id="p-category" className="mt-1.5">
                    <SelectValue placeholder="Choose a category" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map((c) => (
                      <SelectItem key={c.id} value={c.name}>
                        {c.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label
                  htmlFor="p-subcategory"
                  className="text-[12.5px] font-semibold text-primary"
                >
                  Subcategory
                </Label>
                <Input
                  id="p-subcategory"
                  list="subcategory-options"
                  value={form.subcategory}
                  onChange={(e) => set("subcategory")(e.target.value)}
                  placeholder="Pick an existing one or type a new one"
                  className="mt-1.5"
                />
                <datalist id="subcategory-options">
                  {subcategoryOptions.map((sub) => (
                    <option key={sub} value={sub} />
                  ))}
                </datalist>
              </div>
              <TextField
                id="p-model"
                label="Model / catalogue number"
                value={form.model}
                onChange={set("model")}
                placeholder="e.g. XSP116B"
              />
              <TextField
                id="p-slug"
                label="URL slug"
                value={form.slug}
                onChange={set("slug")}
                placeholder="acetonitrile-hplc-grade"
              />
              <TextArea
                id="p-shortDesc"
                label="Short description"
                rows={2}
                value={form.shortDesc}
                onChange={set("shortDesc")}
                placeholder="One line shown on product cards"
              />
              <TextArea
                id="p-description"
                label="Full description"
                rows={4}
                value={form.description}
                onChange={set("description")}
              />
            </Section>

            <Section
              title="Technical specification"
              hint="Leave a field empty to hide it on the product page — it is never filled with placeholder content."
            >
              <TextField
                id="p-brand"
                label="Manufacturer / brand"
                value={form.brand}
                onChange={set("brand")}
              />
              <TextField
                id="p-origin"
                label="Country of origin"
                value={form.origin}
                onChange={set("origin")}
              />
              <TextField
                id="p-formula"
                label="Chemical formula"
                value={form.formula}
                onChange={set("formula")}
                placeholder="e.g. CH3CN"
              />
              <TextField
                id="p-cas"
                label="CAS number"
                value={form.casNumber}
                onChange={set("casNumber")}
                placeholder="e.g. 75-05-8"
              />
              <TextField
                id="p-grade"
                label="Grade"
                value={form.grade}
                onChange={set("grade")}
                placeholder="e.g. HPLC, AR, USP"
              />
              <TextField
                id="p-purity"
                label="Purity / concentration"
                value={form.purity}
                onChange={set("purity")}
                placeholder="e.g. ≥99.9%"
              />
              <TextField
                id="p-packSizes"
                label="Pack sizes"
                full
                value={form.packSizes}
                onChange={set("packSizes")}
                placeholder="Comma separated — e.g. 500 ml, 2.5 L, 25 L"
              />
              <TextField
                id="p-applications"
                label="Applications"
                full
                value={form.applications}
                onChange={set("applications")}
                placeholder="Comma separated — e.g. HPLC, Spectroscopy"
              />
              <TextField
                id="p-moq"
                label="Minimum order quantity"
                value={form.moq}
                onChange={set("moq")}
                placeholder="e.g. 1 carton"
              />
              <TextField
                id="p-price"
                label="Price"
                value={form.price}
                onChange={set("price")}
                placeholder="e.g. PKR 1,200 / 500 ml"
              />
              <div>
                <Label
                  htmlFor="p-availability"
                  className="text-[12.5px] font-semibold text-primary"
                >
                  Availability
                </Label>
                <Select
                  value={form.availability}
                  onValueChange={(v) => set("availability")(v as Product["availability"])}
                >
                  <SelectTrigger id="p-availability" className="mt-1.5">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {AVAILABILITY.map((a) => (
                      <SelectItem key={a.value} value={a.value}>
                        {a.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <TextArea
                id="p-storage"
                label="Storage instructions"
                rows={2}
                value={form.storage}
                onChange={set("storage")}
              />
              <TextArea
                id="p-safety"
                label="Safety information"
                rows={2}
                value={form.safety}
                onChange={set("safety")}
              />
            </Section>

            <Section title="Documents">
              <TextField
                id="p-datasheet"
                label="Technical datasheet URL"
                value={form.datasheetUrl}
                onChange={set("datasheetUrl")}
              />
              <TextField
                id="p-msds"
                label="MSDS / SDS URL"
                value={form.msdsUrl}
                onChange={set("msdsUrl")}
              />
              <div className="flex items-center gap-3 sm:col-span-2">
                <Switch
                  id="p-coa"
                  checked={form.coaAvailable}
                  onCheckedChange={set("coaAvailable")}
                />
                <Label htmlFor="p-coa" className="text-[13px] text-foreground">
                  Certificate of Analysis available on request
                </Label>
              </div>
            </Section>

            <Section title="Additional specifications">
              <div className="sm:col-span-2">
                {form.specs.length > 0 && (
                  <ul className="mb-3 space-y-2">
                    {form.specs.map((s, i) => (
                      <li key={i} className="flex gap-2">
                        <Input
                          value={s.label}
                          onChange={(e) =>
                            setForm((f) => ({
                              ...f,
                              specs: f.specs.map((x, j) =>
                                j === i ? { ...x, label: e.target.value } : x,
                              ),
                            }))
                          }
                          placeholder="Label"
                          aria-label={`Specification ${i + 1} label`}
                        />
                        <Input
                          value={s.value}
                          onChange={(e) =>
                            setForm((f) => ({
                              ...f,
                              specs: f.specs.map((x, j) =>
                                j === i ? { ...x, value: e.target.value } : x,
                              ),
                            }))
                          }
                          placeholder="Value"
                          aria-label={`Specification ${i + 1} value`}
                        />
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          aria-label={`Remove specification ${i + 1}`}
                          onClick={() =>
                            setForm((f) => ({
                              ...f,
                              specs: f.specs.filter((_, j) => j !== i),
                            }))
                          }
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </li>
                    ))}
                  </ul>
                )}
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    setForm((f) => ({
                      ...f,
                      specs: [...f.specs, { label: "", value: "" }],
                    }))
                  }
                >
                  <Plus className="mr-2 h-4 w-4" />
                  Add specification row
                </Button>
              </div>
            </Section>

            <Section title="Presentation">
              <GalleryManager
                images={form.gallery}
                onChange={(next) => set("gallery")(next)}
              />
              <div>
                <Label htmlFor="p-icon" className="text-[12.5px] font-semibold text-primary">
                  Fallback icon
                </Label>
                <Select value={form.icon} onValueChange={set("icon")}>
                  <SelectTrigger id="p-icon" className="mt-1.5">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="max-h-64">
                    {ICON_NAMES.map((name) => (
                      <SelectItem key={name} value={name}>
                        {name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="p-order" className="text-[12.5px] font-semibold text-primary">
                  Sort order
                </Label>
                <Input
                  id="p-order"
                  type="number"
                  value={form.order}
                  onChange={(e) => set("order")(Number(e.target.value) || 0)}
                  className="mt-1.5"
                />
              </div>
              <div className="flex items-center gap-3 sm:col-span-2">
                <Switch
                  id="p-active"
                  checked={form.active}
                  onCheckedChange={set("active")}
                />
                <Label htmlFor="p-active" className="text-[13px] text-foreground">
                  Visible on the website
                </Label>
              </div>
              <div className="flex items-center gap-3 sm:col-span-2">
                <Switch
                  id="p-featured"
                  checked={form.featured}
                  onCheckedChange={set("featured")}
                />
                <Label htmlFor="p-featured" className="text-[13px] text-foreground">
                  Featured — highlighted on the homepage and products page
                </Label>
              </div>
            </Section>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)} disabled={saving || savingNew}>
              Cancel
            </Button>
            {editing && (
              <Button
                variant="outline"
                onClick={onSaveAsNew}
                disabled={saving || savingNew}
                className="border-secondary text-secondary hover:bg-secondary/10"
              >
                {savingNew && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Save as New Product
              </Button>
            )}
            <Button onClick={onSave} disabled={saving || savingNew}>
              {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {editing ? "Save changes" : "Create product"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
