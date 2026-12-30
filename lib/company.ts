/**
 * Sohail Chemical & Scientific Stores — official company information.
 *
 * SINGLE SOURCE OF TRUTH.
 * Every fact below is taken verbatim (or with light grammar/formatting
 * correction only) from the official company profile PDF supplied by the
 * client. Do not add claims, certifications, statistics, prices or contact
 * details that are not in that document.
 */

export const COMPANY = {
  name: "Sohail Chemical & Scientific Stores",
  shortName: "Sohail Chemical",
  legalName: "Sohail Chemical & Scientific Stores",
  tagline: "Your Trusted Partner in Science and Innovation.",
  established: 1993,
  experienceYears: "30+",
  sisterCompany: "Trade Wheel",

  website: "www.sohailscientificstore.com",
  websiteUrl: "https://www.sohailscientificstore.com",
  email: "sohailscientificstore@gmail.com",

  phones: [
    { display: "051-5552337", tel: "+92515552337" },
    { display: "0300-5178458", tel: "+923005178458" },
    { display: "051-5530315", tel: "+92515530315" },
  ],

  /** WhatsApp uses the first mobile number listed in the profile. */
  whatsapp: "923005178458",
  whatsappDisplay: "0300-5178458",

  address: {
    full: "H-307/4 Alam Khan Rd, Aryaa Mohalla, Naya Mohalla, Rawalpindi",
    street: "H-307/4 Alam Khan Rd, Aryaa Mohalla, Naya Mohalla",
    city: "Rawalpindi",
    region: "Punjab",
    country: "PK",
    countryName: "Pakistan",
  },
} as const;

/** Google Maps embed / link built from the address only — no invented coordinates. */
export const MAP_QUERY = encodeURIComponent(
  `${COMPANY.address.full}, ${COMPANY.address.countryName}`,
);
export const MAP_EMBED_URL = `https://www.google.com/maps?q=${MAP_QUERY}&output=embed`;
export const MAP_LINK_URL = `https://www.google.com/maps/search/?api=1&query=${MAP_QUERY}`;

