import { COMPANY } from "@/lib/company";
import { SETTINGS_DEFAULTS } from "@/lib/settings-defaults";

export type PhoneEntry = {
  display: string;
  tel: string;
};

export type ResolvedSiteSettings = {
  companyName: string;
  companyTagline: string;
  website: string;
  websiteUrl: string;
  email: string;
  phones: PhoneEntry[];
  whatsapp: string;
  whatsappDisplay: string;
  address: string;
  mapEmbedUrl: string;
  mapLinkUrl: string;
  navbarStripe: string;
};

/** Normalize a phone string into a tel: href (adds +92 for local PK 0-prefixed numbers). */
export function toTelHref(display: string): string {
  const trimmed = display.trim();
  if (!trimmed) return "";
  if (trimmed.startsWith("+")) {
    return `+${trimmed.slice(1).replace(/\D/g, "")}`;
  }
  const digits = trimmed.replace(/\D/g, "");
  if (digits.startsWith("00")) return `+${digits.slice(2)}`;
  if (digits.startsWith("0")) return `+92${digits.slice(1)}`;
  return `+${digits}`;
}

/** Normalize a WhatsApp number to digits only (for https://wa.me/<digits>). */
export function sanitizeWhatsappDigits(value: string): string {
  const digits = value.replace(/\D/g, "");
  if (digits.startsWith("00")) return digits.slice(2);
  if (digits.startsWith("092") && digits.length >= 12) return digits.slice(1);
  if (digits.startsWith("0")) return `92${digits.slice(1)}`;
  return digits;
}

/** Format a WhatsApp digits string into a readable display number. */
export function formatWhatsappDisplay(digits: string): string {
  if (/^923\d{9}$/.test(digits)) {
    return `0${digits.slice(2, 5)}-${digits.slice(5)}`;
  }
  return digits ? `+${digits}` : COMPANY.whatsappDisplay;
}

/** Build a https://wa.me/... link for any WhatsApp number. */
export function buildWhatsappLink(whatsappDigits: string, message?: string): string {
  const clean = sanitizeWhatsappDigits(whatsappDigits) || COMPANY.whatsapp;
  const base = `https://wa.me/${clean}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}

export function resolveSiteSettings(
  raw?: Record<string, string | null | undefined>,
): ResolvedSiteSettings {
  const get = (key: keyof typeof SETTINGS_DEFAULTS) => {
    const v = raw?.[key]?.trim();
    return v && v.length > 0 ? v : SETTINGS_DEFAULTS[key];
  };

  const companyName = get("company_name");
  const companyTagline = get("company_tagline");
  const website = get("company_website");
  const websiteUrl = /^https?:\/\//i.test(website) ? website : `https://${website}`;
  const email = get("contact_email");
  const address = get("contact_address");
  const navbarStripe = get("navbar_stripe");

  // Collect non-empty phone numbers; if all three are blank in DB, fall back to defaults.
  const rawPhones = [
    raw?.contact_phone,
    raw?.contact_phone_2,
    raw?.contact_phone_3,
  ]
    .map((p) => p?.trim() ?? "")
    .filter(Boolean);

  const phoneDisplays =
    rawPhones.length > 0
      ? rawPhones
      : [
          SETTINGS_DEFAULTS.contact_phone,
          SETTINGS_DEFAULTS.contact_phone_2,
          SETTINGS_DEFAULTS.contact_phone_3,
        ];

  const phones: PhoneEntry[] = phoneDisplays.map((display) => ({
    display,
    tel: toTelHref(display),
  }));

  const whatsapp =
    sanitizeWhatsappDigits(get("contact_whatsapp")) || COMPANY.whatsapp;
  const whatsappDisplay = formatWhatsappDisplay(whatsapp);

  const mapQuery = encodeURIComponent(
    address.toLowerCase().includes("pakistan")
      ? address
      : `${address}, ${COMPANY.address.countryName}`,
  );

  return {
    companyName,
    companyTagline,
    website,
    websiteUrl,
    email,
    phones,
    whatsapp,
    whatsappDisplay,
    address,
    mapEmbedUrl: `https://www.google.com/maps?q=${mapQuery}&output=embed`,
    mapLinkUrl: `https://www.google.com/maps/search/?api=1&query=${mapQuery}`,
    navbarStripe,
  };
}

export const DEFAULT_SITE_SETTINGS: ResolvedSiteSettings = resolveSiteSettings();
