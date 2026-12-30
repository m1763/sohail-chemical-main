/**
 * Product taxonomy for Sohail Chemical & Scientific Stores.
 *
 * Two groups of categories:
 *
 *  • "equipment" — the 14 categories the client supplied photography for. These
 *    hold the products imported from the supplied price list.
 *  • "chemical"  — the chemical ranges named in the official company profile.
 *    The price list contains no chemicals, so these are quote-only ranges until
 *    the client supplies a chemical product list.
 *
 * Nothing here is invented: category names come from the supplied image set and
 * the company profile, and descriptions come from the profile where it gives
 * one.
 */

export type CategoryGroup = "equipment" | "chemical";

export type CatalogueCategory = {
  /** Display name — also the value stored on Product.category. */
  name: string;
  slug: string;
  /** lucide-react icon name */
  icon: string;
  /** Short label for compact cards and filter chips. */
  short: string;
  /** Description — only where the source supplies one. */
  description: string | null;
  group: CategoryGroup;
  /** Supplied category photograph, used as the product image fallback. */
  image: string | null;
  imageAlt: string | null;
};

/* ── Equipment categories (client-supplied photography) ────────────────── */

export const EQUIPMENT_CATEGORIES: CatalogueCategory[] = [
  {
    name: "Laboratory Glassware & Labware",
    slug: "laboratory-glassware-labware",
    icon: "TestTubes",
    short: "Glassware & Labware",
    description:
      "Borosilicate glassware for educational and professional research — flasks, beakers, burettes, cylinders, condensers and joints.",
    group: "equipment",
    image: "/categories/laboratory-glassware-labware.webp",
    imageAlt:
      "Laboratory borosilicate glassware — beakers, conical and volumetric flasks, measuring cylinder and burette on a laboratory bench",
  },
  {
    name: "Analytical & Testing Instruments",
    slug: "analytical-testing-instruments",
    icon: "Ruler",
    short: "Analytical Instruments",
    description:
      "Measuring instruments for precision analysis — spectrophotometers, polarimeters, refractometers, pH and conductivity meters, balances and HPLC columns.",
    group: "equipment",
    image: "/categories/analytical-testing-instruments.webp",
    imageAlt: "Analytical laboratory instruments and digital testing equipment on a laboratory bench",
  },
  {
    name: "Centrifuges, Shakers & Stirrers",
    slug: "centrifuges-shakers-stirrers",
    icon: "Disc3",
    short: "Centrifuges & Shakers",
    description:
      "Centrifuges, orbital and reciprocal shakers, magnetic stirrers, homogenisers, mixers and laboratory grinders.",
    group: "equipment",
    image: "/categories/centrifuges-shakers-stirrers.webp",
    imageAlt: "Laboratory centrifuge, orbital shaker and magnetic stirrer equipment",
  },
  {
    name: "Ovens, Incubators & Heating Equipment",
    slug: "ovens-incubators-heating-equipment",
    icon: "Flame",
    short: "Ovens & Incubators",
    description:
      "Drying ovens, incubators, furnaces, heating mantles, hot plates, water baths, growth and stability chambers.",
    group: "equipment",
    image: "/categories/ovens-incubators-heating-equipment.webp",
    imageAlt: "Laboratory drying oven and incubator heating equipment",
  },
  {
    name: "Filtration, Distillation & Pumps",
    slug: "filtration-distillation-pumps",
    icon: "Filter",
    short: "Filtration & Pumps",
    description:
      "Filtration assemblies, distillation and Kjeldahl units, rotary evaporators, water stills, ultrasonic cleaners, chillers and vacuum, dosing and peristaltic pumps.",
    group: "equipment",
    image: "/categories/filtration-distillation-pumps.webp",
    imageAlt: "Laboratory filtration and distillation apparatus with vacuum pump",
  },
  {
    name: "Microscopes & Optical Equipment",
    slug: "microscopes-optical-equipment",
    icon: "Microscope",
    short: "Microscopes & Optics",
    description:
      "Monocular, binocular, trinocular, stereo, fluorescence and polarising microscopes, digital microscopes, projection equipment and optical accessories.",
    group: "equipment",
    image: "/categories/microscopes-optical-equipment.webp",
    imageAlt: "Laboratory binocular microscope and optical equipment",
  },
  {
    name: "Anatomical Models",
    slug: "anatomical-models",
    icon: "Boxes",
    short: "Anatomical Models",
    description:
      "Human skeletons, skulls, torsos, organ and joint models for teaching anatomy in schools, colleges and medical institutions.",
    group: "equipment",
    image: "/categories/anatomical-models.webp",
    imageAlt: "Anatomical teaching models including a human skeleton and organ models",
  },
  {
    name: "Pharmaceutical Production & Quality-Control Equipment",
    slug: "pharmaceutical-production-qc-equipment",
    icon: "Pill",
    short: "Pharma Production & QC",
    description:
      "Tablet and capsule machinery, dissolution and disintegration testers, filling and sealing machines and pharmaceutical quality-control apparatus.",
    group: "equipment",
    image: "/categories/pharmaceutical-production-qc-equipment.webp",
    imageAlt: "Pharmaceutical production and quality-control equipment",
  },
  {
    name: "Educational Physics Equipment",
    slug: "educational-physics-equipment",
    icon: "GraduationCap",
    short: "Physics Equipment",
    description:
      "Laboratory kits and apparatus for schools and universities — electricity and magnetism, optics, mechanics and measurement.",
    group: "equipment",
    image: "/categories/educational-physics-equipment.webp",
    imageAlt: "Educational physics laboratory equipment for schools and universities",
  },
  {
    name: "Water Testing & Environmental Analysis Equipment",
    slug: "water-testing-environmental-analysis",
    icon: "Droplet",
    short: "Water & Environmental",
    description:
      "Instruments for water and environmental analysis — turbidity, dissolved oxygen, COD and BOD, jar test apparatus, weather instruments and air sampling.",
    group: "equipment",
    image: "/categories/water-testing-environmental-analysis.webp",
    imageAlt: "Water testing and environmental analysis instruments",
  },
  {
    name: "Microbiology & Sterilization Equipment",
    slug: "microbiology-sterilization-equipment",
    icon: "ShieldCheck",
    short: "Microbiology & Sterilization",
    description:
      "Autoclaves and sterilizers, laminar flow and biosafety cabinets, fume hoods, colony counters, PCR and thermal cyclers, microtomes and histology equipment.",
    group: "equipment",
    image: "/categories/microbiology-sterilization-equipment.webp",
    imageAlt: "Microbiology and sterilization equipment including an autoclave and laminar flow cabinet",
  },
  {
    name: "Agriculture & Soil-Testing Equipment",
    slug: "agriculture-soil-testing-equipment",
    icon: "Wheat",
    short: "Agriculture & Soil",
    description:
      "Soil and grain testing instruments, moisture meters, seed and leaf analysis equipment and milk analysers.",
    group: "equipment",
    image: "/categories/agriculture-soil-testing-equipment.webp",
    imageAlt: "Agriculture and soil-testing laboratory equipment",
  },
  {
    name: "Laboratory Consumables & Plasticware",
    slug: "laboratory-consumables-plasticware",
    icon: "Package",
    short: "Consumables & Plasticware",
    description:
      "Disposable laboratory supplies, plasticware and porcelainware, filter and pH papers, membrane and syringe filters, PTFE labware and laboratory accessories.",
    group: "equipment",
    image: "/categories/laboratory-consumables-plasticware.webp",
    imageAlt: "Laboratory consumables and plasticware including pipette tips, tubes and filters",
  },
  {
    name: "Medical Diagnostic & Hospital Equipment",
    slug: "medical-diagnostic-hospital-equipment",
    icon: "Stethoscope",
    short: "Medical & Hospital",
    description:
      "Diagnostic tools and hospital equipment — analysers, blood cell counters, liquid nitrogen containers, micro-syringes and clinical laboratory supplies.",
    group: "equipment",
    image: "/categories/medical-diagnostic-hospital-equipment.webp",
    imageAlt: "Medical diagnostic and hospital laboratory equipment",
  },
];

