"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  ReactNode,
  useCallback,
} from "react";

// ── Types ──────────────────────────────────────────────────────────────────

export type { Availability } from "@/lib/product-meta";
import type { Availability } from "@/lib/product-meta";

/**
 * A catalogue product. Every technical field is optional — the product page
 * hides what is not supplied rather than showing placeholder content.
 */
export type ProductImage = {
  url: string;
  alt?: string | null;
  order?: number;
};

export type Product = {
  id: string;
  name: string;
  slug?: string | null;
  category: string;
  subcategory?: string | null;
  shortDesc: string;
  description: string;

  /** Manufacturer's model / catalogue number. */
  model?: string | null;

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
  availability?: Availability;

  /** Display price string — e.g. "PKR 1,200" or "USD 45 / 500 ml". Optional; hidden when empty. */
  price?: string | null;

  datasheetUrl?: string | null;
  msdsUrl?: string | null;
  coaAvailable?: boolean;

  specs?: { label: string; value: string }[];

  icon?: string;
  image?: string | null;
  imageAlt?: string | null;
  gallery?: ProductImage[];
  featured?: boolean;
  active?: boolean;
  order?: number;
  packaging?: string | null;
  unit?: string | null;
  sourcePage?: number | null;
};

export type Category = {
  id: string;
  name: string;
  slug?: string | null;
  description: string;
  icon?: string;
  image?: string | null;
  imageAlt?: string | null;
  subcategories?: string[];
  group?: string;
  featured?: boolean;
  order?: number;
};

export type User = {
  id: string;
  name: string;
  email: string;
  role: "Admin" | "Operator" | "Viewer";
  status: "Active" | "Suspended";
  lastActive: string;
};

export type SocialLink = {
  id: string;
  platform: string;
  url: string;
  icon: string;
  label: string;
  active: boolean;
  order: number;
};

export type QuoteStatus = "New" | "InReview" | "Quoted" | "Closed";

export type QuoteItem = {
  productId?: string | null;
  name: string;
  category?: string | null;
  /** Manufacturer's model / catalogue number. */
  model?: string;
  qty: number;
  packSize?: string;
  grade?: string;
  notes?: string;
};

export type QuoteRequest = {
  id: string;
  reference: string;
  name: string;
  company?: string | null;
  email: string;
  phone: string;
  city?: string | null;
  address?: string | null;
  preferredContact: "Email" | "Phone" | "WhatsApp";
  message?: string | null;
  items: QuoteItem[];
  status: QuoteStatus;
  adminNote?: string | null;
  createdAt: string;
};

/** Payload sent when submitting the Quote Cart. */
export type QuoteSubmission = {
  name: string;
  company?: string;
  email: string;
  phone: string;
  city?: string;
  address?: string;
  preferredContact: "Email" | "Phone" | "WhatsApp";
  message?: string;
  items: QuoteItem[];
  /** Honeypot — must stay empty. */
  website?: string;
};

// ── API helpers ────────────────────────────────────────────────────────────
async function apiFetch<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    ...options,
    headers: { "Content-Type": "application/json", ...options?.headers },
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error((err as any).error ?? `Request failed: ${res.status}`);
  }
  return res.json();
}

// ── Context ────────────────────────────────────────────────────────────────
type AppState = {
  products: Product[];
  categories: Category[];
  users: User[];
  socialLinks: SocialLink[];
  quotes: QuoteRequest[];
  quoteCart: QuoteItem[];
  loading: boolean;
  /** True once the quote cart has been restored from localStorage. */
  quoteCartReady: boolean;

  // Loaders
  loadProducts: () => Promise<void>;
  loadCategories: () => Promise<void>;
  loadUsers: () => Promise<void>;
  loadSocialLinks: () => Promise<void>;
  loadQuotes: () => Promise<void>;

  // Products
  addProduct: (p: Omit<Product, "id">) => Promise<void>;
  updateProduct: (p: Product) => Promise<void>;
  deleteProduct: (id: string) => Promise<void>;

  // Categories
  addCategory: (c: Omit<Category, "id">) => Promise<void>;
  updateCategory: (c: Category) => Promise<void>;
  deleteCategory: (id: string) => Promise<void>;

  // Users
  addUser: (u: {
    name: string;
    email: string;
    password: string;
    role: User["role"];
  }) => Promise<void>;
  updateUser: (
    id: string,
    data: Partial<User & { password: string }>,
  ) => Promise<void>;
  deleteUser: (id: string) => Promise<void>;

  // Social links
  addSocialLink: (l: Omit<SocialLink, "id">) => Promise<void>;
  updateSocialLink: (l: SocialLink) => Promise<void>;
  deleteSocialLink: (id: string) => Promise<void>;

  // Quote cart (client-side)
  addToQuote: (item: QuoteItem) => void;
  removeFromQuote: (index: number) => void;
  updateQuoteItem: (index: number, patch: Partial<QuoteItem>) => void;
  clearQuoteCart: () => void;
  isInQuoteCart: (productId: string) => boolean;
  quoteCount: number;

  // Quote requests
  submitQuote: (data: QuoteSubmission) => Promise<QuoteRequest>;
  updateQuoteStatus: (
    id: string,
    data: { status?: QuoteStatus; adminNote?: string },
  ) => Promise<void>;
};