export function whatsappLink(message?: string) {
  const base = `https://wa.me/${COMPANY.whatsapp}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}

/* ── About Us (profile page 1) ─────────────────────────────────────────── */

export const ABOUT_INTRO = [
  "Established in 1993, Sohail Chemical & Scientific Stores is a leading supplier of high-quality chemicals, scientific equipment, and medical supplies. With over 30 years of industry experience, we have built a strong reputation for providing reliable, affordable, and top-grade products to educational institutions, research laboratories, healthcare providers, and industrial sectors.",
  "What makes us unique is that we import all our products directly from leading manufacturers worldwide and handle custom clearance and duties through our sister company, Trade Wheel. This allows us to eliminate middlemen costs, ensuring our customers get the best quality at the most competitive prices.",
  "We understand the critical role of quality chemicals and equipment in education, research, healthcare, and industry, which is why we ensure every product meets international safety and efficacy standards. Our focus on quality, transparency, and customer satisfaction has made us a trusted partner for thousands of clients.",
  "At Sohail Chemical & Scientific Stores, we are not just suppliers — we are partners in progress. Whether you're a school, a research institution, a medical facility, or an industrial unit, we are committed to providing you with the best scientific and medical solutions to support your needs.",
];

/* ── Mission & Vision (profile page 2) ─────────────────────────────────── */

export const MISSION =
  "We aim to empower scientific progress by supplying top-quality chemicals, laboratory equipment, and medical supplies. Our goal is to support education, research, healthcare, and industry by ensuring access to safe, innovative, and cost-effective solutions. We prioritize quality, customer satisfaction, and ethical practices, helping institutions and professionals achieve excellence.";

export const VISION =
  "We envision becoming a global leader in scientific and medical supplies, driving innovation and sustainability. By expanding our product offerings, adopting eco-friendly practices, and embracing new technologies, we aim to revolutionize scientific and industrial advancements, making high-quality solutions accessible worldwide.";

/* ── Company highlights — all profile-supported ───────────────────────── */

export const HIGHLIGHTS = [
  {
    icon: "CalendarClock",
    value: "1993",
    label: "Established",
    detail: "Serving science and industry since 1993.",
  },
  {
    icon: "Award",
    value: "30+",
    label: "Years of Experience",
    detail: "Over 30 years of industry experience.",
  },
  {
    icon: "Ship",
    value: "Direct",
    label: "Product Importing",
    detail: "Imported directly from leading manufacturers worldwide.",
  },
  {
    icon: "ShieldCheck",
    value: "Quality",
    label: "Focused Supplies",
    detail: "Every product meets international safety and efficacy standards.",
  },
  {
    icon: "Boxes",
    value: "Bulk",
    label: "& Customized Supply",
    detail: "Customized solutions and bulk supply options.",
  },
] as const;

/* ── Industries We Serve (profile page 5) ─────────────────────────────── */

export const INDUSTRIES = [
  {
    slug: "educational-institutions",
    name: "Educational Institutions",
    icon: "GraduationCap",
    description:
      "Supplying lab chemicals and equipment for schools, colleges, and universities.",
    categories: ["Educational Lab Kits", "Laboratory Chemicals", "Glassware", "Lab Models"],
  },
  {
    slug: "research-laboratories",
    name: "Research Laboratories",
    icon: "Microscope",
    description: "Supporting biotech, pharmaceutical, and academic research.",
    categories: ["Research-Grade Chemicals", "HPLC Solvents", "99.999% Metals", "Scientific Equipment"],
  },
  {
    slug: "healthcare-medical-facilities",
    name: "Healthcare & Medical Facilities",
    icon: "Stethoscope",
    description: "Providing essential medical supplies and diagnostic tools.",
    categories: [
      "Medical Supplies",
      "Active Pharmaceutical Ingredients – Human & Veterinary",
      "Filters",
    ],
  },
  {
    slug: "industrial-manufacturing-units",
    name: "Industrial & Manufacturing Units",
    icon: "Factory",
    description: "Supplying bulk chemicals for various industrial applications.",
    categories: ["Industrial Chemicals", "Perfumery Chemicals", "Nutraceuticals", "Filters"],
  },
] as const;

export const INDUSTRIES_NOTE =
  "We understand that each industry has unique requirements, which is why we offer customized solutions and bulk supply options.";

/* ── Quality Assurance & Safety (profile page 7) ──────────────────────── */

export const QUALITY_INTRO =
  "At Sohail Chemical & Scientific Stores, quality and safety are our top priorities.";

export const QUALITY_POINTS = [
  {
    icon: "FlaskConical",
    title: "Rigorous Product Testing",
    text: "Rigorous testing of all products before distribution.",
  },
  {
    icon: "BadgeCheck",
    title: "ISO-Certified Manufacturers",
    text: "Sourcing from ISO-certified manufacturers to maintain industry compliance.",
  },
  {
    icon: "ClipboardCheck",
    title: "GMP & ASTM Standards",
    text: "Good Manufacturing Practices (GMP) and ASTM standards compliance.",
  },
  {
    icon: "FileText",
    title: "MSDS Provided",
    text: "Material Safety Data Sheets (MSDS) provided with all chemical products.",
  },
  {
    icon: "PackageSearch",
    title: "Handling & Storage Guidance",
    text: "Expert guidance on handling, storage, and disposal of hazardous materials.",
  },
  {
    icon: "HardHat",
    title: "Protective Gear & Spill Management",
    text: "Protective gear and spill management solutions to enhance laboratory and workplace safety.",
  },
] as const;

export const QUALITY_CLOSING =
  "We believe in delivering only the most reliable and high-quality products to our customers.";

/* ── Why Choose Us (profile page 8) ───────────────────────────────────── */

export const WHY_CHOOSE_INTRO =
  "Choosing the right supplier is crucial — here's why Sohail Chemical & Scientific Stores is the best choice:";

export const WHY_CHOOSE_US = [
  {
    icon: "Award",
    title: "Over 30 Years of Expertise",
    text: "A trusted name in the industry since 1993.",
  },
  {
    icon: "Ship",
    title: "Direct Importing & Cost Savings",
    text: "We import and clear customs through our sister company Trade Wheel, allowing us to offer lower prices than competitors.",
  },
  {
    icon: "ShieldCheck",
    title: "Certified & High-Quality Products",
    text: "Every product meets international standards for reliability and safety.",
  },
  {
    icon: "Layers",
    title: "Diverse Product Range",
    text: "From HPLC solvents to industrial chemicals, we have it all.",
  },
  {
    icon: "Truck",
    title: "Fast & Reliable Delivery",
    text: "A strong supply chain ensures on-time delivery across industries.",
  },
  {
    icon: "Headset",
    title: "Customer-Centric Approach",
    text: "Expert support, flexible purchasing options, and customized solutions.",
  },
] as const;

export const WHY_CHOOSE_CLOSING =
  "With a proven track record of excellence, we continue to serve thousands of satisfied clients.";

/* ── Direct Importing Advantage (profile pages 1 & 8) ─────────────────── */

export const IMPORTING = {
  heading: "Direct Importing Advantage",
  body: [
    "We import all our products directly from leading manufacturers worldwide, and handle custom clearance and duties through our sister company, Trade Wheel.",
    "This allows us to eliminate middlemen costs, ensuring our customers get the best quality at the most competitive prices — and a strong supply chain that delivers on time across industries.",
  ],
  points: [
    {
      icon: "Globe2",
      title: "Sourced Worldwide",
      text: "All products imported directly from leading manufacturers worldwide.",
    },
    {
      icon: "FileCheck2",
      title: "Customs Handled In-House",
      text: "Custom clearance and duties handled through our sister company, Trade Wheel.",
    },
    {
      icon: "TrendingDown",
      title: "No Middlemen Costs",
      text: "Eliminating middlemen costs so you get the best quality at the most competitive prices.",
    },
  ],
} as const;

/* ── Ordering & Delivery Process (profile page 9) ─────────────────────── *
 * Adapted for the quotation workflow — the meaning of each step is
 * unchanged from the profile.                                            */

export const ORDER_PROCESS = [
  {
    icon: "Search",
    title: "Browse & Select Products",
    text: "Explore our extensive catalogue online, contact us, or visit our store.",
  },
  {
    icon: "ClipboardList",
    title: "Request a Quote",
    text: "Add what you need to your Quote Basket and send one combined request — or place your requirement by phone or in person. We offer bulk purchasing and customized packaging options.",
  },
  {
    icon: "FileCheck2",
    title: "Confirmation & Payment",
    text: "Our team confirms availability and pricing with you directly. Multiple payment methods ensure a smooth transaction process.",
  },
  {
    icon: "Truck",
    title: "Fast & Reliable Delivery",
    text: "Our efficient logistics ensure safe and timely delivery of products.",
  },
  {
    icon: "Headset",
    title: "Customer Support",
    text: "Our expert team is available for any inquiries, returns, or safety guidelines.",
  },
] as const;

export const ORDER_PROCESS_CLOSING =
  "We ensure a seamless purchasing experience, prioritizing efficiency and customer satisfaction.";
