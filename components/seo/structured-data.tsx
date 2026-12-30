import { COMPANY, MAP_LINK_URL } from "@/lib/company";
import { SITE_URL } from "@/lib/seo";

function JsonLd({ data }: { data: Record<string, unknown> }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}

const LOGO = `${SITE_URL}/brand/icon-512.png`;

const POSTAL_ADDRESS = {
  "@type": "PostalAddress",
  streetAddress: COMPANY.address.street,
  addressLocality: COMPANY.address.city,
  addressRegion: COMPANY.address.region,
  addressCountry: COMPANY.address.country,
};

const DESCRIPTION =
  "Established in 1993, Sohail Chemical & Scientific Stores is a supplier of high-quality chemicals, scientific equipment and medical supplies to educational institutions, research laboratories, healthcare providers and industrial sectors.";

export function OrganizationSchema() {
  return (
    <JsonLd
      data={{
        "@context": "https://schema.org",
        "@type": "Organization",
        "@id": `${SITE_URL}/#organization`,
        name: COMPANY.name,
        alternateName: COMPANY.shortName,
        url: SITE_URL,
        logo: LOGO,
        image: LOGO,
        description: DESCRIPTION,
        foundingDate: String(COMPANY.established),
        slogan: COMPANY.tagline,
        email: COMPANY.email,
        telephone: COMPANY.phones.map((p) => p.tel),
        address: POSTAL_ADDRESS,
        contactPoint: COMPANY.phones.map((p) => ({
          "@type": "ContactPoint",
          telephone: p.tel,
          contactType: "sales",
          email: COMPANY.email,
          areaServed: "PK",
          availableLanguage: ["English", "Urdu"],
        })),
      }}
    />
  );
}

export function LocalBusinessSchema() {
  return (
    <JsonLd
      data={{
        "@context": "https://schema.org",
        "@type": "LocalBusiness",
        "@id": `${SITE_URL}/#localbusiness`,
        name: COMPANY.name,
        url: SITE_URL,
        image: LOGO,
        logo: LOGO,
        description: DESCRIPTION,
        email: COMPANY.email,
        telephone: COMPANY.phones[0].tel,
        address: POSTAL_ADDRESS,
        hasMap: MAP_LINK_URL,
        areaServed: { "@type": "Country", name: "Pakistan" },
        parentOrganization: { "@id": `${SITE_URL}/#organization` },
      }}
    />
  );
}

export function WebsiteSchema() {
  return (
    <JsonLd
      data={{
        "@context": "https://schema.org",
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        name: COMPANY.name,
        url: SITE_URL,
        description: DESCRIPTION,
        publisher: { "@id": `${SITE_URL}/#organization` },
        potentialAction: {
          "@type": "SearchAction",
          target: {
            "@type": "EntryPoint",
            urlTemplate: `${SITE_URL}/products?search={search_term_string}`,
          },
          "query-input": "required name=search_term_string",
        },
      }}
    />
  );
}

/**
 * Product schema.
 *
 * Deliberately contains NO `offers`, `price` or `priceCurrency`: the site does
 * not publish pricing, and emitting price fields without valid public pricing
 * would be inaccurate. Add an `offers` block here only if real public pricing
 * is introduced later.
 */
export function ProductSchema({
  product,
}: {
  product: {
    id: string;
    name: string;
    shortDesc?: string | null;
    description?: string | null;
    category: string;
    brand?: string | null;
    image?: string | null;
    casNumber?: string | null;
  };
}) {
  const data: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    category: product.category,
    sku: product.id,
    url: `${SITE_URL}/products/${product.id}`,
    image: product.image
      ? product.image.startsWith("http")
        ? product.image
        : `${SITE_URL}${product.image}`
      : LOGO,
  };

  const description = product.description?.trim() || product.shortDesc?.trim();
  if (description) data.description = description;
  if (product.brand) data.brand = { "@type": "Brand", name: product.brand };
  if (product.casNumber) {
    data.additionalProperty = [
      { "@type": "PropertyValue", name: "CAS Number", value: product.casNumber },
    ];
  }
  data.seller = { "@id": `${SITE_URL}/#organization` };

  return <JsonLd data={data} />;
}

export function BreadcrumbSchema({
  items,
}: {
  items: { name: string; path: string }[];
}) {
  return (
    <JsonLd
      data={{
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: items.map((item, i) => ({
          "@type": "ListItem",
          position: i + 1,
          name: item.name,
          item: `${SITE_URL}${item.path === "/" ? "" : item.path}`,
        })),
      }}
    />
  );
}
