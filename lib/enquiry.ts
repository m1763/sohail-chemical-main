import { COMPANY } from "@/lib/company";

/**
 * WhatsApp enquiry message formatting.
 *
 * Messages carry product names, model numbers and quantities — never prices or
 * totals, because the site publishes no pricing.
 */

type EnquiryProduct = {
  name: string;
  category?: string | null;
  model?: string | null;
  packSizes?: string[] | null;
};

export type EnquiryItem = {
  name: string;
  category?: string | null;
  model?: string | null;
  qty: number;
  packSize?: string | null;
  grade?: string | null;
  notes?: string | null;
};

/** Single-product enquiry, from a product card or detail page. */
export function productEnquiryMessage(product: EnquiryProduct) {
  const lines = [
    `Hello ${COMPANY.name},`,
    "",
    "I would like a quotation for:",
    `• ${product.name}`,
  ];
  if (product.model) lines.push(`  Model: ${product.model}`);
  if (product.category) lines.push(`  Category: ${product.category}`);
  if (product.packSizes?.length) lines.push(`  Size: ${product.packSizes[0]}`);
  lines.push("", "Please share availability and a quotation. Thank you.");
  return lines.join("\n");
}

/** Whole-basket enquiry, from the quote cart. */
export function basketEnquiryMessage(
  items: EnquiryItem[],
  contact?: { name?: string; company?: string; city?: string; message?: string },
) {
  const lines = [`Hello ${COMPANY.name},`, ""];

  if (items.length > 0) {
    lines.push(
      `I would like a quotation for the following ${
        items.length === 1 ? "item" : `${items.length} items`
      }:`,
      "",
    );
    items.forEach((item, i) => {
      lines.push(`${i + 1}. ${item.name}`);
      const detail: string[] = [];
      if (item.model) detail.push(`Model: ${item.model}`);
      if (item.packSize) detail.push(`Pack size: ${item.packSize}`);
      if (item.grade) detail.push(`Grade: ${item.grade}`);
      detail.push(`Qty: ${item.qty}`);
      lines.push(`   ${detail.join(" | ")}`);
      if (item.notes) lines.push(`   Note: ${item.notes}`);
    });
    lines.push("");
  }

  if (contact?.name) lines.push(`Name: ${contact.name}`);
  if (contact?.company) lines.push(`Company: ${contact.company}`);
  if (contact?.city) lines.push(`City: ${contact.city}`);
  if (contact?.message) lines.push("", contact.message);

  lines.push("", "Please share availability and a quotation. Thank you.");
  return lines.join("\n");
}