const AppContext = createContext<AppState | null>(null);

const QUOTE_KEY = "scss.quote-cart.v1";

function readQuoteCart(): QuoteItem[] {
  try {
    const raw =
      typeof window !== "undefined" ? localStorage.getItem(QUOTE_KEY) : null;
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function AppStoreProvider({ children }: { children: ReactNode }) {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [socialLinks, setSocialLinks] = useState<SocialLink[]>([]);
  const [quotes, setQuotes] = useState<QuoteRequest[]>([]);
  const [quoteCart, setQuoteCart] = useState<QuoteItem[]>([]);
  const [quoteCartReady, setQuoteCartReady] = useState(false);
  const [loading, setLoading] = useState(false);

  // Restore the quote cart on mount, then persist on every change.
  useEffect(() => {
    setQuoteCart(readQuoteCart());
    setQuoteCartReady(true);
  }, []);

  useEffect(() => {
    if (!quoteCartReady) return;
    try {
      localStorage.setItem(QUOTE_KEY, JSON.stringify(quoteCart));
    } catch {
      /* storage unavailable (private mode) — cart stays in memory */
    }
  }, [quoteCart, quoteCartReady]);

  // ── Loaders ──
  const loadProducts = useCallback(async () => {
    setLoading(true);
    try {
      setProducts(await apiFetch<Product[]>("/api/products"));
    } catch {
      /* keep whatever we already have */
    } finally {
      setLoading(false);
    }
  }, []);

  const loadCategories = useCallback(async () => {
    try {
      setCategories(await apiFetch<Category[]>("/api/categories"));
    } catch {
      /* ignore */
    }
  }, []);

  const loadUsers = useCallback(async () => {
    try {
      setUsers(await apiFetch<User[]>("/api/users"));
    } catch {
      /* ignore */
    }
  }, []);

  const loadSocialLinks = useCallback(async () => {
    try {
      setSocialLinks(await apiFetch<SocialLink[]>("/api/social-links"));
    } catch {
      /* ignore */
    }
  }, []);

  const loadQuotes = useCallback(async () => {
    try {
      const res = await apiFetch<{ quotes: QuoteRequest[]; total: number } | QuoteRequest[]>("/api/quotes");
      // Handle both old array shape and new paginated shape
      const list = Array.isArray(res) ? res : (res as { quotes: QuoteRequest[] }).quotes;
      setQuotes(list);
    } catch {
      /* ignore */
    }
  }, []);

  // Products and categories are server-rendered via ISR on public pages and
  // fetched on demand in admin views — do not fire global API calls on mount.

  // ── Products ──
  const addProduct = useCallback(async (p: Omit<Product, "id">) => {
    const created = await apiFetch<Product>("/api/products", {
      method: "POST",
      body: JSON.stringify(p),
    });
    setProducts((s) => [created, ...s]);
  }, []);

  const updateProduct = useCallback(async (p: Product) => {
    const updated = await apiFetch<Product>(`/api/products/${p.id}`, {
      method: "PUT",
      body: JSON.stringify(p),
    });
    setProducts((s) => s.map((x) => (x.id === p.id ? updated : x)));
  }, []);

  const deleteProduct = useCallback(async (id: string) => {
    await apiFetch(`/api/products/${id}`, { method: "DELETE" });
    setProducts((s) => s.filter((x) => x.id !== id));
  }, []);

  // ── Categories ──
  const addCategory = useCallback(async (c: Omit<Category, "id">) => {
    const created = await apiFetch<Category>("/api/categories", {
      method: "POST",
      body: JSON.stringify(c),
    });
    setCategories((s) => [...s, created]);
  }, []);

  const updateCategory = useCallback(async (c: Category) => {
    const updated = await apiFetch<Category>(`/api/categories/${c.id}`, {
      method: "PUT",
      body: JSON.stringify(c),
    });
    setCategories((s) => s.map((x) => (x.id === c.id ? updated : x)));
  }, []);

  const deleteCategory = useCallback(async (id: string) => {
    await apiFetch(`/api/categories/${id}`, { method: "DELETE" });
    setCategories((s) => s.filter((x) => x.id !== id));
  }, []);

  // ── Users ──
  const addUser = useCallback(
    async (u: {
      name: string;
      email: string;
      password: string;
      role: User["role"];
    }) => {
      const created = await apiFetch<User>("/api/users", {
        method: "POST",
        body: JSON.stringify(u),
      });
      setUsers((s) => [created, ...s]);
    },
    [],
  );

  const updateUser = useCallback(
    async (id: string, data: Partial<User & { password: string }>) => {
      const updated = await apiFetch<User>(`/api/users/${id}`, {
        method: "PUT",
        body: JSON.stringify(data),
      });
      setUsers((s) => s.map((x) => (x.id === id ? { ...x, ...updated } : x)));
    },
    [],
  );

  const deleteUser = useCallback(async (id: string) => {
    await apiFetch(`/api/users/${id}`, { method: "DELETE" });
    setUsers((s) => s.filter((x) => x.id !== id));
  }, []);

  // ── Social links ──
  const addSocialLink = useCallback(async (l: Omit<SocialLink, "id">) => {
    const created = await apiFetch<SocialLink>("/api/social-links", {
      method: "POST",
      body: JSON.stringify(l),
    });
    setSocialLinks((s) => [...s, created]);
  }, []);

  const updateSocialLink = useCallback(async (l: SocialLink) => {
    const updated = await apiFetch<SocialLink>(`/api/social-links/${l.id}`, {
      method: "PUT",
      body: JSON.stringify(l),
    });
    setSocialLinks((s) => s.map((x) => (x.id === l.id ? updated : x)));
  }, []);

  const deleteSocialLink = useCallback(async (id: string) => {
    await apiFetch(`/api/social-links/${id}`, { method: "DELETE" });
    setSocialLinks((s) => s.filter((x) => x.id !== id));
  }, []);

  // ── Quote cart ──
  const addToQuote = useCallback((item: QuoteItem) => {
    setQuoteCart((c) => {
      // Same product with the same pack size / grade merges by quantity.
      const i = c.findIndex(
        (x) =>
          !!item.productId &&
          x.productId === item.productId &&
          (x.packSize ?? "") === (item.packSize ?? "") &&
          (x.grade ?? "") === (item.grade ?? ""),
      );
      if (i >= 0) {
        const next = [...c];
        next[i] = { ...next[i], qty: next[i].qty + (item.qty || 1) };
        return next;
      }
      return [...c, { ...item, qty: item.qty || 1 }];
    });
  }, []);

  const removeFromQuote = useCallback((index: number) => {
    setQuoteCart((c) => c.filter((_, i) => i !== index));
  }, []);

  const updateQuoteItem = useCallback(
    (index: number, patch: Partial<QuoteItem>) => {
      setQuoteCart((c) =>
        c.map((item, i) =>
          i === index
            ? {
                ...item,
                ...patch,
                qty: Math.max(1, patch.qty ?? item.qty),
              }
            : item,
        ),
      );
    },
    [],
  );

  const clearQuoteCart = useCallback(() => setQuoteCart([]), []);

  const isInQuoteCart = useCallback(
    (productId: string) => quoteCart.some((i) => i.productId === productId),
    [quoteCart],
  );

  const quoteCount = useMemo(() => quoteCart.length, [quoteCart]);

  // ── Quote requests ──
  const submitQuote = useCallback(async (data: QuoteSubmission) => {
    const created = await apiFetch<QuoteRequest>("/api/quotes", {
      method: "POST",
      body: JSON.stringify(data),
    });
    return created;
  }, []);

  const updateQuoteStatus = useCallback(
    async (id: string, data: { status?: QuoteStatus; adminNote?: string }) => {
      const updated = await apiFetch<QuoteRequest>(`/api/quotes/${id}`, {
        method: "PUT",
        body: JSON.stringify(data),
      });
      setQuotes((s) => s.map((q) => (q.id === id ? { ...q, ...updated } : q)));
    },
    [],
  );

  const value = useMemo<AppState>(
    () => ({
      products,
      categories,
      users,
      socialLinks,
      quotes,
      quoteCart,
      quoteCartReady,
      loading,
      loadProducts,
      loadCategories,
      loadUsers,
      loadSocialLinks,
      loadQuotes,
      addProduct,
      updateProduct,
      deleteProduct,
      addCategory,
      updateCategory,
      deleteCategory,
      addUser,
      updateUser,
      deleteUser,
      addSocialLink,
      updateSocialLink,
      deleteSocialLink,
      addToQuote,
      removeFromQuote,
      updateQuoteItem,
      clearQuoteCart,
      isInQuoteCart,
      quoteCount,
      submitQuote,
      updateQuoteStatus,
    }),
    [
      products,
      categories,
      users,
      socialLinks,
      quotes,
      quoteCart,
      quoteCartReady,
      loading,
      loadProducts,
      loadCategories,
      loadUsers,
      loadSocialLinks,
      loadQuotes,
      addProduct,
      updateProduct,
      deleteProduct,
      addCategory,
      updateCategory,
      deleteCategory,
      addUser,
      updateUser,
      deleteUser,
      addSocialLink,
      updateSocialLink,
      deleteSocialLink,
      addToQuote,
      removeFromQuote,
      updateQuoteItem,
      clearQuoteCart,
      isInQuoteCart,
      quoteCount,
      submitQuote,
      updateQuoteStatus,
    ],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useAppStore() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useAppStore must be used within AppStoreProvider");
  return ctx;
}