/* ── Chemical ranges from the company profile (quote-only) ─────────────── */

export const CHEMICAL_CATEGORIES: CatalogueCategory[] = [
  {
    name: "Laboratory Chemicals",
    slug: "laboratory-chemicals",
    icon: "FlaskConical",
    short: "Lab Chemicals",
    description: null,
    group: "chemical",
    image: "/sections/laboratory-chemicals.webp",
    imageAlt: "High-purity laboratory chemicals in amber and clear reagent bottles",
  },
  {
    name: "HPLC Solvents",
    slug: "hplc-solvents",
    icon: "Droplets",
    short: "HPLC Solvents",
    description: "High-purity solvents for analytical applications.",
    group: "chemical",
    image: "/sections/laboratory-chemicals.webp",
    imageAlt: "High-purity HPLC solvents in laboratory reagent bottles",
  },
  {
    name: "Research-Grade Chemicals",
    slug: "research-grade-chemicals",
    icon: "Beaker",
    short: "Research Grade",
    description: "Premium chemicals for laboratories and industrial R&D.",
    group: "chemical",
    image: "/sections/laboratory-chemicals.webp",
    imageAlt: "Research-grade chemicals for laboratory and industrial R&D",
  },
  {
    name: "99.999% Metals",
    slug: "99999-metals",
    icon: "Atom",
    short: "99.999% Metals",
    description: "High-purity metals for advanced research applications.",
    group: "chemical",
    image: "/sections/laboratory-chemicals.webp",
    imageAlt: "High-purity metals for advanced research applications",
  },
  {
    name: "Industrial Chemicals",
    slug: "industrial-chemicals",
    icon: "Factory",
    short: "Industrial Chemicals",
    description:
      "Acids and solvents, dyes and pigments, pharmaceutical raw materials, water treatment chemicals, adhesives and resins, and food-grade chemicals.",
    group: "chemical",
    image: "/sections/direct-importing.webp",
    imageAlt: "Industrial chemical supply in bulk containers",
  },
  {
    name: "Active Pharmaceutical Ingredients – Human & Veterinary",
    slug: "active-pharmaceutical-ingredients",
    icon: "Pill",
    short: "API – Human & Veterinary",
    description: null,
    group: "chemical",
    image: "/sections/laboratory-chemicals.webp",
    imageAlt: "Active pharmaceutical ingredients for human and veterinary manufacturing",
  },
  {
    name: "Nutraceuticals",
    slug: "nutraceuticals",
    icon: "Leaf",
    short: "Nutraceuticals",
    description: null,
    group: "chemical",
    image: "/sections/laboratory-chemicals.webp",
    imageAlt: "Nutraceutical raw materials",
  },
  {
    name: "Perfumery Chemicals",
    slug: "perfumery-chemicals",
    icon: "Sparkles",
    short: "Perfumery Chemicals",
    description: null,
    group: "chemical",
    image: "/sections/laboratory-chemicals.webp",
    imageAlt: "Perfumery chemicals and aroma ingredients",
  },
];

