"use client";

import { useEffect, useState, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Pencil, Trash2, Plus, Search, RefreshCw, Loader2, ImageIcon } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import ImageUpload from "@/components/ui/image-upload";
import { ICON_NAMES } from "@/components/site/Icon";

type Category = {
  id: string;
  name: string;
  slug?: string | null;
  description: string;
  icon?: string;
  image?: string | null;
  imageAlt?: string | null;
  subcategories?: string[];
  group?: string;
  order?: number;
  createdAt?: string;
};

const emptyForm = () => ({
  name: "",
  slug: "",
  description: "",
  icon: "FlaskConical",
  image: "",
  imageAlt: "",
  /** Edited as one-per-line text, stored as an array. */
  subcategories: "",
  group: "equipment",
  order: 0,
});

export default function AdminCategories() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Category | null>(null);
  const [form, setForm] = useState(emptyForm());
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/categories?fresh=1", { cache: "no-store" });
      const data = await res.json();
      setCategories(Array.isArray(data) ? data : []);
    } catch (e) {
      toast({ title: "Failed to load categories", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const filtered = categories.filter((c) =>
    c.name.toLowerCase().includes(q.toLowerCase()) ||
    c.description.toLowerCase().includes(q.toLowerCase())
  );

  const openCreate = () => { setEditing(null); setForm(emptyForm()); setOpen(true); };
  const openEdit = (c: Category) => {
    setEditing(c);
    setForm({
      name: c.name,
      slug: c.slug ?? "",
      description: c.description,
      icon: c.icon ?? "FlaskConical",
      image: c.image || "",
      imageAlt: c.imageAlt ?? "",
      subcategories: (c.subcategories ?? []).join("\n"),
      group: c.group ?? "equipment",
      order: c.order ?? 0,
    });
    setOpen(true);
  };

  const onSave = async () => {
    if (!form.name) return;
    setSaving(true);
    try {
      const payload = {
        name: form.name,
        slug: form.slug.trim() || undefined,
        description: form.description,
        icon: form.icon,
        image: form.image || null,
        imageAlt: form.imageAlt.trim() || null,
        subcategories: form.subcategories
          .split(/\r?\n/)
          .map((v) => v.trim())
          .filter(Boolean),
        group: form.group,
        order: Number(form.order) || 0,
      };

      if (editing) {
        const res = await fetch(`/api/categories/${editing.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        if (!res.ok) throw new Error((await res.json()).error);
        toast({ title: "Category updated" });
      } else {
        const res = await fetch("/api/categories", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        if (!res.ok) throw new Error((await res.json()).error);
        toast({ title: "Category added" });
      }
      setOpen(false);
      load();
    } catch (e: any) {
      toast({ title: "Error", description: e.message, variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  const onDelete = async (id: string) => {
    if (!confirm("Delete this category?")) return;
    try {
      const res = await fetch(`/api/categories/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error((await res.json()).error);
      toast({ title: "Category deleted" });
      load();
    } catch (e: any) {
      toast({ title: "Error", description: e.message, variant: "destructive" });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
        <div>
          <div className="chip mb-2">Catalogue</div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-faint">Category Management</h1>
          <p className="text-sm text-muted-foreground mt-1">{categories.length} categories in database</p>
        </div>
        <div className="flex gap-2">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search..." className="pl-9 w-56" />
          </div>
          <Button variant="outline" size="icon" onClick={load} title="Refresh" disabled={loading}>
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
          </Button>
          <Button variant="hero" onClick={openCreate}><Plus /> Add category</Button>
        </div>
      </div>

      <div className="glass-card overflow-hidden">
        <div className="overflow-x-auto scrollbar-hide">
          <table className="w-full text-sm">
            <thead className="bg-muted/30 border-b border-border">
              <tr className="text-left text-[10px] font-mono uppercase tracking-wider text-muted-foreground">
                <th className="px-5 py-3">Image</th>
                <th className="px-5 py-3">Name</th>
                <th className="px-5 py-3">Description</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={4} className="px-5 py-12 text-center"><Loader2 className="w-6 h-6 animate-spin text-primary mx-auto" /></td></tr>
              ) : filtered.length === 0 ? (
                <tr><td colSpan={4} className="px-5 py-10 text-center text-muted-foreground">No categories found.</td></tr>
              ) : filtered.map((c) => (
                <tr key={c.id} className="border-b border-border/40 hover:bg-muted/20 transition">
                  <td className="px-5 py-3">
                    {c.image ? (
                      <img src={c.image} alt={c.name} className="w-12 h-12 rounded-lg object-cover border border-border" />
                    ) : (
                      <div className="w-12 h-12 rounded-lg bg-muted flex items-center justify-center border border-border">
                        <ImageIcon className="w-5 h-5 text-muted-foreground" />
                      </div>
                    )}
                  </td>
                  <td className="px-5 py-3 font-medium text-faint">
                    {c.name}
                    <div className="text-[10px] font-mono text-muted-foreground">{c.id.slice(-8)}</div>
                  </td>
                  <td className="px-5 py-3 text-muted-foreground text-sm">{c.description}</td>
                  <td className="px-5 py-3 text-right">
                    <div className="inline-flex gap-1">
                      <button className="p-2 rounded-md hover:bg-muted transition text-faint" onClick={() => openEdit(c)}><Pencil className="w-3.5 h-3.5" /></button>
                      <button className="p-2 rounded-md hover:bg-destructive/10 hover:text-destructive transition text-faint" onClick={() => onDelete(c.id)}><Trash2 className="w-3.5 h-3.5" /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Dialog open={open} onOpenChange={(v) => { setOpen(v); if (!v) setEditing(null); }}>
        <DialogContent className="bg-card border-border">
          <DialogHeader><DialogTitle>{editing ? "Edit category" : "Add category"}</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="c-name">Name</Label>
              <Input
                id="c-name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="mt-1.5"
                placeholder="e.g. Laboratory Glassware & Labware"
              />
            </div>
            <div>
              <Label htmlFor="c-slug">
                URL slug{" "}
                <span className="font-normal text-faint">
                  (leave blank to generate from the name)
                </span>
              </Label>
              <Input
                id="c-slug"
                value={form.slug}
                onChange={(e) => setForm({ ...form, slug: e.target.value })}
                className="mt-1.5"
                placeholder="laboratory-glassware-labware"
              />
            </div>
            <div>
              <Label htmlFor="c-icon">Icon</Label>
              <select
                id="c-icon"
                value={form.icon}
                onChange={(e) => setForm({ ...form, icon: e.target.value })}
                className="mt-1.5 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              >
                {ICON_NAMES.map((name) => (
                  <option key={name} value={name}>
                    {name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <Label>Description</Label>
              <textarea
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                rows={3}
                className="mt-1.5 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring resize-none"
                placeholder="Category description..."
              />
            </div>
            <ImageUpload
              value={form.image}
              onChange={(url) => setForm({ ...form, image: url })}
              folder="sohail-chemical/categories"
              label="Category image"
            />
            <div>
              <Label htmlFor="c-image-alt">
                Image alt text{" "}
                <span className="font-normal text-faint">
                  (describes the photograph for screen readers and search engines)
                </span>
              </Label>
              <Input
                id="c-image-alt"
                value={form.imageAlt}
                onChange={(e) => setForm({ ...form, imageAlt: e.target.value })}
                className="mt-1.5"
                placeholder="e.g. Laboratory borosilicate glassware on a bench"
              />
            </div>
            <div>
              <Label htmlFor="c-subcategories">
                Subcategories{" "}
                <span className="font-normal text-faint">(one per line)</span>
              </Label>
              <textarea
                id="c-subcategories"
                value={form.subcategories}
                onChange={(e) =>
                  setForm({ ...form, subcategories: e.target.value })
                }
                rows={4}
                className="mt-1.5 w-full resize-y rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                placeholder={"Borosilicate Glassware\nJoints, Adapters & Condensers"}
              />
              <p className="mt-1 text-xs text-muted-foreground">
                These appear as options when editing a product in this category.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="c-group">Group</Label>
                <select
                  id="c-group"
                  value={form.group}
                  onChange={(e) => setForm({ ...form, group: e.target.value })}
                  className="mt-1.5 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                >
                  <option value="equipment">Equipment &amp; labware</option>
                  <option value="chemical">Chemical range</option>
                </select>
              </div>
              <div>
                <Label htmlFor="c-order">Sort order</Label>
                <Input
                  id="c-order"
                  type="number"
                  value={form.order}
                  onChange={(e) =>
                    setForm({ ...form, order: Number(e.target.value) || 0 })
                  }
                  className="mt-1.5"
                />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button variant="hero" onClick={onSave} disabled={saving || !form.name}>
              {saving ? "Saving..." : "Save"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
