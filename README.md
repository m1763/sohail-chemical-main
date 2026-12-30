# Sohail Chemical & Scientific Stores

B2B product catalogue and quotation portal for **Sohail Chemical & Scientific
Stores** — supplier of chemicals, scientific equipment and medical supplies,
established 1993, Rawalpindi.

The site is **not** a direct-payment online store. It publishes no prices and
takes no payments: customers browse the catalogue, build a **Quote Basket** and
submit a single combined quotation request, which the sales team answers
directly.

---

## Stack

| | |
|---|---|
| Framework | Next.js 14 (App Router) |
| Language | TypeScript |
| Styling | Tailwind CSS + CSS custom properties |
| UI primitives | Radix UI (shadcn/ui) |
| Database | MongoDB via Prisma |
| Auth | NextAuth v5 (credentials) |
| Email | Nodemailer (SMTP) |
| Images | next/image, Cloudinary for admin uploads |

---

## Getting started

```bash
npm install
```

```bash
cp .env.example .env
```

Fill in `DATABASE_URL` and `AUTH_SECRET` at minimum, then:

```bash
npm run db:setup
```

`db:setup` pushes the Prisma schema and seeds the 14 product categories, the
product types named in the company profile, the site settings and (if
`ADMIN_EMAIL` / `ADMIN_PASSWORD` are set) the first admin account.

```bash
npm run dev
```

The site runs at http://localhost:3000, admin at `/admin-login`.

### Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Development server |
| `npm run build` | Production build (`prisma generate` + `next build`) |
| `npm start` | Serve the production build |
| `npm run lint` | ESLint |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run db:push` | Sync the Prisma schema to MongoDB |
| `npm run db:seed` | Seed categories, catalogue, settings, admin user |
| `npm run db:setup` | `db:push` + `db:seed` + `db:import-products` |
| `npm run db:import-products` | Import the supplied price list (idempotent) |
| `npm run db:import-products -- --prune` | …and deactivate products no longer in the source |
| `npm run db:reset -- --force` | Clear catalogue and quote data (keeps users) |

> **MongoDB note** — Prisma's MongoDB connector requires a **replica set**.
> MongoDB Atlas works out of the box; a standalone local `mongod` does not.

---

## Environment variables

See `.env.example` for the full annotated list. Summary:

| Variable | Required | Purpose |
|---|---|---|
| `DATABASE_URL` | ✅ | MongoDB connection string (replica set) |
| `AUTH_SECRET` | ✅ | Signs session tokens (`openssl rand -base64 32`) |
| `NEXT_PUBLIC_BASE_URL` | ✅ in prod | Canonical URLs, sitemap, structured data |
| `SMTP_HOST` / `SMTP_PORT` / `SMTP_USER` / `SMTP_PASS` | for email | Quote + contact notifications |
| `MAIL_FROM` | for email | From address |
| `QUOTE_INBOX` | optional | Where quote requests land (defaults to the company email) |
| `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | for uploads | Admin product image uploads |
| `ADMIN_NAME` / `ADMIN_EMAIL` / `ADMIN_PASSWORD` | first run | Seeds the first admin account |
| `GOOGLE_SITE_VERIFICATION`, `BING_SITE_VERIFICATION`, `YANDEX_VERIFICATION` | optional | Search console verification |

**Without SMTP** quote requests are still saved and visible in the admin panel;
only the notification and acknowledgement emails are skipped (this is logged).

---

## Project structure

```
app/
  (site)/            public site
    page.tsx         homepage
    about/ products/ products/[id]/
    products/category/[slug]/   category landing pages
    categories/
    industries/ quality-safety/ clients/
    quote/           Quote Basket + quotation form
    contact/ faq/ login/ register/ profile/
    privacy-policy/ terms-conditions/
    shipping-policy/ return-policy/
  admin/             admin panel (middleware-protected)
    quotes/ products/ categories/ users/
    social-links/ analytics/ settings/
  admin-login/
  api/               route handlers
components/
  site/              header, footer, cards, SVG lab artwork, quote CTA
  seo/               JSON-LD structured data
  ui/                shadcn/ui primitives
data/
  catalogue.ts       22 categories, section + industry imagery
  clients.ts         the 21 client logos
  price-list-products.json  824 products extracted from the price list
lib/
  company.ts         ⭐ single source of truth for all company facts
  catalogue-source.ts catalogue reads (products, categories, featured, related)
  product-image.ts   product image resolution + category fallback
  enquiry.ts         WhatsApp enquiry formatting (no prices)
  seo.ts  mailer.ts  api-auth.ts  product-meta.ts
prisma/
  schema.prisma  seed.ts
public/
  brand/             logo + favicons extracted from the company profile
  clients/           21 client logos extracted from the company profile
  sections/          homepage, about, quality and importing photography
  industries/        one photograph per industry served
  categories/        14 product-category photographs
assets/originals/    the untouched client-supplied PNGs (not served)
```

