/**
 * Default/fallback values for site settings.
 * These are shown when the DB has no value saved yet, and are editable from
 * the admin Settings page.
 *
 * All values are taken from the official company profile — see lib/company.ts,
 * which is the canonical source for company facts.
 */
import { COMPANY } from "./company";

export const SETTINGS_DEFAULTS = {
  contact_phone: COMPANY.phones[0].display,
  contact_phone_2: COMPANY.phones[1].display,
  contact_phone_3: COMPANY.phones[2].display,
  contact_email: COMPANY.email,
  contact_whatsapp: COMPANY.whatsapp,
  contact_address: COMPANY.address.full,
  company_name: COMPANY.name,
  company_tagline: COMPANY.tagline,
  company_website: COMPANY.website,

  // Announcement stripe — pipe-separated items
  navbar_stripe: [
    `Established ${COMPANY.established}`,
    "Chemicals · Scientific Equipment · Medical Supplies",
    "Direct Imports from Leading Manufacturers Worldwide",
    "Bulk & Customized Supply Options",
  ].join(" | "),
};

export type SettingsDefaults = typeof SETTINGS_DEFAULTS;