export const CATEGORIES: CatalogueCategory[] = [
  ...EQUIPMENT_CATEGORIES,
  ...CHEMICAL_CATEGORIES,
];

export const CATEGORY_NAMES = CATEGORIES.map((c) => c.name);

const BY_NAME = new Map(CATEGORIES.map((c) => [c.name, c]));
const BY_SLUG = new Map(CATEGORIES.map((c) => [c.slug, c]));

export function categoryByName(name?: string | null) {
  return name ? BY_NAME.get(name) : undefined;
}

export function categoryBySlug(slug?: string | null) {
  return slug ? BY_SLUG.get(slug) : undefined;
}

/**
 * Retired category names from the earlier profile-only taxonomy, mapped to the
 * category that replaced them. Keeps older links and bookmarks working.
 */
export const CATEGORY_ALIASES: Record<string, string> = {
  Glassware: "Laboratory Glassware & Labware",
  "Scientific Equipment": "Analytical & Testing Instruments",
  "Medical Supplies": "Medical Diagnostic & Hospital Equipment",
  "Educational Lab Kits": "Educational Physics Equipment",
  "Lab Models": "Anatomical Models",
  Filters: "Filtration, Distillation & Pumps",
};

export function resolveCategoryName(name?: string | null) {
  if (!name) return null;
  if (BY_NAME.has(name)) return name;
  return CATEGORY_ALIASES[name] ?? name;
}

/** Category photograph for a product that has no image of its own. */
export function categoryImage(categoryName?: string | null) {
  const cat = categoryByName(resolveCategoryName(categoryName));
  return cat?.image ?? null;
}

export function categoryImageAlt(categoryName?: string | null) {
  const cat = categoryByName(resolveCategoryName(categoryName));
  return cat?.imageAlt ?? null;
}

