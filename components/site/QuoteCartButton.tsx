"use client";

import { useState } from "react";
import { ClipboardList } from "lucide-react";

import { useAppStore } from "@/store/AppStore";
import QuoteDrawer from "@/components/site/QuoteDrawer";

/**
 * Quote basket indicator. Replaces the shopping-cart icon — this site takes
 * quotation requests, not payments. Opens the basket drawer.
 */
export default function QuoteCartButton() {
  const { quoteCount, quoteCartReady } = useAppStore();
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={
          quoteCount > 0
            ? `Quote basket, ${quoteCount} ${quoteCount === 1 ? "item" : "items"}`
            : "Quote basket, empty"
        }
        className="relative rounded-md p-2 text-subtle transition-colors hover:bg-accent hover:text-primary"
      >
        <ClipboardList className="h-[19px] w-[19px]" aria-hidden="true" />
        {quoteCartReady && quoteCount > 0 && (
          <span
            key={quoteCount}
            className="absolute -right-0.5 -top-0.5 grid h-[18px] min-w-[18px] animate-in place-items-center rounded-full bg-secondary px-1 text-[10px] font-bold leading-none text-white zoom-in-50 duration-300"
          >
            {quoteCount > 99 ? "99+" : quoteCount}
          </span>
        )}
      </button>

      <QuoteDrawer open={open} onOpenChange={setOpen} />
    </>
  );
}