### Content source of truth

`lib/company.ts` holds every company fact — address, all four phone numbers,
email, About copy, mission, vision, quality points, why-choose-us, ordering
process — taken from the official company profile PDF. **Edit company content
there**, not in individual pages.

`data/catalogue.ts` holds the 14 categories and the product types the profile
names, with the profile's own descriptions.

---

## How the catalogue works

Products are read by `lib/catalogue-source.ts`:

Products come from the database. If it is briefly unreachable the pages render
their static content (hero, categories, company copy) and log a warning rather
than failing, and the category structure in `data/catalogue.ts` still drives
navigation.

### Importing the supplied price list

The client's **PRICE LIST 2024.02.pdf** has been extracted to
`data/price-list-products.json` (824 products) and is imported by:

```bash
npm run db:import-products
```

The import is **idempotent** — products are keyed on their slug and upserted, so
re-running never creates duplicates. Fields an administrator curates (images,
alt text, featured flag, description, availability) are written only on first
create and never overwritten afterwards, so an import cannot undo their work.

**No pricing was extracted.** The parser identifies the price column purely so
it can be excluded; no value from that column reaches the JSON or the database.

To refresh from a newer price list, re-run the extraction scripts
(see *Re-extracting the price list* below), then run the import again.

### Adding products

Admin → **Products** → *Add product*. Every technical field is optional and is
**hidden on the product page when empty** — nothing is filled with placeholder
content. Available fields:

name, slug, category, subcategory, **model / catalogue number**, short/full
description, manufacturer/brand, chemical formula, CAS number, grade,
purity/concentration, pack sizes, country of origin, applications, storage
instructions, safety information, minimum order quantity, availability,
technical datasheet URL, MSDS/SDS URL, Certificate of Analysis availability,
free-form spec rows, **image gallery with per-image alt text**, icon, sort
order, **featured** flag, visibility.

### Product images

Genuine per-product photography has not been supplied yet, so a product with no
image of its own falls back to its **category photograph**, and the product page
labels it as a category image rather than presenting it as that exact item.

To upload real photographs: Admin → **Products** → edit a product → *Product
images*.

- **Add images** uploads one or many files at once (PNG, JPG or WebP, ≤10MB each)
- The **first image is the main image** — use *Set as main* or the up/down
  arrows to reorder
- Each image has its own **alt text** field
- **Remove** deletes an image from the product

Uploads go to **Cloudinary** via `/api/upload`, so they persist across
deployments and server restarts. Set the three `CLOUDINARY_*` variables to
enable uploading; without them the uploader reports a clear error and products
keep using their category photograph.

Category photographs are managed the same way under Admin → **Categories**,
which also has the *alt text*, *subcategories* and *group* fields.

Catalogue filters (subcategory, brand, country of origin, grade, purity, pack
size, availability) are **derived from the products that actually exist**, so
they populate automatically as products are added and never show empty facets.
There is deliberately **no price filter or price sorting**.

Search covers product name, **model number**, category, subcategory, brand,
origin, CAS number, formula, pack sizes, applications and specification rows.

The architecture is ready for thousands of products: category and product pages
are server-rendered per request, the catalogue is paged at 24 per page, and the
admin table is paged at 50.

---

## Quotation system

1. Customer clicks **Add to Quote** on a product card or detail page, choosing
   quantity, pack size, grade and per-item notes.
2. The Quote Basket persists in the browser (`localStorage`).
3. `/quote` shows the cart, allows editing every line, and collects contact
   details.
4. `POST /api/quotes` validates, stores a `QuoteRequest` with a reference
   (`SCQ-YYYYMMDD-XXXX`), emails the team and acknowledges to the customer.
5. Admin → **Quote Requests** shows every request with its items, quantities,
   specifications, contact details, a status workflow
   (New → In Review → Quoted → Closed) and an internal note field.
6. Signed-in customers see their own requests at `/profile`.