/* ── Homepage / marketing section imagery ─────────────────────────────── */

export const SECTION_IMAGES = {
  hero: {
    src: "/sections/hero.webp",
    alt: "Scientist working in a modern analytical laboratory with borosilicate glassware, test tubes and a microscope",
  },
  aboutTeam: {
    src: "/sections/about-team.webp",
    alt: "The Sohail Chemical & Scientific Stores laboratory team at work",
  },
  laboratoryChemicals: {
    src: "/sections/laboratory-chemicals.webp",
    alt: "High-purity laboratory and research chemicals in reagent bottles",
  },
  scientificEquipment: {
    src: "/sections/scientific-equipment.webp",
    alt: "Scientific equipment and laboratory glassware arranged on a bench",
  },
  medicalSupplies: {
    src: "/sections/medical-supplies.webp",
    alt: "Medical and healthcare supplies including diagnostic tools and sterile disposables",
  },
  qualitySafety: {
    src: "/sections/quality-safety.webp",
    alt: "Laboratory quality assurance and safety — technician in protective equipment testing samples",
  },
  directImporting: {
    src: "/sections/direct-importing.webp",
    alt: "Direct importing, bulk supply and delivery of chemicals and laboratory equipment",
  },
} as const;

/** Industry photographs, keyed by the industry slugs in lib/company.ts. */
export const INDUSTRY_IMAGES: Record<string, { src: string; alt: string }> = {
  "educational-institutions": {
    src: "/industries/educational-institutions.webp",
    alt: "Students working in a school laboratory with microscopes and glassware",
  },
  "research-laboratories": {
    src: "/industries/research-laboratories.webp",
    alt: "Researchers working in a modern research laboratory",
  },
  "healthcare-medical-facilities": {
    src: "/industries/healthcare-medical-facilities.webp",
    alt: "Clinical laboratory staff in a healthcare facility",
  },
  "industrial-manufacturing-units": {
    src: "/industries/industrial-manufacturing-units.webp",
    alt: "Industrial manufacturing plant using bulk chemicals",
  },
};

/* ── Profile "Products & Services" groupings (marketing sections) ──────── */

export type CatalogueEntry = {
  name: string;
  slug: string;
  /** Category this entry links through to. */
  category: string;
  description: string | null;
  icon: string;
  section?: string;
};

export const NO_DESCRIPTION_FALLBACK =
  "Part of our supply range. Request a quote for available grades, pack sizes and specifications.";

/**
 * The product types the company profile names explicitly, with the profile's
 * own descriptions. Used by the themed homepage sections; each links to the
 * category that now carries those products.
 */
