/**
 * Product presentation constants shared by server and client components.
 *
 * These live outside store/AppStore.tsx on purpose: that file is a
 * "use client" module, and importing a plain value from it into a server
 * component turns the value into a client reference, which fails at render.
 */

export type Availability = "InStock" | "OnRequest" | "MadeToOrder";

export const AVAILABILITY_LABEL: Record<Availability, string> = {
  InStock: "In Stock",
  OnRequest: "Available on Request",
  MadeToOrder: "Made to Order",
};

export const AVAILABILITY_OPTIONS: { value: Availability; label: string }[] = [
  { value: "InStock", label: AVAILABILITY_LABEL.InStock },
  { value: "OnRequest", label: AVAILABILITY_LABEL.OnRequest },
  { value: "MadeToOrder", label: AVAILABILITY_LABEL.MadeToOrder },
];

export function availabilityLabel(value?: string | null) {
  if (!value) return null;
  return AVAILABILITY_LABEL[value as Availability] ?? value;
}