**Spam protection:** hidden honeypot field, per-IP rate limiting (5 submissions
per 10 minutes for quotes and contact, 10 admin sign-in attempts per 15
minutes), and server-side Zod validation. No third-party CAPTCHA is required.

---

## Security notes

- Every mutating API route is guarded server-side (`lib/api-auth.ts`).
  Middleware only protects `/admin` **pages**, so route handlers guard
  themselves: catalogue writes require Admin or Operator; user management
  requires Admin.
- The admin sign-in pre-check returns a single generic message for a wrong
  email, wrong password or suspended account, so it cannot be used to discover
  which addresses have accounts.
- Passwords are bcrypt-hashed. Secrets live only in environment variables.
- Security headers are set in `next.config.js`.

---

## Pricing policy — important

The client requires that **no pricing appears anywhere**. Accordingly:

- The `Product` model has **no price or stock field**.
- There is no cart, checkout, payment or order flow on the public site.
- Sorting offers Featured / A–Z / Z–A / Category — no price sorting; filters
  offer no price range.
- `ProductSchema` JSON-LD deliberately omits `offers`, `price` and
  `priceCurrency`. If real public pricing is ever introduced, add an `offers`
  block in `components/seo/structured-data.tsx`.
- Email templates contain no prices, totals or currency symbols.
- Availability is qualitative (In Stock / Available on Request / Made to Order)
  because the profile supplies no stock figures.

---

## Animations

No animation library was added. The project already depended on
`tailwindcss-animate`, `embla-carousel-react` and `vaul`, and those cover
everything needed:

- **Scroll reveals** (`components/site/motion.tsx` + `globals.css`) are **pure
  CSS and render on the server**. Chromium drives them from the native scroll
  timeline (`animation-timeline: view()`); other browsers play the entrance once
  on load. Nothing depends on JavaScript running, so a section can never be left
  invisible — a real risk with observer-based reveals, whose callback may never
  fire in a background tab, an embedded webview or a crawler.
- **Client logo carousel** uses embla — slow auto-advance, pauses on hover,
  focus and touch, swipe-friendly, with prev/next buttons.
- **Quote basket drawer** uses vaul (slide-in, drag to dismiss).
- **Counters, hero parallax and back-to-top** are small client components that
  degrade to a static state if their listeners never run.
- Only `transform` and `opacity` are animated. `prefers-reduced-motion` disables
  every animation, and the hero parallax is also off below 768px.

## Re-extracting the price list

The extraction scripts are kept outside the app (they are a one-off data task,
not runtime code). If the client supplies an updated price list, the pipeline is:

1. `parse_pricelist.py` — reads the PDF with PyMuPDF, reconstructs table rows
   from word coordinates, and **excludes the price column by x-range**.
2. `classify.py` — assigns each row to one of the 14 equipment categories using
   the PDF's own section headings plus keyword rules.
3. `build_products.py` — title-cases names, extracts model / capacity / origin /
   brand, generates slugs, drops duplicates and writes
   `data/price-list-products.json`.

Then run `npm run db:import-products`.

## Deployment

Vercel-ready (`vercel.json`, `vercel-build`). Set the environment variables in
the hosting dashboard, then run `npm run db:setup` once against the production
database.

`npm run build` deliberately does **not** run `prisma db push` — a production
build must not require a live database connection. Run migrations separately.

---

## Assets

The company logo and all 21 client logos were extracted from the official
company profile PDF at high resolution, trimmed of page whitespace, background-
keyed to transparency and optimized. Aspect ratios are preserved and every
image carries explicit intrinsic dimensions so no layout shift occurs. Logos
are never recoloured, stretched or redrawn.

Section imagery uses original SVG artwork (molecular lattices, laboratory
glassware, analytical rings, chromatogram traces) in the brand palette rather
than stock photography. To use real photographs instead, add an `image` to a
product or drop files into `public/` and swap the `LabArtwork` components in
the relevant sections.

## Brand

Colours sampled directly from the company profile:

| Token | Value | Use |
|---|---|---|
| Deep navy | `#1C3A72` | Headings, header, primary CTA |
| Scientific blue | `#2881D3` | Accents, links, secondary CTA |
| Dark charcoal | `#1B2231` | Body text |
| Light greys | `#F8FAFC` / `#F1F4F9` | Backgrounds |

All tokens live in `app/globals.css`. Typography is Archivo (display) and Inter
(body).
