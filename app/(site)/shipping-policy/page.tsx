import type { Metadata } from "next";
import { COMPANY } from "@/lib/company";
import { generateSEO } from "@/lib/seo";
import LegalPage, { type LegalSection } from "@/components/site/LegalPage";

export const metadata: Metadata = generateSEO({
  title: "Delivery Policy",
  description: `How ${COMPANY.name} handles delivery of chemicals, scientific equipment and medical supplies following a confirmed quotation.`,
  path: "/shipping-policy",
});

const SECTIONS: LegalSection[] = [
  {
    heading: "How delivery is arranged",
    paragraphs: [
      "Delivery terms are agreed as part of your quotation. Once you accept a quotation and the order is confirmed, our team schedules dispatch and confirms the delivery arrangement with you directly.",
      "Our efficient logistics ensure safe and timely delivery of products, and a strong supply chain ensures on-time delivery across industries.",
    ],
  },
  {
    heading: "Delivery area",
    paragraphs: [
      "We supply educational institutions, research laboratories, healthcare providers and industrial customers across Pakistan. For deliveries outside our standard area, please raise it when requesting your quotation so we can confirm arrangements and any additional cost.",
    ],
  },
  {
    heading: "Packaging and handling",
    paragraphs: [
      "Chemicals and laboratory items are packed appropriately for safe transport. We offer bulk purchasing and customized packaging options — tell us your packaging requirement in your quote request.",
    ],
    bullets: [
      "Material Safety Data Sheets (MSDS) are provided with all chemical products.",
      "Our team provides expert guidance on handling, storage and disposal of hazardous materials.",
      "Protective gear and spill management solutions are available to support safe handling on site.",
    ],
  },
  {
    heading: "Receiving your delivery",
    paragraphs: [
      "Please check the consignment on arrival, before signing for it. If anything is damaged, short-supplied or incorrect, tell the driver and contact us straight away so we can resolve it.",
    ],
    bullets: [
      "Someone authorised to receive and store the products should be available at the delivery address.",
      "Please make sure the delivery address and contact number you give us are complete and correct.",
    ],
  },
  {
    heading: "Lead times",
    paragraphs: [
      "Lead time depends on the product, the grade and pack size requested, and whether the item is held in stock, available on request or made to order. The expected lead time for your specific requirement is confirmed in your quotation.",
      "Because we import directly from leading manufacturers worldwide and clear customs through our sister company, Trade Wheel, we are able to keep our supply chain short and predictable.",
    ],
  },
  {
    heading: "Delays",
    paragraphs: [
      "If a delivery is delayed for any reason outside our control, we will keep you informed and agree a revised date with you.",
    ],
  },
  {
    heading: "Questions about a delivery",
    paragraphs: [
      `Contact our team on ${COMPANY.phones
        .slice(0, 2)
        .map((p) => p.display)
        .join(" or ")}, or email ${COMPANY.email}, quoting your quotation reference.`,
    ],
  },
];

export default function DeliveryPolicyPage() {
  return (
    <LegalPage
      eyebrow="Customer Information"
      title="Delivery Policy"
      intro="How we deliver chemicals, scientific equipment and medical supplies once a quotation has been confirmed."
      sections={SECTIONS}
      lastUpdated="August 2026"
    />
  );
}
