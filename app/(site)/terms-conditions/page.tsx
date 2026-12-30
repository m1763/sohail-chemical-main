import type { Metadata } from "next";
import { COMPANY } from "@/lib/company";
import { generateSEO } from "@/lib/seo";
import LegalPage, { type LegalSection } from "@/components/site/LegalPage";

export const metadata: Metadata = generateSEO({
  title: "Terms & Conditions",
  description: `Terms and conditions for using the ${COMPANY.name} website, product catalogue and quotation service.`,
  path: "/terms-conditions",
});

const SECTIONS: LegalSection[] = [
  {
    heading: "About this website",
    paragraphs: [
      `This website is operated by ${COMPANY.name}, ${COMPANY.address.full}. It presents our product catalogue and allows you to send us quotation requests.`,
      "By using this website you agree to these Terms & Conditions. If you do not agree with them, please do not use the site.",
    ],
  },
  {
    heading: "Catalogue and quotations only",
    paragraphs: [
      "This website does not display prices and does not process payments. Products cannot be purchased directly online.",
      "The catalogue is an invitation to enquire, not an offer to sell. Adding products to your Quote Basket and submitting a quote request does not create a contract of sale.",
    ],
    bullets: [
      "A quotation is issued by our team after we review your requirement.",
      "A quotation becomes binding only once it is confirmed in writing by both parties.",
      "Prices, availability, lead times and pack sizes are confirmed in the quotation, not on this website.",
    ],
  },
  {
    heading: "Product information",
    paragraphs: [
      "We take care to describe our products accurately. Technical details such as grade, purity, CAS number, pack size and country of origin are shown only where that information is available for a given product.",
      "Product images are illustrative. Packaging and labelling may vary by manufacturer and batch. Where exact specifications matter, please confirm them with our team when requesting a quotation.",
    ],
  },
  {
    heading: "Use of chemicals and equipment",
    paragraphs: [
      "Chemicals, laboratory equipment and medical supplies must be handled by suitably trained personnel and used in accordance with the manufacturer's guidelines and all applicable regulations.",
      "Material Safety Data Sheets (MSDS) are provided with all chemical products. Our team also provides expert guidance on handling, storage and disposal of hazardous materials.",
    ],
    bullets: [
      "You are responsible for ensuring that any product you order is suitable and lawful for your intended use.",
      "You are responsible for ensuring that the recipient is authorised to receive and store the products ordered.",
    ],
  },
  {
    heading: "Eligibility",
    paragraphs: [
      "This website is intended for institutional, research, healthcare and industrial customers, and for individuals with the legal capacity to enter into a binding agreement.",
      "By submitting a quote request you confirm that the information you provide is accurate and that you are authorised to make the request on behalf of the organisation named.",
    ],
  },
  {
    heading: "Accounts",
    paragraphs: [
      "You may create an account to keep track of the quote requests you have submitted. You are responsible for keeping your login details confidential and for all activity under your account.",
      "We may suspend or close an account that is used in breach of these Terms.",
    ],
  },
  {
    heading: "Intellectual property",
    paragraphs: [
      `All content on this website — including text, images, graphics, layout and product descriptions — belongs to ${COMPANY.name} or its licensors, and may not be reproduced without permission.`,
      "Third-party trade marks and client logos shown on this website remain the property of their respective owners and are displayed for identification purposes only.",
    ],
  },
  {
    heading: "Limitation of liability",
    paragraphs: [
      "This website is provided on an \"as is\" basis. While we work to keep it accurate and available, we do not warrant that it will be uninterrupted or error free.",
      "Nothing in these Terms limits any liability that cannot be limited under applicable law.",
    ],
  },
  {
    heading: "Changes to these terms",
    paragraphs: [
      "We may update these Terms from time to time. The version published on this page at the time you use the website is the version that applies.",
    ],
  },
  {
    heading: "Contact",
    paragraphs: [
      `For any question about these Terms, contact us at ${COMPANY.email} or call ${COMPANY.phones.map((p) => p.display).join(", ")}.`,
    ],
  },
];

export default function TermsPage() {
  return (
    <LegalPage
      eyebrow="Legal"
      title="Terms & Conditions"
      intro="These terms govern your use of this website, our product catalogue and our quotation service. Please read them carefully."
      sections={SECTIONS}
      lastUpdated="August 2026"
    />
  );
}
