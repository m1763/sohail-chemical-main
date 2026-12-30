"use client";

import { useState } from "react";
import { CheckCircle2, Loader2, Send, TriangleAlert } from "lucide-react";
import { useSiteSettings } from "@/components/providers/site-settings-provider";

type Errors = Partial<Record<"name" | "email" | "message" | "form", string>>;

const inputClass =
  "mt-1.5 w-full rounded-md border border-border bg-white px-3.5 py-2.5 text-sm text-foreground placeholder:text-faint focus:outline-none focus-visible:ring-2 focus-visible:ring-ring";

export default function ContactForm() {
  const settings = useSiteSettings();
  const [form, setForm] = useState({
    name: "",
    company: "",
    email: "",
    phone: "",
    subject: "",
    message: "",
    website: "", // honeypot
  });
  const [errors, setErrors] = useState<Errors>({});
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);

  const set = (key: keyof typeof form) => (value: string) => {
    setForm((f) => ({ ...f, [key]: value }));
    setErrors((e) => ({ ...e, [key]: undefined, form: undefined }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;

    const next: Errors = {};
    if (form.name.trim().length < 2) next.name = "Please enter your name.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(form.email.trim())) {
      next.email = "Please enter a valid email address.";
    }
    if (form.message.trim().length < 5) next.message = "Please enter your message.";
    setErrors(next);
    if (Object.keys(next).length) return;

    setSubmitting(true);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error ?? "Failed to send your message.");
      setSent(true);
    } catch (err) {
      setErrors({
        form:
          err instanceof Error
            ? err.message
            : "Something went wrong. Please try again.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  if (sent) {
    return (
      <div className="card-surface p-8 text-center">
        <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-success/10 text-success">
          <CheckCircle2 className="h-8 w-8" aria-hidden="true" />
        </span>
        <h2 className="mt-5 font-display text-xl font-bold text-primary">
          Message sent
        </h2>
        <p className="mt-2 text-[14px] leading-relaxed text-subtle">
          Thank you for getting in touch. Our team will respond as soon as possible.
          For urgent enquiries, call{" "}
          {settings.phones[0] && (
            <a
              href={`tel:${settings.phones[0].tel}`}
              className="font-semibold text-secondary underline-offset-4 hover:underline"
            >
              {settings.phones[0].display}
            </a>
          )}
          .
        </p>
        <button
          type="button"
          onClick={() => {
            setSent(false);
            setForm({
              name: "",
              company: "",
              email: "",
              phone: "",
              subject: "",
              message: "",
              website: "",
            });
          }}
          className="mt-6 rounded-md border border-border px-5 py-2.5 text-[13px] font-semibold text-primary transition-colors hover:border-secondary hover:text-secondary"
        >
          Send another message
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="card-surface p-6 sm:p-8">
      <h2 className="font-display text-xl font-bold text-primary">Send us a message</h2>
      <p className="mt-2 text-[13.5px] leading-relaxed text-subtle">
        For product pricing and availability, please use the{" "}
        <a
          href="/quote"
          className="font-semibold text-secondary underline-offset-4 hover:underline"
        >
          quote request form
        </a>{" "}
        instead — it lets you send several products in one go.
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
          <p className="text-[13px] leading-relaxed text-destructive">{errors.form}</p>
        </div>
      )}

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="c-name" className="block text-[13px] font-semibold text-primary">
            Name <span className="text-destructive">*</span>
          </label>
          <input
            id="c-name"
            type="text"
            autoComplete="name"
            value={form.name}
            onChange={(e) => set("name")(e.target.value)}
            aria-invalid={!!errors.name}
            className={inputClass}
          />
          {errors.name && (
            <p role="alert" className="mt-1 text-[12px] text-destructive">
              {errors.name}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="c-company"
            className="block text-[13px] font-semibold text-primary"
          >
            Company / institution{" "}
            <span className="font-normal text-faint">(optional)</span>
          </label>
          <input
            id="c-company"
            type="text"
            autoComplete="organization"
            value={form.company}
            onChange={(e) => set("company")(e.target.value)}
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="c-email" className="block text-[13px] font-semibold text-primary">
            Email <span className="text-destructive">*</span>
          </label>
          <input
            id="c-email"
            type="email"
            autoComplete="email"
            value={form.email}
            onChange={(e) => set("email")(e.target.value)}
            aria-invalid={!!errors.email}
            className={inputClass}
          />
          {errors.email && (
            <p role="alert" className="mt-1 text-[12px] text-destructive">
              {errors.email}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="c-phone" className="block text-[13px] font-semibold text-primary">
            Phone <span className="font-normal text-faint">(optional)</span>
          </label>
          <input
            id="c-phone"
            type="tel"
            autoComplete="tel"
            value={form.phone}
            onChange={(e) => set("phone")(e.target.value)}
            className={inputClass}
          />
        </div>

        <div className="sm:col-span-2">
          <label
            htmlFor="c-subject"
            className="block text-[13px] font-semibold text-primary"
          >
            Subject <span className="font-normal text-faint">(optional)</span>
          </label>
          <input
            id="c-subject"
            type="text"
            value={form.subject}
            onChange={(e) => set("subject")(e.target.value)}
            className={inputClass}
          />
        </div>

        <div className="sm:col-span-2">
          <label
            htmlFor="c-message"
            className="block text-[13px] font-semibold text-primary"
          >
            Message <span className="text-destructive">*</span>
          </label>
          <textarea
            id="c-message"
            rows={5}
            value={form.message}
            onChange={(e) => set("message")(e.target.value)}
            aria-invalid={!!errors.message}
            className={`${inputClass} resize-y`}
          />
          {errors.message && (
            <p role="alert" className="mt-1 text-[12px] text-destructive">
              {errors.message}
            </p>
          )}
        </div>
      </div>

      {/* Honeypot */}
      <div className="hidden" aria-hidden="true">
        <label htmlFor="c-website">Website</label>
        <input
          id="c-website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={form.website}
          onChange={(e) => set("website")(e.target.value)}
        />
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="mt-6 inline-flex items-center justify-center gap-2 rounded-md bg-primary px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-secondary disabled:cursor-not-allowed disabled:opacity-70"
      >
        {submitting ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            Sending…
          </>
        ) : (
          <>
            <Send className="h-4 w-4" aria-hidden="true" />
            Send Message
          </>
        )}
      </button>
    </form>
  );
}
