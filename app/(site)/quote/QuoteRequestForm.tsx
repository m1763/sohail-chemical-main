"use client";

import Link from "next/link";
import { useState } from "react";
import {
  ArrowRight,
  CheckCircle2,
  ClipboardList,
  Loader2,
  Minus,
  Plus,
  Trash2,
  TriangleAlert,
} from "lucide-react";

import { useAppStore, type QuoteSubmission } from "@/store/AppStore";
import { useSiteSettings } from "@/components/providers/site-settings-provider";
import { buildWhatsappLink } from "@/lib/site-settings-shared";

type Errors = Partial<Record<keyof QuoteSubmission | "form", string>>;

const CONTACT_METHODS = ["Email", "Phone", "WhatsApp"] as const;

function Field({
  id,
  label,
  required,
  error,
  hint,
  children,
}: {
  id: string;
  label: string;
  required?: boolean;
  error?: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label htmlFor={id} className="block text-[13px] font-semibold text-primary">
        {label}
        {required && (
          <span className="ml-0.5 text-destructive" aria-hidden="true">
            *
          </span>
        )}
        {!required && <span className="ml-1 font-normal text-faint">(optional)</span>}
      </label>
      {children}
      {hint && !error && <p className="mt-1 text-[12px] text-faint">{hint}</p>}
      {error && (
        <p id={`${id}-error`} role="alert" className="mt-1 text-[12px] text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}

const inputClass =
  "mt-1.5 w-full rounded-md border border-border bg-white px-3.5 py-2.5 text-sm text-foreground placeholder:text-faint focus:outline-none focus-visible:ring-2 focus-visible:ring-ring";

export default function QuoteRequestForm() {
  const settings = useSiteSettings();
  const {
    quoteCart,
    quoteCartReady,
    updateQuoteItem,
    removeFromQuote,
    clearQuoteCart,
    submitQuote,
  } = useAppStore();

  const [form, setForm] = useState({
    name: "",
    company: "",
    email: "",
    phone: "",
    city: "",
    address: "",
    preferredContact: "Email" as (typeof CONTACT_METHODS)[number],
    message: "",
    website: "", // honeypot
  });
  const [errors, setErrors] = useState<Errors>({});
  const [submitting, setSubmitting] = useState(false);
  const [reference, setReference] = useState<string | null>(null);

  const set = (key: keyof typeof form) => (value: string) => {
    setForm((f) => ({ ...f, [key]: value }));
    setErrors((e) => ({ ...e, [key]: undefined, form: undefined }));
  };

  const validate = () => {
    const next: Errors = {};
    if (form.name.trim().length < 2) next.name = "Please enter your full name.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(form.email.trim())) {
      next.email = "Please enter a valid email address.";
    }
    if (form.phone.trim().length < 7) {
      next.phone = "Please enter a phone or WhatsApp number we can reach you on.";
    }
    if (quoteCart.length === 0 && form.message.trim().length < 5) {
      next.message =
        "Add products to your quote request, or describe what you need here.";
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    if (!validate()) {
      document
        .querySelector<HTMLElement>("[aria-invalid='true']")
        ?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }

    setSubmitting(true);
    setErrors({});
    try {
      const created = await submitQuote({
        ...form,
        company: form.company || undefined,
        city: form.city || undefined,
        address: form.address || undefined,
        message: form.message || undefined,
        items: quoteCart,
      });
      setReference(created.reference);
      clearQuoteCart();
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      setErrors({
        form:
          err instanceof Error
            ? err.message
            : "Something went wrong. Please try again or call us directly.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  /* ── Success ── */
  if (reference) {
    return (
      <div className="container py-14 lg:py-20">
        <div className="card-surface mx-auto max-w-2xl p-8 text-center sm:p-12">
          <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-success/10 text-success">
            <CheckCircle2 className="h-9 w-9" aria-hidden="true" />
          </span>
          <h1 className="mt-6 font-display text-2xl font-bold text-primary">
            Your quote request has been sent
          </h1>
          <p className="mt-3 text-[15px] leading-relaxed text-subtle">
            Thank you for contacting {settings.companyName}. Our team will review your
            requirement and get back to you with a quotation.
          </p>

          <div className="mt-6 inline-flex flex-col items-center rounded-lg bg-accent px-6 py-4">
            <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-secondary">
              Your reference
            </span>
            <span className="mt-1 font-display text-xl font-bold text-primary">
              {reference}
            </span>
          </div>

          <p className="mt-6 text-[13.5px] leading-relaxed text-subtle">
            If your requirement is urgent, call us on{" "}
            {settings.phones.slice(0, 2).map((p, i) => (
              <span key={p.tel}>
                {i > 0 && " or "}
                <a
                  href={`tel:${p.tel}`}
                  className="font-semibold text-secondary underline-offset-4 hover:underline"
                >
                  {p.display}
                </a>
              </span>
            ))}
            .
          </p>

          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link
              href="/products"
              className="inline-flex items-center gap-2 rounded-md bg-primary px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-secondary"
            >
              Continue browsing
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              href="/"
              className="rounded-md border border-border px-6 py-3 text-sm font-semibold text-primary transition-colors hover:border-secondary hover:text-secondary"
            >
              Back to home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  /* ── Loading the stored cart ── */
  if (!quoteCartReady) {
    return (
      <div className="container py-16 text-center">
        <Loader2
          className="mx-auto h-6 w-6 animate-spin text-secondary"
          aria-hidden="true"
        />
        <p className="mt-3 text-sm text-faint">Loading your quote request…</p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="container py-10 lg:py-14">
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_400px] lg:gap-12">
        {/* ── Quote cart items ── */}
        <div className="min-w-0">
          <div className="flex items-center justify-between gap-4">
            <h2 className="font-display text-xl font-bold text-primary">
              Your Quote Basket
              {quoteCart.length > 0 && (
                <span className="ml-2 text-base font-semibold text-faint">
                  ({quoteCart.length})
                </span>
              )}
            </h2>
            {quoteCart.length > 0 && (
              <button
                type="button"
                onClick={clearQuoteCart}
                className="text-[12.5px] font-semibold text-secondary underline-offset-4 hover:underline"
              >
                Clear all
              </button>
            )}
          </div>

          {quoteCart.length === 0 ? (
            <div className="card-surface mt-5 px-6 py-12 text-center">
              <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-accent text-secondary">
                <ClipboardList className="h-7 w-7" aria-hidden="true" />
              </span>
              <h3 className="mt-5 font-display text-lg font-bold text-primary">
                Your quote basket is empty
              </h3>
              <p className="mx-auto mt-2 max-w-md text-[14px] leading-relaxed text-subtle">
                Browse the catalogue and add products to build a quote request — or
                simply describe what you need in the message field and send it to us
                directly.
              </p>
              <Link
                href="/products"
                className="mt-6 inline-flex items-center gap-2 rounded-md bg-primary px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-secondary"
              >
                Browse Products
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          ) : (
            <ul className="mt-5 space-y-3">
              {quoteCart.map((item, index) => (
                <li key={`${item.productId ?? item.name}-${index}`} className="card-surface p-5">
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      {item.category && (
                        <div className="text-[11px] font-semibold uppercase tracking-[0.12em] text-secondary">
                          {item.category}
                        </div>
                      )}
                      <h3 className="mt-1 font-display text-[15px] font-bold leading-snug text-primary">
                        {item.productId ? (
                          <Link
                            href={`/products/${item.productId}`}
                            className="transition-colors hover:text-secondary"
                          >
                            {item.name}
                          </Link>
                        ) : (
                          item.name
                        )}
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeFromQuote(index)}
                      aria-label={`Remove ${item.name} from quote request`}
                      className="shrink-0 rounded-md p-2 text-faint transition-colors hover:bg-destructive/10 hover:text-destructive"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="mt-4 grid gap-3 sm:grid-cols-[auto_1fr_1fr]">
                    {/* Quantity */}
                    <div>
                      <label
                        htmlFor={`qty-${index}`}
                        className="block text-[12px] font-semibold text-primary"
                      >
                        Quantity
                      </label>
                      <div className="mt-1.5 inline-flex items-center rounded-md border border-border">
                        <button
                          type="button"
                          onClick={() =>
                            updateQuoteItem(index, { qty: item.qty - 1 })
                          }
                          disabled={item.qty <= 1}
                          aria-label="Decrease quantity"
                          className="p-2 text-subtle transition-colors hover:text-primary disabled:opacity-40"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <input
                          id={`qty-${index}`}
                          type="number"
                          min={1}
                          value={item.qty}
                          onChange={(e) =>
                            updateQuoteItem(index, {
                              qty: Math.max(1, Number(e.target.value) || 1),
                            })
                          }
                          className="w-14 border-x border-border bg-transparent py-2 text-center text-sm font-semibold text-primary focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            updateQuoteItem(index, { qty: item.qty + 1 })
                          }
                          aria-label="Increase quantity"
                          className="p-2 text-subtle transition-colors hover:text-primary"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor={`pack-${index}`}
                        className="block text-[12px] font-semibold text-primary"
                      >
                        Pack size
                      </label>
                      <input
                        id={`pack-${index}`}
                        type="text"
                        value={item.packSize ?? ""}
                        onChange={(e) =>
                          updateQuoteItem(index, { packSize: e.target.value })
                        }
                        placeholder="e.g. 2.5 L"
                        className="mt-1.5 w-full rounded-md border border-border bg-white px-3 py-2 text-sm placeholder:text-faint focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor={`grade-${index}`}
                        className="block text-[12px] font-semibold text-primary"
                      >
                        Grade / spec
                      </label>
                      <input
                        id={`grade-${index}`}
                        type="text"
                        value={item.grade ?? ""}
                        onChange={(e) =>
                          updateQuoteItem(index, { grade: e.target.value })
                        }
                        placeholder="e.g. AR, HPLC"
                        className="mt-1.5 w-full rounded-md border border-border bg-white px-3 py-2 text-sm placeholder:text-faint focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      />
                    </div>
                  </div>

                  <div className="mt-3">
                    <label
                      htmlFor={`notes-${index}`}
                      className="block text-[12px] font-semibold text-primary"
                    >
                      Notes for this item
                    </label>
                    <input
                      id={`notes-${index}`}
                      type="text"
                      value={item.notes ?? ""}
                      onChange={(e) =>
                        updateQuoteItem(index, { notes: e.target.value })
                      }
                      placeholder="Packaging, purity, delivery or any other requirement"
                      className="mt-1.5 w-full rounded-md border border-border bg-white px-3 py-2 text-sm placeholder:text-faint focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    />
                  </div>
                </li>
              ))}
            </ul>
          )}

          <div className="mt-6">
            <Link
              href="/products"
              className="text-[13.5px] font-semibold text-secondary underline-offset-4 hover:underline"
            >
              ← Add more products
            </Link>
          </div>
        </div>

        {/* ── Contact details ── */}
        <aside className="min-w-0">
          <div className="card-surface p-6 lg:sticky lg:top-28">
            <h2 className="font-display text-xl font-bold text-primary">
              Your details
            </h2>
            <p className="mt-2 text-[13.5px] leading-relaxed text-subtle">
              We&apos;ll use these to send your quotation. All requests are handled by
              our sales team directly.
            </p>

            {errors.form && (
              <div
                role="alert"
                className="mt-5 flex gap-2.5 rounded-md border border-destructive/30 bg-destructive/[0.06] p-3.5"
              >
                <TriangleAlert
                  className="mt-0.5 h-4 w-4 shrink-0 text-destructive"
                  aria-hidden="true"
                />
                <p className="text-[13px] leading-relaxed text-destructive">
                  {errors.form}
                </p>
              </div>
            )}

            <div className="mt-5 space-y-4">
              <Field id="name" label="Full name" required error={errors.name}>
                <input
                  id="name"
                  type="text"
                  autoComplete="name"
                  value={form.name}
                  onChange={(e) => set("name")(e.target.value)}
                  aria-invalid={!!errors.name}
                  aria-describedby={errors.name ? "name-error" : undefined}
                  className={inputClass}
                />
              </Field>

              <Field id="company" label="Company / institution">
                <input
                  id="company"
                  type="text"
                  autoComplete="organization"
                  value={form.company}
                  onChange={(e) => set("company")(e.target.value)}
                  className={inputClass}
                />
              </Field>

              <Field id="email" label="Email" required error={errors.email}>
                <input
                  id="email"
                  type="email"
                  autoComplete="email"
                  value={form.email}
                  onChange={(e) => set("email")(e.target.value)}
                  aria-invalid={!!errors.email}
                  aria-describedby={errors.email ? "email-error" : undefined}
                  className={inputClass}
                />
              </Field>

              <Field
                id="phone"
                label="Phone / WhatsApp"
                required
                error={errors.phone}
              >
                <input
                  id="phone"
                  type="tel"
                  autoComplete="tel"
                  value={form.phone}
                  onChange={(e) => set("phone")(e.target.value)}
                  aria-invalid={!!errors.phone}
                  aria-describedby={errors.phone ? "phone-error" : undefined}
                  className={inputClass}
                />
              </Field>

              <Field id="city" label="City">
                <input
                  id="city"
                  type="text"
                  autoComplete="address-level2"
                  value={form.city}
                  onChange={(e) => set("city")(e.target.value)}
                  className={inputClass}
                />
              </Field>

              <Field id="address" label="Complete address">
                <textarea
                  id="address"
                  rows={2}
                  autoComplete="street-address"
                  value={form.address}
                  onChange={(e) => set("address")(e.target.value)}
                  className={`${inputClass} resize-y`}
                />
              </Field>

              <fieldset>
                <legend className="text-[13px] font-semibold text-primary">
                  Preferred contact method
                </legend>
                <div className="mt-2 flex flex-wrap gap-2">
                  {CONTACT_METHODS.map((m) => (
                    <label
                      key={m}
                      className={`cursor-pointer rounded-md border px-4 py-2 text-[13px] font-medium transition-colors ${
                        form.preferredContact === m
                          ? "border-secondary bg-accent text-primary"
                          : "border-border text-subtle hover:border-secondary"
                      }`}
                    >
                      <input
                        type="radio"
                        name="preferredContact"
                        value={m}
                        checked={form.preferredContact === m}
                        onChange={() =>
                          setForm((f) => ({ ...f, preferredContact: m }))
                        }
                        className="sr-only"
                      />
                      {m}
                    </label>
                  ))}
                </div>
              </fieldset>

              <Field
                id="message"
                label="Product requirements / additional specifications"
                error={errors.message}
                hint={
                  quoteCart.length === 0
                    ? "Describe the products, quantities, grades and pack sizes you need."
                    : "Anything else we should know — delivery timeline, tender reference, packaging."
                }
              >
                <textarea
                  id="message"
                  rows={4}
                  value={form.message}
                  onChange={(e) => set("message")(e.target.value)}
                  aria-invalid={!!errors.message}
                  aria-describedby={errors.message ? "message-error" : undefined}
                  className={`${inputClass} resize-y`}
                />
              </Field>

              {/* Honeypot — hidden from people, tempting to bots */}
              <div className="hidden" aria-hidden="true">
                <label htmlFor="website">Website</label>
                <input
                  id="website"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={form.website}
                  onChange={(e) => set("website")(e.target.value)}
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-md bg-primary px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-secondary disabled:cursor-not-allowed disabled:opacity-70"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  Sending…
                </>
              ) : (
                <>
                  <ClipboardList className="h-4 w-4" aria-hidden="true" />
                  Submit Quote Request
                </>
              )}
            </button>

            <p className="mt-3 text-center text-[12px] leading-relaxed text-faint">
              Prefer to talk?{" "}
              <a
                href={buildWhatsappLink(
                  settings.whatsapp,
                  `Hello ${settings.companyName}, I would like to request a quote.`,
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-secondary underline-offset-4 hover:underline"
              >
                Message us on WhatsApp
              </a>{" "}
              {settings.phones[0] && (
                <>
                  or call{" "}
                  <a
                    href={`tel:${settings.phones[0].tel}`}
                    className="font-semibold text-secondary underline-offset-4 hover:underline"
                  >
                    {settings.phones[0].display}
                  </a>
                </>
              )}
              .
            </p>
          </div>
        </aside>
      </div>
    </form>
  );
}
