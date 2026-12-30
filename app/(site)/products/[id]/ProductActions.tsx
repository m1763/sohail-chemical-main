"use client";

import Link from "next/link";
import { useState } from "react";
import { Check, ClipboardList, MessageCircle, Minus, Plus } from "lucide-react";

import { useAppStore, type Product } from "@/store/AppStore";
import { useSiteSettings } from "@/components/providers/site-settings-provider";
import { buildWhatsappLink } from "@/lib/site-settings-shared";
import { productEnquiryMessage } from "@/lib/enquiry";
import { useToast } from "@/hooks/use-toast";

/**
 * Add-to-Quote panel on the product detail page.
 *
 * There is no "Add to Cart", "Buy Now" or price — the site takes quotation
 * requests only. The customer picks quantity plus any pack size / grade
 * requirement, and can add a per-item note.
 */
export default function ProductActions({ product }: { product: Product }) {
  const { addToQuote, isInQuoteCart } = useAppStore();
  const settings = useSiteSettings();
  const { toast } = useToast();

  const packOptions = product.packSizes ?? [];
  const [qty, setQty] = useState(1);
  const [packSize, setPackSize] = useState(packOptions[0] ?? "");
  const [notes, setNotes] = useState("");
  const [added, setAdded] = useState(false);

  const alreadyInCart = isInQuoteCart(product.id);

  const handleAdd = () => {
    addToQuote({
      productId: product.id,
      name: product.name,
      category: product.category,
      qty,
      model: product.model ?? undefined,
      packSize: packSize || undefined,
      grade: product.grade ?? undefined,
      notes: notes.trim() || undefined,
    });
    setAdded(true);
    toast({
      title: "Added to your quote request",
      description: `${product.name} × ${qty}`,
    });
  };

  return (
    <div className="card-surface p-6">
      <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-secondary">
        Request a Quote
      </div>
      <p className="mt-2 text-[13.5px] leading-relaxed text-subtle">
        Pricing is confirmed directly with you based on grade, pack size and
        quantity. Add this product to your quote request and send everything in one
        go.
      </p>

      <div className="mt-5 space-y-4">
        {/* Quantity */}
        <div>
          <label
            htmlFor="qty"
            className="block text-[12.5px] font-semibold text-primary"
          >
            Quantity
          </label>
          <div className="mt-1.5 inline-flex items-center rounded-md border border-border">
            <button
              type="button"
              onClick={() => setQty((q) => Math.max(1, q - 1))}
              aria-label="Decrease quantity"
              className="p-2.5 text-subtle transition-colors hover:text-primary disabled:opacity-40"
              disabled={qty <= 1}
            >
              <Minus className="h-4 w-4" />
            </button>
            <input
              id="qty"
              type="number"
              min={1}
              max={999999}
              value={qty}
              onChange={(e) =>
                setQty(Math.max(1, Math.min(999999, Number(e.target.value) || 1)))
              }
              className="w-16 border-x border-border bg-transparent py-2.5 text-center text-sm font-semibold text-primary focus:outline-none"
            />
            <button
              type="button"
              onClick={() => setQty((q) => Math.min(999999, q + 1))}
              aria-label="Increase quantity"
              className="p-2.5 text-subtle transition-colors hover:text-primary"
            >
              <Plus className="h-4 w-4" />
            </button>
          </div>
          {product.moq && (
            <p className="mt-1.5 text-[12.5px] text-faint">
              Minimum order quantity: {product.moq}
            </p>
          )}
        </div>

        {/* Pack size */}
        <div>
          <label
            htmlFor="packSize"
            className="block text-[12.5px] font-semibold text-primary"
          >
            Pack size {packOptions.length === 0 && "/ specification"}
          </label>
          {packOptions.length > 0 ? (
            <select
              id="packSize"
              value={packSize}
              onChange={(e) => setPackSize(e.target.value)}
              className="mt-1.5 w-full rounded-md border border-border bg-white px-3 py-2.5 text-sm text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {packOptions.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
              <option value="Other — see notes">Other — see notes</option>
            </select>
          ) : (
            <input
              id="packSize"
              type="text"
              value={packSize}
              onChange={(e) => setPackSize(e.target.value)}
              placeholder="e.g. 2.5 L, 500 g, 25 kg drum"
              className="mt-1.5 w-full rounded-md border border-border bg-white px-3 py-2.5 text-sm text-foreground placeholder:text-faint focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
          )}
        </div>

        {/* Notes */}
        <div>
          <label
            htmlFor="itemNotes"
            className="block text-[12.5px] font-semibold text-primary"
          >
            Notes for this item{" "}
            <span className="font-normal text-faint">(optional)</span>
          </label>
          <textarea
            id="itemNotes"
            rows={2}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Required grade, purity, packaging or delivery notes"
            className="mt-1.5 w-full resize-y rounded-md border border-border bg-white px-3 py-2.5 text-sm text-foreground placeholder:text-faint focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
        </div>
      </div>

      <div className="mt-5 space-y-2.5">
        <button
          type="button"
          onClick={handleAdd}
          className={`flex w-full items-center justify-center gap-2 rounded-md px-5 py-3.5 text-sm font-semibold text-white transition-colors ${
            added ? "bg-success" : "bg-primary hover:bg-secondary"
          }`}
        >
          {added ? (
            <>
              <Check className="h-4 w-4" aria-hidden="true" />
              Added to quote request
            </>
          ) : (
            <>
              <ClipboardList className="h-4 w-4" aria-hidden="true" />
              Add to Quote
            </>
          )}
        </button>

        {(added || alreadyInCart) && (
          <Link
            href="/quote"
            className="flex w-full items-center justify-center gap-2 rounded-md border border-secondary px-5 py-3.5 text-sm font-semibold text-secondary transition-colors hover:bg-accent"
          >
            Review &amp; submit quote request →
          </Link>
        )}

        <a
          href={buildWhatsappLink(settings.whatsapp, productEnquiryMessage(product))}
          target="_blank"
          rel="noopener noreferrer"
          className="flex w-full items-center justify-center gap-2 rounded-md border border-border px-5 py-3.5 text-sm font-semibold text-primary transition-colors hover:border-[#25D366] hover:text-[#25D366]"
        >
          <MessageCircle className="h-4 w-4" aria-hidden="true" />
          Enquire on WhatsApp
        </a>
      </div>
    </div>
  );
}
