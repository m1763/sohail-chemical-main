"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Drawer } from "vaul";
import {
  ArrowRight,
  ClipboardList,
  MessageCircle,
  Minus,
  Plus,
  Trash2,
} from "lucide-react";

import { useAppStore } from "@/store/AppStore";
import { useSiteSettings } from "@/components/providers/site-settings-provider";
import { buildWhatsappLink } from "@/lib/site-settings-shared";
import { basketEnquiryMessage } from "@/lib/enquiry";

/**
 * Quote basket drawer.
 *
 * Built on vaul, which is already a project dependency, so the slide-in and
 * drag-to-dismiss gesture come for free and are accessible. Opened from the
 * header's basket button; the full form lives on /quote.
 *
 * There are no prices or totals anywhere — only products, models and
 * quantities.
 */
export default function QuoteDrawer({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const { quoteCart, updateQuoteItem, removeFromQuote, clearQuoteCart } =
    useAppStore();
  const settings = useSiteSettings();
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);
  if (!mounted) return null;

  const waHref = buildWhatsappLink(
    settings.whatsapp,
    basketEnquiryMessage(
      quoteCart.map((i) => ({
        name: i.name,
        category: i.category,
        model: i.model,
        qty: i.qty,
        packSize: i.packSize,
        grade: i.grade,
        notes: i.notes,
      })),
    ),
  );

  return (
    <Drawer.Root open={open} onOpenChange={onOpenChange} direction="right">
      <Drawer.Portal>
        <Drawer.Overlay className="fixed inset-0 z-[95] bg-primary-dark/55 backdrop-blur-[2px]" />
        <Drawer.Content
          aria-label="Quote basket"
          className="fixed inset-y-0 right-0 z-[96] flex w-[92%] max-w-md flex-col bg-white shadow-elevated outline-none"
        >
          <div className="flex items-center justify-between border-b border-border px-5 py-4">
            <div>
              <Drawer.Title className="font-display text-base font-bold text-primary">
                Quote Basket
              </Drawer.Title>
              <Drawer.Description className="mt-0.5 text-[12.5px] text-faint">
                {quoteCart.length === 0
                  ? "No products added yet"
                  : `${quoteCart.length} ${quoteCart.length === 1 ? "product" : "products"} ready to quote`}
              </Drawer.Description>
            </div>
            {quoteCart.length > 0 && (
              <button
                type="button"
                onClick={clearQuoteCart}
                className="text-[12.5px] font-semibold text-secondary underline-offset-4 hover:underline"
              >
                Clear
              </button>
            )}
          </div>

          <div className="scrollbar-slim flex-1 overflow-y-auto px-5 py-4">
            {quoteCart.length === 0 ? (
              <div className="py-14 text-center">
                <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-accent text-secondary">
                  <ClipboardList className="h-7 w-7" aria-hidden="true" />
                </span>
                <h3 className="mt-5 font-display text-base font-bold text-primary">
                  Your basket is empty
                </h3>
                <p className="mx-auto mt-2 max-w-xs text-[13.5px] leading-relaxed text-subtle">
                  Add products from the catalogue and send them as a single
                  quotation request.
                </p>
                <Link
                  href="/products"
                  onClick={() => onOpenChange(false)}
                  className="mt-5 inline-flex items-center gap-2 rounded-md bg-primary px-5 py-2.5 text-[13px] font-semibold text-white transition-colors hover:bg-secondary"
                >
                  Browse Products
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            ) : (
              <ul className="space-y-3">
                {quoteCart.map((item, index) => (
                  <li
                    key={`${item.productId ?? item.name}-${index}`}
                    className="rounded-lg border border-border p-4"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        {item.category && (
                          <div className="text-[10.5px] font-semibold uppercase tracking-[0.12em] text-secondary">
                            {item.category}
                          </div>
                        )}
                        <p className="mt-1 text-[13.5px] font-semibold leading-snug text-primary">
                          {item.name}
                        </p>
                        {(item.model || item.packSize || item.grade) && (
                          <p className="mt-1 text-[12px] text-faint">
                            {[
                              item.model && `Model ${item.model}`,
                              item.packSize,
                              item.grade,
                            ]
                              .filter(Boolean)
                              .join(" · ")}
                          </p>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => removeFromQuote(index)}
                        aria-label={`Remove ${item.name}`}
                        className="shrink-0 rounded-md p-1.5 text-faint transition-colors hover:bg-destructive/10 hover:text-destructive"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="mt-3 inline-flex items-center rounded-md border border-border">
                      <button
                        type="button"
                        onClick={() => updateQuoteItem(index, { qty: item.qty - 1 })}
                        disabled={item.qty <= 1}
                        aria-label="Decrease quantity"
                        className="p-2 text-subtle transition-colors hover:text-primary disabled:opacity-40"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="min-w-10 border-x border-border px-2 py-1.5 text-center text-[13px] font-semibold text-primary">
                        {item.qty}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateQuoteItem(index, { qty: item.qty + 1 })}
                        aria-label="Increase quantity"
                        className="p-2 text-subtle transition-colors hover:text-primary"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {quoteCart.length > 0 && (
            <div className="space-y-2.5 border-t border-border px-5 py-4">
              <Link
                href="/quote"
                onClick={() => onOpenChange(false)}
                className="flex w-full items-center justify-center gap-2 rounded-md bg-primary px-5 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-secondary"
              >
                <ClipboardList className="h-4 w-4" aria-hidden="true" />
                Review &amp; submit request
              </Link>
              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                className="flex w-full items-center justify-center gap-2 rounded-md border border-border px-5 py-3 text-[13.5px] font-semibold text-primary transition-colors hover:border-[#25D366] hover:text-[#25D366]"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                Continue on WhatsApp
              </a>
            </div>
          )}
        </Drawer.Content>
      </Drawer.Portal>
    </Drawer.Root>
  );
}
