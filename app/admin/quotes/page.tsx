"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Building2,
  ChevronDown,
  ClipboardList,
  Loader2,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Search,
  TriangleAlert,
} from "lucide-react";

import { useAppStore, type QuoteRequest, type QuoteStatus } from "@/store/AppStore";
import { useToast } from "@/hooks/use-toast";

const STATUSES: { value: QuoteStatus; label: string; className: string }[] = [
  { value: "New", label: "New", className: "bg-secondary/12 text-secondary" },
  { value: "InReview", label: "In Review", className: "bg-warning/12 text-warning" },
  { value: "Quoted", label: "Quoted", className: "bg-success/12 text-success" },
  { value: "Closed", label: "Closed", className: "bg-muted text-muted-foreground" },
];

const styleFor = (status: string) =>
  STATUSES.find((s) => s.value === status)?.className ?? STATUSES[3].className;

const labelFor = (status: string) =>
  STATUSES.find((s) => s.value === status)?.label ?? status;

function formatDate(value: string) {
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function QuoteRow({ quote }: { quote: QuoteRequest }) {
  const { updateQuoteStatus } = useAppStore();
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [note, setNote] = useState(quote.adminNote ?? "");
  const [saving, setSaving] = useState(false);

  const changeStatus = async (status: QuoteStatus) => {
    setSaving(true);
    try {
      await updateQuoteStatus(quote.id, { status });
      toast({ title: `Marked as ${labelFor(status)}`, description: quote.reference });
    } catch (e) {
      toast({
        title: "Could not update status",
        description: e instanceof Error ? e.message : "Please try again.",
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  };

  const saveNote = async () => {
    setSaving(true);
    try {
      await updateQuoteStatus(quote.id, { adminNote: note });
      toast({ title: "Note saved", description: quote.reference });
    } catch (e) {
      toast({
        title: "Could not save note",
        description: e instanceof Error ? e.message : "Please try again.",
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  };

  const whatsappNumber = quote.phone.replace(/[^0-9]/g, "");

  return (
    <li className="card-surface overflow-hidden">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="flex w-full items-start gap-4 p-5 text-left transition-colors hover:bg-accent/40"
      >
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="font-mono text-[12px] font-semibold text-secondary">
              {quote.reference}
            </span>
            <span
              className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${styleFor(quote.status)}`}
            >
              {labelFor(quote.status)}
            </span>
            <span className="text-[12px] text-faint">
              {formatDate(quote.createdAt)}
            </span>
          </div>

          <div className="mt-1.5 truncate text-[15px] font-semibold text-primary">
            {quote.name}
            {quote.company && (
              <span className="font-normal text-faint"> · {quote.company}</span>
            )}
          </div>

          <div className="mt-1 text-[13px] text-subtle">
            {quote.items.length === 0
              ? "Message only"
              : `${quote.items.length} ${quote.items.length === 1 ? "item" : "items"}`}
            {" · "}
            {quote.email}
          </div>
        </div>

        <ChevronDown
          className={`mt-1 h-4 w-4 shrink-0 text-faint transition-transform ${open ? "rotate-180" : ""}`}
          aria-hidden="true"
        />
      </button>

      {open && (
        <div className="border-t border-border bg-surface-subtle p-5">
          <div className="grid gap-6 lg:grid-cols-[1fr_300px]">
            {/* Items */}
            <div className="min-w-0">
              <h3 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-secondary">
                Requested products
              </h3>

              {quote.items.length === 0 ? (
                <p className="mt-3 text-[13.5px] text-faint">
                  No catalogue items — see the message below.
                </p>
              ) : (
                <div className="mt-3 overflow-x-auto">
                  <table className="w-full min-w-[520px] text-left">
                    <thead>
                      <tr className="border-b-2 border-primary/20">
                        <th className="pb-2 text-[11px] font-semibold uppercase tracking-wide text-faint">
                          Product
                        </th>
                        <th className="pb-2 text-[11px] font-semibold uppercase tracking-wide text-faint">
                          Model
                        </th>
                        <th className="pb-2 text-[11px] font-semibold uppercase tracking-wide text-faint">
                          Pack size
                        </th>
                        <th className="pb-2 text-[11px] font-semibold uppercase tracking-wide text-faint">
                          Grade
                        </th>
                        <th className="pb-2 text-right text-[11px] font-semibold uppercase tracking-wide text-faint">
                          Qty
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {quote.items.map((item, i) => (
                        <tr key={`${item.name}-${i}`} className="border-b border-border">
                          <td className="py-2.5 pr-3 text-[13.5px]">
                            <span className="font-medium text-foreground">
                              {item.name}
                            </span>
                            {item.category && (
                              <span className="block text-[12px] text-faint">
                                {item.category}
                              </span>
                            )}
                            {item.notes && (
                              <span className="mt-1 block text-[12px] italic text-subtle">
                                “{item.notes}”
                              </span>
                            )}
                          </td>
                          <td className="py-2.5 pr-3 font-mono text-[12.5px] text-subtle">
                            {item.model || "—"}
                          </td>
                          <td className="py-2.5 pr-3 text-[13px] text-subtle">
                            {item.packSize || "—"}
                          </td>
                          <td className="py-2.5 pr-3 text-[13px] text-subtle">
                            {item.grade || "—"}
                          </td>
                          <td className="py-2.5 text-right text-[13.5px] font-semibold text-primary">
                            {item.qty}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {quote.message && (
                <div className="mt-5">
                  <h3 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-secondary">
                    Additional specifications
                  </h3>
                  <p className="mt-2 whitespace-pre-line border-l-2 border-secondary pl-3.5 text-[13.5px] leading-relaxed text-foreground">
                    {quote.message}
                  </p>
                </div>
              )}

              {/* Internal note */}
              <div className="mt-5">
                <label
                  htmlFor={`note-${quote.id}`}
                  className="text-[11px] font-semibold uppercase tracking-[0.14em] text-secondary"
                >
                  Internal note
                </label>
                <textarea
                  id={`note-${quote.id}`}
                  rows={2}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Quotation sent, follow-up date, supplier reference…"
                  className="mt-2 w-full resize-y rounded-md border border-border bg-white px-3 py-2.5 text-[13.5px] placeholder:text-faint focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                />
                <button
                  type="button"
                  onClick={saveNote}
                  disabled={saving || note === (quote.adminNote ?? "")}
                  className="mt-2 rounded-md border border-border px-4 py-2 text-[12.5px] font-semibold text-primary transition-colors hover:border-secondary hover:text-secondary disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Save note
                </button>
              </div>
            </div>

            {/* Contact + status */}
            <aside className="space-y-4">
              <div className="rounded-md border border-border bg-white p-4">
                <h3 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-secondary">
                  Contact
                </h3>
                <ul className="mt-3 space-y-2.5 text-[13px]">
                  <li>
                    <a
                      href={`mailto:${quote.email}?subject=${encodeURIComponent(`Your quote request ${quote.reference}`)}`}
                      className="flex items-start gap-2.5 break-anywhere text-subtle transition-colors hover:text-secondary"
                    >
                      <Mail className="mt-0.5 h-4 w-4 shrink-0 text-secondary" aria-hidden="true" />
                      {quote.email}
                    </a>
                  </li>
                  <li>
                    <a
                      href={`tel:${quote.phone}`}
                      className="flex items-center gap-2.5 text-subtle transition-colors hover:text-secondary"
                    >
                      <Phone className="h-4 w-4 shrink-0 text-secondary" aria-hidden="true" />
                      {quote.phone}
                    </a>
                  </li>
                  {whatsappNumber.length >= 7 && (
                    <li>
                      <a
                        href={`https://wa.me/${whatsappNumber}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-2.5 text-subtle transition-colors hover:text-[#25D366]"
                      >
                        <MessageCircle className="h-4 w-4 shrink-0 text-secondary" aria-hidden="true" />
                        WhatsApp
                      </a>
                    </li>
                  )}
                  {quote.company && (
                    <li className="flex items-start gap-2.5 text-subtle">
                      <Building2 className="mt-0.5 h-4 w-4 shrink-0 text-secondary" aria-hidden="true" />
                      {quote.company}
                    </li>
                  )}
                  {(quote.city || quote.address) && (
                    <li className="flex items-start gap-2.5 text-subtle">
                      <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-secondary" aria-hidden="true" />
                      <span>
                        {quote.address}
                        {quote.address && quote.city && <br />}
                        {quote.city}
                      </span>
                    </li>
                  )}
                </ul>
                <p className="mt-3 border-t border-border pt-3 text-[12px] text-faint">
                  Prefers contact by{" "}
                  <span className="font-semibold text-primary">
                    {quote.preferredContact}
                  </span>
                </p>
              </div>

              <div className="rounded-md border border-border bg-white p-4">
                <h3 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-secondary">
                  Status
                </h3>
                <div className="mt-3 grid grid-cols-2 gap-2">
                  {STATUSES.map((s) => (
                    <button
                      key={s.value}
                      type="button"
                      onClick={() => changeStatus(s.value)}
                      disabled={saving || quote.status === s.value}
                      className={`rounded-md px-3 py-2 text-[12px] font-semibold transition-colors ${
                        quote.status === s.value
                          ? "bg-primary text-white"
                          : "border border-border text-subtle hover:border-secondary hover:text-secondary"
                      } disabled:cursor-default`}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
              </div>
            </aside>
          </div>
        </div>
      )}
    </li>
  );
}

export default function AdminQuotesPage() {
  const { quotes, loadQuotes } = useAppStore();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<QuoteStatus | "All">("All");

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch("/api/quotes", { cache: "no-store" });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error ?? "Failed to load quote requests");
        if (!cancelled) await loadQuotes();
      } catch (e) {
        if (!cancelled) {
          setError(e instanceof Error ? e.message : "Could not load quote requests.");
          setLoading(false);
        }
        return;
      }
      if (!cancelled) setLoading(false);
    })();
    return () => {
      cancelled = true;
    };
  }, [loadQuotes]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return quotes.filter((quote) => {
      if (filter !== "All" && quote.status !== filter) return false;
      if (!q) return true;
      return [
        quote.reference,
        quote.name,
        quote.company,
        quote.email,
        quote.phone,
        quote.city,
        ...quote.items.map((i) => i.name),
        ...quote.items.map((i) => i.model ?? ""),
      ]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(q));
    });
  }, [quotes, search, filter]);

  const counts = useMemo(() => {
    const map: Record<string, number> = { All: quotes.length };
    for (const s of STATUSES) {
      map[s.value] = quotes.filter((q) => q.status === s.value).length;
    }
    return map;
  }, [quotes]);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-bold text-primary">
          Quote Requests
        </h2>
        <p className="mt-1.5 text-[14px] text-subtle">
          Every quotation request submitted from the website, with the products,
          quantities and specifications the customer asked for.
        </p>
      </div>

      {error && (
        <div
          role="alert"
          className="flex gap-2.5 rounded-md border border-warning/30 bg-warning/[0.07] p-4"
        >
          <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0 text-warning" aria-hidden="true" />
          <div className="text-[13px] leading-relaxed text-foreground">
            <p className="font-semibold">Quote requests unavailable</p>
            <p className="mt-0.5 text-subtle">
              {error} Check that <code className="font-mono">DATABASE_URL</code> is set
              and the database is reachable.
            </p>
          </div>
        </div>
      )}

      {/* Toolbar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="flex min-w-0 flex-1 items-center gap-2 rounded-md border border-border bg-white px-3.5">
          <Search className="h-4 w-4 shrink-0 text-secondary" aria-hidden="true" />
          <label htmlFor="quote-search" className="sr-only">
            Search quote requests
          </label>
          <input
            id="quote-search"
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by reference, name, company, email or product…"
            className="min-w-0 flex-1 bg-transparent py-2.5 text-sm placeholder:text-faint focus:outline-none"
          />
        </div>

        <div className="scrollbar-hide -mx-1 overflow-x-auto">
          <div className="flex w-max gap-1.5 px-1">
            {(["All", ...STATUSES.map((s) => s.value)] as const).map((value) => (
              <button
                key={value}
                type="button"
                onClick={() => setFilter(value as QuoteStatus | "All")}
                className={`whitespace-nowrap rounded-md px-3.5 py-2.5 text-[12.5px] font-semibold transition-colors ${
                  filter === value
                    ? "bg-primary text-white"
                    : "border border-border bg-white text-subtle hover:border-secondary hover:text-secondary"
                }`}
              >
                {value === "All" ? "All" : labelFor(value)}
                <span className="ml-1.5 opacity-70">{counts[value] ?? 0}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* List */}
      {loading ? (
        <div className="card-surface flex items-center justify-center gap-2.5 p-12 text-sm text-faint">
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          Loading quote requests…
        </div>
      ) : filtered.length === 0 ? (
        <div className="card-surface p-12 text-center">
          <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-accent text-secondary">
            <ClipboardList className="h-7 w-7" aria-hidden="true" />
          </span>
          <h3 className="mt-5 font-display text-lg font-bold text-primary">
            {quotes.length === 0
              ? "No quote requests yet"
              : "No requests match your filters"}
          </h3>
          <p className="mx-auto mt-2 max-w-md text-[14px] leading-relaxed text-subtle">
            {quotes.length === 0
              ? "Requests submitted through the website's Quote Basket will appear here, and a notification email is sent to your inbox."
              : "Try a different search term or status filter."}
          </p>
        </div>
      ) : (
        <ul className="space-y-3">
          {filtered.map((q) => (
            <QuoteRow key={q.id} quote={q} />
          ))}
        </ul>
      )}
    </div>
  );
}
