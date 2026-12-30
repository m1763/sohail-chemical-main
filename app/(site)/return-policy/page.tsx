import type { Metadata } from "next";
import { COMPANY } from "@/lib/company";
import { generateSEO } from "@/lib/seo";
import LegalPage, { type LegalSection } from "@/components/site/LegalPage";

export const metadata: Metadata = generateSEO({
  title: "Returns Policy",
  description: `How ${COMPANY.name} handles returns of chemicals, scientific equipment and medical supplies. Our expert team is available for any enquiries, returns or safety guidelines.`,
  path: "/return-policy",
});

const SECTIONS: LegalSection[] = [
  {
    heading: "If something is wrong with your order",
    paragraphs: [
      "Our expert team is available for any enquiries, returns or safety guidelines. If a product arrives damaged, incorrect or short-supplied, contact us as soon as possible so we can put it right.",
    ],
    bullets: [
      "Check the consignment on arrival, before signing for it.",
      "Report damage, shortages or incorrect items to us straight away, quoting your quotation reference.",
      "Keep the product in its original packaging until we have agreed how to proceed.",
      "Photographs of the packaging and the product help us resolve the matter quickly.",
    ],
  },
  {
    heading: "Products that cannot normally be returned",
    paragraphs: [
      "Chemicals, reagents and medical supplies carry safety, traceability and contamination constraints. For that reason the following generally cannot be accepted back:",
    ],
    bullets: [
      "Chemical containers whose seal has been broken or which have been decanted or partly used.",
      "Sterile or single-use medical items whose packaging has been opened.",
      "Products stored outside the conditions stated on the label or in the Material Safety Data Sheet.",
      "Items made to order or imported specifically against your requirement.",
    ],
  },
  {
    heading: "How a return is agreed",
    paragraphs: [
      "Returns are agreed with our team before anything is sent back. Contact us with your quotation reference and a description of the issue, and we will confirm whether the item can be returned and how to send it.",
      "Please do not return goods without first agreeing it with us — unannounced returns of chemical products cannot be safely received.",
    ],
  },
  {
    heading: "Resolution",
    paragraphs: [
      "Where a return is accepted, we will agree the resolution with you — normally a replacement, a corrected supply, or a credit against the confirmed order.",
      "Because pricing is agreed individually in each quotation, the commercial terms of any credit are handled directly with our sales team.",
    ],
  },
  {
    heading: "Safe handling of returned chemicals",
    paragraphs: [
      "Any product being returned must be packed and transported in line with its Material Safety Data Sheet and applicable regulations. Our team will provide guidance on handling, storage and disposal, and can advise on protective gear and spill management where relevant.",
    ],
  },
  {
    heading: "Contact us about a return",
    paragraphs: [
      `Call ${COMPANY.phones
        .slice(0, 2)
        .map((p) => p.display)
        .join(" or ")}, or email ${COMPANY.email}. Please include your quotation reference and the product name.`,
    ],
  },
];

export default function ReturnPolicyPage() {
  return (
    <LegalPage
      eyebrow="Customer Information"
      title="Returns Policy"
      intro="How we handle returns for chemicals, scientific equipment and medical supplies, and what to do if something is wrong with your order."
      sections={SECTIONS}
      lastUpdated="August 2026"
    />
  );
}
