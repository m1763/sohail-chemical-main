/**
 * Client logos, extracted from the two "Our Clients" pages of the official
 * company profile PDF (pages 5 and 6 of the profile).
 *
 * All 21 logos are used exactly as supplied — trimmed of page whitespace only,
 * with original aspect ratios preserved. Names are read from the logos
 * themselves; nothing here is invented and no testimonials are implied.
 */

export type Client = {
  /** Name as it appears in the logo artwork. */
  name: string;
  /** File in /public/clients */
  file: string;
  /** Intrinsic size of the optimized asset — set so images never shift layout. */
  width: number;
  height: number;
};

export const CLIENTS: Client[] = [
  { name: "Abdul Wali Khan University Mardan", file: "abdul-wali-khan-university-mardan.png", width: 359, height: 360 },
  { name: "Al-Noor Trust Eye Hospital", file: "al-noor-trust-eye-hospital.png", width: 360, height: 337 },
  { name: "Beaconhouse School System", file: "beaconhouse-school-system.png", width: 360, height: 316 },
  { name: "Bestway Cement", file: "bestway-cement.png", width: 311, height: 360 },
  { name: "COMSATS University Islamabad", file: "comsats-university-islamabad.png", width: 360, height: 358 },
  { name: "International Islamic University Islamabad", file: "international-islamic-university-islamabad.png", width: 360, height: 355 },
  { name: "Pak-Turk Maarif International Schools & Colleges", file: "pak-turk-maarif-international-schools-colleges.png", width: 360, height: 333 },
  { name: "Al-Amir Foundation Education System", file: "al-amir-foundation-education-system.png", width: 360, height: 358 },
  { name: "Quaid-e-Azam International Hospital", file: "quaid-e-azam-international-hospital.png", width: 360, height: 228 },
  { name: "Telecom Foundation", file: "telecom-foundation.png", width: 289, height: 360 },
  { name: "Value", file: "value.png", width: 350, height: 360 },
  { name: "Wilson's Pharmaceuticals", file: "wilsons-pharmaceuticals.png", width: 360, height: 259 },
  { name: "Werrick Pharmaceuticals", file: "werrick-pharmaceuticals.png", width: 360, height: 255 },
  { name: "Shaigan", file: "shaigan.png", width: 300, height: 360 },
  { name: "Panacea Pharmaceuticals", file: "panacea-pharmaceuticals.png", width: 360, height: 169 },
  { name: "Pir Mehr Ali Shah Arid Agriculture University Rawalpindi", file: "pir-mehr-ali-shah-arid-agriculture-university-rawalpindi.png", width: 360, height: 357 },
  { name: "City Care Hospital", file: "city-care-hospital.png", width: 360, height: 264 },
  { name: "Glitz Pharma", file: "glitz-pharma.png", width: 360, height: 155 },
  { name: "Mohi-ud-Din Islamic University Nerian Sharif", file: "mohi-ud-din-islamic-university-nerian-sharif.png", width: 360, height: 350 },
  { name: "Qurtuba University of Science & Information Technology", file: "qurtuba-university.png", width: 358, height: 360 },
  { name: "Asia Banaspati & Cooking Oil", file: "asia-banaspati-cooking-oil.png", width: 360, height: 360 },
];

/** Short introduction for the clients section — based only on the profile. */
export const CLIENTS_INTRO =
  "Our products serve educational institutions, research laboratories, healthcare and medical facilities, and industrial and manufacturing units across Pakistan.";
