"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { signOut, useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import {
  ClipboardList,
  Clock,
  CheckCircle2,
  FileSearch,
  Loader2,
  LogOut,
  TriangleAlert,
  XCircle,
} from "lucide-react";

import type { QuoteRequest } from "@/store/AppStore";

const STATUS = {
  New: { icon: Clock, className: "bg-secondary/12 text-secondary", label: "New" },
  InReview: { icon: FileSearch, className: "bg-warning/12 text-warning", label: "In Review" },
  Quoted: { icon: CheckCircle2, className: "bg-success/12 text-success", label: "Quoted" },
  Closed: { icon: XCircle, className: "bg-muted text-muted-foreground", label: "Closed" },
} as const;

function formatDate(value: string) {
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString("en-GB", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export default function ProfilePage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [quotes, setQuotes] = useState<QuoteRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login?callbackUrl=/profile");
      return;
    }
    const role = (session?.user as { role?: string } | undefined)?.role;
    if (role === "Admin" || role === "Operator") {
      router.push("/admin");
    }
  }, [status, session, router]);

  useEffect(() => {
    if (!session?.user) return;
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch("/api/quotes/mine", { cache: "no-store" });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error ?? "Failed to load quote requests");
        if (!cancelled) setQuotes(Array.isArray(data) ? data : []);
      } catch (e) {
        if (!cancelled) {
          setError(
            e instanceof Error ? e.message : "Could not load your quote requests.",
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [session]);

  if (status === "loading" || !session) {
    return (
      <div className="grid min-h-[60vh] place-items-center">
        <Loader2 className="h-7 w-7 animate-spin text-secondary" aria-hidden="true" />
      </div>
    );
  }

  const initials =
    session.user?.name
      ?.split(" ")
      .map((n) => n[0])
      .join("")
      .slice(0, 2)
      .toUpperCase() ?? "SC";

  const counts = {
    total: quotes.length,
    open: quotes.filter((q) => q.status === "New" || q.status === "InReview").length,
    quoted: quotes.filter((q) => q.status === "Quoted").length,
  };

  return (
    <div className="bg-background py-10 lg:py-14">
      <div className="container max-w-5xl">
        {/* Header */}
        <div className="card-surface flex flex-col gap-5 p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
          <div className="flex items-center gap-4">
            <span className="grid h-14 w-14 shrink-0 place-items-center rounded-full bg-gradient-primary text-lg font-bold text-white">
              {initials}
            </span>
            <div className="min-w-0">
              <h1 className="font-display text-xl font-bold text-primary">
                {session.user?.name}
              </h1>
              <p className="mt-0.5 break-anywhere text-[13.5px] text-subtle">
                {session.user?.email}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => signOut({ callbackUrl: "/" })}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-md border border-border px-5 py-2.5 text-[13px] font-semibold text-primary transition-colors hover:border-destructive hover:text-destructive"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            Sign out
          </button>
        </div>

        {/* Counts */}
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          {[
            { label: "Quote requests", value: counts.total },
            { label: "Awaiting response", value: counts.open },
            { label: "Quoted", value: counts.quoted },
          ].map((s) => (
            <div key={s.label} className="card-surface p-5">
              <p className="text-[12px] font-semibold uppercase tracking-[0.12em] text-faint">
                {s.label}
              </p>
              <p className="mt-2 font-display text-2xl font-bold text-primary">
                {s.value}
              </p>
            </div>
          ))}
        </div>

        {/* Quote requests */}
        <div className="mt-8">
          <h2 className="font-display text-xl font-bold text-primary">
            Your quote requests
          </h2>
          <div className="rule-accent mt-3" />

          {error && (
            <div
              role="alert"
              className="mt-5 flex gap-2.5 rounded-md border border-warning/30 bg-warning/[0.07] p-4"
            >
              <TriangleAlert
                className="mt-0.5 h-4 w-4 shrink-0 text-warning"
                aria-hidden="true"
              />
              <p className="text-[13px] leading-relaxed text-subtle">{error}</p>
            </div>
          )}

          {loading ? (
            <div className="card-surface mt-5 flex items-center justify-center gap-2.5 p-12 text-sm text-faint">
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              Loading your quote requests…
            </div>
          ) : quotes.length === 0 ? (
            <div className="card-surface mt-5 px-6 py-14 text-center">
              <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-accent text-secondary">
                <ClipboardList className="h-7 w-7" aria-hidden="true" />
              </span>
              <h3 className="mt-5 font-display text-lg font-bold text-primary">
                No quote requests yet
              </h3>
              <p className="mx-auto mt-2 max-w-md text-[14px] leading-relaxed text-subtle">
                Browse the catalogue, add what you need to your Quote Basket and send
                us a request. Everything you submit will appear here.
              </p>
              <Link
                href="/products"
                className="mt-6 inline-flex items-center gap-2 rounded-md bg-primary px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-secondary"
              >
                Browse Products
              </Link>
            </div>
          ) : (
            <ul className="mt-5 space-y-3">
              {quotes.map((q) => {
                const meta = STATUS[q.status] ?? STATUS.Closed;
                const StatusIcon = meta.icon;
                return (
                  <li key={q.id} className="card-surface p-5 sm:p-6">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="font-mono text-[12.5px] font-semibold text-secondary">
                          {q.reference}
                        </div>
                        <div className="mt-1 text-[13px] text-faint">
                          Submitted {formatDate(q.createdAt)}
                        </div>
                      </div>
                      <span
                        className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1 text-[11.5px] font-semibold ${meta.className}`}
                      >
                        <StatusIcon className="h-3.5 w-3.5" aria-hidden="true" />
                        {meta.label}
                      </span>
                    </div>

                    {q.items.length > 0 ? (
                      <ul className="mt-4 divide-y divide-border border-t border-border">
                        {q.items.map((item, i) => (
                          <li
                            key={`${item.name}-${i}`}
                            className="flex items-start justify-between gap-4 py-2.5"
                          >
                            <span className="min-w-0">
                              <span className="block text-[14px] font-medium text-foreground">
                                {item.name}
                              </span>
                              <span className="mt-0.5 block text-[12.5px] text-faint">
                                {[item.category, item.packSize, item.grade]
                                  .filter(Boolean)
                                  .join(" · ")}
                              </span>
                            </span>
                            <span className="shrink-0 text-[13.5px] font-semibold text-primary">
                              × {item.qty}
                            </span>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      q.message && (
                        <p className="mt-4 border-t border-border pt-4 text-[13.5px] leading-relaxed text-subtle">
                          {q.message}
                        </p>
                      )
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
