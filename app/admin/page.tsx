"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  ArrowRight,
  ClipboardList,
  Package,
  Tag,
  TriangleAlert,
  Users,
} from "lucide-react";

import { useAppStore, type QuoteRequest } from "@/store/AppStore";

type Analytics = {
  totalProducts: number;
  activeProducts: number;
  totalCategories: number;
  totalUsers: number;
  totalQuotes: number;
  newQuotes: number;
  recentQuotes: number;
  quotesByStatus: { status: string; count: number }[];
  productsByCategory: { category: string; count: number }[];
};

const STATUS_STYLES: Record<string, string> = {
  New: "bg-secondary/12 text-secondary",
  InReview: "bg-warning/12 text-warning",
  Quoted: "bg-success/12 text-success",
  Closed: "bg-muted text-muted-foreground",
};

const STATUS_LABEL: Record<string, string> = {
  New: "New",
  InReview: "In Review",
  Quoted: "Quoted",
  Closed: "Closed",
};

function StatCard({
  icon: Icon,
  label,
  value,
  href,
  hint,
}: {
  icon: typeof Package;
  label: string;
  value: number | string;
  href: string;
  hint?: string;
}) {
  return (
    <Link href={href} className="card-surface card-hover block p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[12px] font-semibold uppercase tracking-[0.12em] text-faint">
            {label}
          </p>
          <p className="mt-2 font-display text-3xl font-bold text-primary">
            {value}
          </p>
          {hint && <p className="mt-1 text-[12px] text-faint">{hint}</p>}
        </div>
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-md bg-accent text-secondary">
          <Icon className="h-5 w-5" aria-hidden="true" />
        </span>
      </div>
    </Link>
  );
}

export default function AdminOverview() {
  const { quotes, loadQuotes } = useAppStore();
  const [stats, setStats] = useState<Analytics | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch("/api/analytics", { cache: "no-store" });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error ?? "Failed to load analytics");
        if (!cancelled) setStats(data);
      } catch (e) {
        if (!cancelled) {
          setError(
            e instanceof Error ? e.message : "Could not load dashboard figures.",
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    loadQuotes();
    return () => {
      cancelled = true;
    };
  }, [loadQuotes]);

  const recent: QuoteRequest[] = quotes.slice(0, 6);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-bold text-primary">Overview</h2>
        <p className="mt-1.5 text-[14px] text-subtle">
          Catalogue and quotation activity for Sohail Chemical &amp; Scientific
          Stores.
        </p>
      </div>

      {error && (
        <div
          role="alert"
          className="flex gap-2.5 rounded-md border border-warning/30 bg-warning/[0.07] p-4"
        >
          <TriangleAlert
            className="mt-0.5 h-4 w-4 shrink-0 text-warning"
            aria-hidden="true"
          />
          <div className="text-[13px] leading-relaxed text-foreground">
            <p className="font-semibold">Dashboard figures unavailable</p>
            <p className="mt-0.5 text-subtle">
              {error} Check that <code className="font-mono">DATABASE_URL</code> is
              set and the database is reachable.
            </p>
          </div>
        </div>
      )}

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {loading ? (
          Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="card-surface animate-pulse p-5" aria-hidden="true">
              <div className="h-2.5 w-24 rounded bg-muted" />
              <div className="mt-3 h-8 w-16 rounded bg-muted" />
            </div>
          ))
        ) : (
          <>
            <StatCard
              icon={ClipboardList}
              label="Quote requests"
              value={stats?.totalQuotes ?? 0}
              href="/admin/quotes"
              hint={`${stats?.newQuotes ?? 0} new · ${stats?.recentQuotes ?? 0} in last 30 days`}
            />
            <StatCard
              icon={Package}
              label="Products"
              value={stats?.totalProducts ?? 0}
              href="/admin/products"
              hint={`${stats?.activeProducts ?? 0} active`}
            />
            <StatCard
              icon={Tag}
              label="Categories"
              value={stats?.totalCategories ?? 0}
              href="/admin/categories"
            />
            <StatCard
              icon={Users}
              label="Users"
              value={stats?.totalUsers ?? 0}
              href="/admin/users"
            />
          </>
        )}
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.4fr_1fr]">
        {/* Recent quote requests */}
        <section className="card-surface p-6">
          <div className="flex items-center justify-between gap-4">
            <h3 className="font-display text-lg font-bold text-primary">
              Recent quote requests
            </h3>
            <Link
              href="/admin/quotes"
              className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-secondary underline-offset-4 hover:underline"
            >
              View all
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>

          {recent.length === 0 ? (
            <p className="mt-6 text-[14px] text-faint">
              No quote requests yet. They will appear here as soon as customers
              submit them from the website.
            </p>
          ) : (
            <ul className="mt-5 divide-y divide-border">
              {recent.map((q) => (
                <li key={q.id} className="py-3.5">
                  <Link
                    href={`/admin/quotes?ref=${encodeURIComponent(q.reference)}`}
                    className="flex items-start justify-between gap-4"
                  >
                    <span className="min-w-0">
                      <span className="block truncate text-[14px] font-semibold text-primary">
                        {q.name}
                        {q.company && (
                          <span className="font-normal text-faint"> · {q.company}</span>
                        )}
                      </span>
                      <span className="mt-0.5 block text-[12.5px] text-faint">
                        {q.reference} ·{" "}
                        {q.items.length === 0
                          ? "Message only"
                          : `${q.items.length} ${q.items.length === 1 ? "item" : "items"}`}
                      </span>
                    </span>
                    <span
                      className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                        STATUS_STYLES[q.status] ?? STATUS_STYLES.Closed
                      }`}
                    >
                      {STATUS_LABEL[q.status] ?? q.status}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Products by category */}
        <section className="card-surface p-6">
          <h3 className="font-display text-lg font-bold text-primary">
            Products by category
          </h3>
          {!stats || stats.productsByCategory.length === 0 ? (
            <p className="mt-6 text-[14px] text-faint">
              No products in the database yet. Run <code className="font-mono">npm run db:seed</code>{" "}
              to load the category structure, then add products.
            </p>
          ) : (
            <ul className="mt-5 space-y-3">
              {stats.productsByCategory.slice(0, 8).map((row) => {
                const max = stats.productsByCategory[0]?.count || 1;
                return (
                  <li key={row.category}>
                    <div className="flex items-baseline justify-between gap-3 text-[13px]">
                      <span className="min-w-0 truncate text-foreground">
                        {row.category}
                      </span>
                      <span className="shrink-0 font-semibold text-primary">
                        {row.count}
                      </span>
                    </div>
                    <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-muted">
                      <div
                        className="h-full rounded-full bg-gradient-accent"
                        style={{ width: `${Math.max(4, (row.count / max) * 100)}%` }}
                      />
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
