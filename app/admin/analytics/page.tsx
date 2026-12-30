"use client";

import { useEffect, useState } from "react";
import {
  ClipboardList,
  Loader2,
  Package,
  Tag,
  TriangleAlert,
  Users,
} from "lucide-react";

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

const STATUS_LABEL: Record<string, string> = {
  New: "New",
  InReview: "In Review",
  Quoted: "Quoted",
  Closed: "Closed",
};

const STATUS_COLOR: Record<string, string> = {
  New: "bg-secondary",
  InReview: "bg-warning",
  Quoted: "bg-success",
  Closed: "bg-muted-foreground",
};

function Metric({
  icon: Icon,
  label,
  value,
  hint,
}: {
  icon: typeof Package;
  label: string;
  value: number;
  hint?: string;
}) {
  return (
    <div className="card-surface p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[12px] font-semibold uppercase tracking-[0.12em] text-faint">
            {label}
          </p>
          <p className="mt-2 font-display text-3xl font-bold text-primary">{value}</p>
          {hint && <p className="mt-1 text-[12px] text-faint">{hint}</p>}
        </div>
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-md bg-accent text-secondary">
          <Icon className="h-5 w-5" aria-hidden="true" />
        </span>
      </div>
    </div>
  );
}

export default function AdminAnalytics() {
  const [stats, setStats] = useState<Analytics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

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
          setError(e instanceof Error ? e.message : "Could not load analytics.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  if (loading) {
    return (
      <div className="card-surface flex items-center justify-center gap-2.5 p-16 text-sm text-faint">
        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
        Loading analytics…
      </div>
    );
  }

  if (error || !stats) {
    return (
      <div
        role="alert"
        className="flex gap-2.5 rounded-md border border-warning/30 bg-warning/[0.07] p-4"
      >
        <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0 text-warning" aria-hidden="true" />
        <div className="text-[13px] leading-relaxed text-foreground">
          <p className="font-semibold">Analytics unavailable</p>
          <p className="mt-0.5 text-subtle">
            {error} Check that <code className="font-mono">DATABASE_URL</code> is set
            and the database is reachable.
          </p>
        </div>
      </div>
    );
  }

  const quoteTotal = stats.quotesByStatus.reduce((n, r) => n + r.count, 0) || 1;
  const categoryMax = stats.productsByCategory[0]?.count || 1;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-bold text-primary">Analytics</h2>
        <p className="mt-1.5 text-[14px] text-subtle">
          Catalogue and quotation figures, counted directly from the database.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Metric
          icon={ClipboardList}
          label="Quote requests"
          value={stats.totalQuotes}
          hint={`${stats.recentQuotes} in the last 30 days`}
        />
        <Metric
          icon={Package}
          label="Products"
          value={stats.totalProducts}
          hint={`${stats.activeProducts} visible on the website`}
        />
        <Metric icon={Tag} label="Categories" value={stats.totalCategories} />
        <Metric icon={Users} label="Users" value={stats.totalUsers} />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <section className="card-surface p-6">
          <h3 className="font-display text-lg font-bold text-primary">
            Quote requests by status
          </h3>
          {stats.quotesByStatus.length === 0 ? (
            <p className="mt-5 text-[14px] text-faint">No quote requests yet.</p>
          ) : (
            <ul className="mt-5 space-y-4">
              {stats.quotesByStatus.map((row) => (
                <li key={row.status}>
                  <div className="flex items-baseline justify-between gap-3 text-[13px]">
                    <span className="text-foreground">
                      {STATUS_LABEL[row.status] ?? row.status}
                    </span>
                    <span className="font-semibold text-primary">{row.count}</span>
                  </div>
                  <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-muted">
                    <div
                      className={`h-full rounded-full ${STATUS_COLOR[row.status] ?? "bg-secondary"}`}
                      style={{
                        width: `${Math.max(4, (row.count / quoteTotal) * 100)}%`,
                      }}
                    />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="card-surface p-6">
          <h3 className="font-display text-lg font-bold text-primary">
            Products by category
          </h3>
          {stats.productsByCategory.length === 0 ? (
            <p className="mt-5 text-[14px] text-faint">
              No products in the database yet.
            </p>
          ) : (
            <ul className="scrollbar-slim mt-5 max-h-80 space-y-3.5 overflow-y-auto pr-1">
              {stats.productsByCategory.map((row) => (
                <li key={row.category}>
                  <div className="flex items-baseline justify-between gap-3 text-[13px]">
                    <span className="min-w-0 truncate text-foreground">
                      {row.category}
                    </span>
                    <span className="shrink-0 font-semibold text-primary">
                      {row.count}
                    </span>
                  </div>
                  <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-muted">
                    <div
                      className="h-full rounded-full bg-gradient-accent"
                      style={{
                        width: `${Math.max(4, (row.count / categoryMax) * 100)}%`,
                      }}
                    />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
