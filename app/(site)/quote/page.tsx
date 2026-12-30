import type { Metadata } from "next";

import { generateSEO } from "@/lib/seo";
import { PageHero } from "@/components/site/Section";
import { BreadcrumbSchema } from "@/components/seo/structured-data";
import QuoteRequestForm from "./QuoteRequestForm";

export const metadata: Metadata = generateSEO({
  title: "Request a Quote",
  description:
    "Send your requirement to Sohail Chemical & Scientific Stores. Add products to your Quote Basket with quantity, pack size and grade, and submit one combined quotation request. Bulk and customized supply options available.",
  path: "/quote",
});

export default function QuotePage() {
  return (
    <>
      <BreadcrumbSchema
        items={[
          { name: "Home", path: "/" },
          { name: "Request a Quote", path: "/quote" },
        ]}
      />

      <PageHero
        eyebrow="Request a Quote"
        title="Build your quote request"
        description="Add products, set quantities and specify pack size or grade, then send everything in one request. Our team confirms availability and pricing with you directly."
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Request a Quote" }]}
      />

      <QuoteRequestForm />
    </>
  );
}