export const CATALOGUE: CatalogueEntry[] = [
  /* Laboratory & Research Chemicals — profile page 4 */
  {
    name: "HPLC Solvents",
    slug: "hplc-solvents",
    category: "HPLC Solvents",
    description: "High-purity solvents for analytical applications.",
    icon: "Droplets",
    section: "Laboratory & Research Chemicals",
  },
  {
    name: "Research-Grade Chemicals",
    slug: "research-grade-chemicals",
    category: "Research-Grade Chemicals",
    description: "Premium chemicals for laboratories and industrial R&D.",
    icon: "Beaker",
    section: "Laboratory & Research Chemicals",
  },
  {
    name: "99.999% Pure Metals",
    slug: "99999-pure-metals",
    category: "99.999% Metals",
    description: "High-purity metals for advanced research applications.",
    icon: "Atom",
    section: "Laboratory & Research Chemicals",
  },

  /* Industrial Chemicals — profile page 4 */
  {
    name: "Acids & Solvents",
    slug: "acids-and-solvents",
    category: "Industrial Chemicals",
    description: "Essential for industrial processes and chemical formulations.",
    icon: "FlaskConical",
    section: "Industrial Chemicals",
  },
  {
    name: "Dyes & Pigments",
    slug: "dyes-and-pigments",
    category: "Industrial Chemicals",
    description: "Used in textiles, plastics, and coatings industries.",
    icon: "Palette",
    section: "Industrial Chemicals",
  },
  {
    name: "Raw Materials for Pharmaceuticals",
    slug: "raw-materials-for-pharmaceuticals",
    category: "Industrial Chemicals",
    description: "High-quality ingredients for drug manufacturing.",
    icon: "Pill",
    section: "Industrial Chemicals",
  },
  {
    name: "Water Treatment Chemicals",
    slug: "water-treatment-chemicals",
    category: "Industrial Chemicals",
    description: "Solutions for industrial and municipal water treatment.",
    icon: "Droplet",
    section: "Industrial Chemicals",
  },
  {
    name: "Adhesives & Resins",
    slug: "adhesives-and-resins",
    category: "Industrial Chemicals",
    description: "Used in construction, packaging, and automotive industries.",
    icon: "Layers",
    section: "Industrial Chemicals",
  },
  {
    name: "Food-Grade Chemicals",
    slug: "food-grade-chemicals",
    category: "Industrial Chemicals",
    description: "Safe and approved chemicals for food processing and preservation.",
    icon: "Wheat",
    section: "Industrial Chemicals",
  },

  /* Scientific Equipment & Lab Essentials — profile page 4 */
  {
    name: "Microscopes",
    slug: "microscopes",
    category: "Microscopes & Optical Equipment",
    description: "For educational and professional research.",
    icon: "Microscope",
    section: "Scientific Equipment & Lab Essentials",
  },
  {
    name: "Centrifuges",
    slug: "centrifuges",
    category: "Centrifuges, Shakers & Stirrers",
    description: "For educational and professional research.",
    icon: "Disc3",
    section: "Scientific Equipment & Lab Essentials",
  },
  {
    name: "Glassware",
    slug: "glassware",
    category: "Laboratory Glassware & Labware",
    description: "For educational and professional research.",
    icon: "TestTubes",
    section: "Scientific Equipment & Lab Essentials",
  },
  {
    name: "Measuring Instruments",
    slug: "measuring-instruments",
    category: "Analytical & Testing Instruments",
    description: "For precision analysis.",
    icon: "Ruler",
    section: "Scientific Equipment & Lab Essentials",
  },
  {
    name: "Laboratory Kits for Schools & Universities",
    slug: "laboratory-kits-for-schools-and-universities",
    category: "Educational Physics Equipment",
    description: "Laboratory kits for schools and universities.",
    icon: "GraduationCap",
    section: "Scientific Equipment & Lab Essentials",
  },

  /* Medical & Healthcare Supplies — profile page 4 */
  {
    name: "Diagnostic Tools",
    slug: "diagnostic-tools",
    category: "Medical Diagnostic & Hospital Equipment",
    description: "For hospitals and clinics.",
    icon: "Stethoscope",
    section: "Medical & Healthcare Supplies",
  },
  {
    name: "Sterilization Equipment",
    slug: "sterilization-equipment",
    category: "Microbiology & Sterilization Equipment",
    description: "For hospitals and clinics.",
    icon: "ShieldCheck",
    section: "Medical & Healthcare Supplies",
  },
  {
    name: "Safety Gear",
    slug: "safety-gear",
    category: "Laboratory Consumables & Plasticware",
    description: "For hospitals and clinics.",
    icon: "HardHat",
    section: "Medical & Healthcare Supplies",
  },
  {
    name: "Disposable Lab Supplies",
    slug: "disposable-lab-supplies",
    category: "Laboratory Consumables & Plasticware",
    description: "For secure handling of biological samples.",
    icon: "Syringe",
    section: "Medical & Healthcare Supplies",
  },
];

export const CATALOGUE_SECTIONS = [
  {
    key: "Laboratory & Research Chemicals",
    heading: "Laboratory & Research Chemicals",
    icon: "Beaker",
    image: SECTION_IMAGES.laboratoryChemicals,
  },
  {
    key: "Industrial Chemicals",
    heading: "Industrial Chemicals",
    icon: "Factory",
    image: SECTION_IMAGES.directImporting,
  },
  {
    key: "Scientific Equipment & Lab Essentials",
    heading: "Scientific Equipment & Lab Essentials",
    icon: "Microscope",
    image: SECTION_IMAGES.scientificEquipment,
  },
  {
    key: "Medical & Healthcare Supplies",
    heading: "Medical & Healthcare Supplies",
    icon: "Stethoscope",
    image: SECTION_IMAGES.medicalSupplies,
  },
] as const;

export function entriesInSection(key: string) {
  return CATALOGUE.filter((e) => e.section === key);
}
