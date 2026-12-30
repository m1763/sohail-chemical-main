/**
 * Database seed for Sohail Chemical & Scientific Stores.
 *
 * Seeds only what comes from the official company profile:
 *   • the 14 product categories
 *   • the product types the profile names, with the profile's own descriptions
 *   • site settings (contact details from the profile)
 *   • one admin account, from environment variables
 *
 * No prices, stock figures, brands, CAS numbers or invented products are
 * created. Real products are added through the admin panel or a CSV import.
 *
 * Run with:  npm run db:seed
 */
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import dotenv from "dotenv";

import {
  CATEGORIES,
  CHEMICAL_CATEGORIES,
  CATEGORY_ALIASES,
  NO_DESCRIPTION_FALLBACK,
} from "../data/catalogue";
import { SETTINGS_DEFAULTS } from "../lib/settings-defaults";

dotenv.config();

const prisma = new PrismaClient();

async function seedCategories() {
  let created = 0;
  for (let i = 0; i < CATEGORIES.length; i += 1) {
    const c = CATEGORIES[i];
    await prisma.category.upsert({
      where: { name: c.name },
      update: {
        slug: c.slug,
        description: c.description ?? "",
        icon: c.icon,
        image: c.image,
        imageAlt: c.imageAlt,
        group: c.group,
        order: i,
      },
      create: {
        name: c.name,
        slug: c.slug,
        description: c.description ?? "",
        icon: c.icon,
        image: c.image,
        imageAlt: c.imageAlt,
        group: c.group,
        order: i,
      },
    });
    created += 1;
  }
  console.log(`✓ ${created} categories`);
}

/**
 * The supplied price list contains equipment, glassware and models only — no
 * chemicals. Each chemical range from the company profile therefore gets one
 * representative, quote-only entry so its category is never empty, with the
 * profile's own description where it gives one.
 *
 * Real chemical products replace these as soon as the client supplies a list.
 */
async function seedChemicalRanges() {
  let n = 0;
  for (let i = 0; i < CHEMICAL_CATEGORIES.length; i += 1) {
    const c = CHEMICAL_CATEGORIES[i];
    const description = c.description ?? NO_DESCRIPTION_FALLBACK;
    await prisma.product.upsert({
      where: { slug: c.slug },
      update: {
        name: c.name,
        category: c.name,
        shortDesc: description,
        icon: c.icon,
      },
      create: {
        name: c.name,
        slug: c.slug,
        category: c.name,
        shortDesc: description,
        description,
        icon: c.icon,
        availability: "OnRequest",
        active: true,
        order: 10_000 + i,
      },
    });
    n += 1;
  }
  console.log(`✓ ${n} chemical ranges`);
}

/**
 * Removes the placeholder "product type" entries that earlier seeds created
 * from the company profile. Real products now come from the supplied price
 * list, and each chemical range keeps a single representative entry, so these
 * placeholders would otherwise show up as duplicates.
 *
 * Filtering happens in JS rather than in the query: on MongoDB a missing field
 * is not reliably matched by `sourcePage: null`, and these old records predate
 * that column entirely.
 */
async function removeLegacyPlaceholders() {
  const keepSlugs = new Set(CHEMICAL_CATEGORIES.map((c) => c.slug));
  const all = await prisma.product.findMany({
    select: { id: true, slug: true, name: true, sourcePage: true },
  });

  const stale = all.filter(
    (p) => p.sourcePage == null && (!p.slug || !keepSlugs.has(p.slug)),
  );

  if (stale.length > 0) {
    await prisma.product.deleteMany({ where: { id: { in: stale.map((p) => p.id) } } });
    console.log(`✓ removed ${stale.length} legacy placeholder entries`);
  }

  const retired = Object.keys(CATEGORY_ALIASES);
  const { count } = await prisma.category.deleteMany({
    where: { name: { in: retired } },
  });
  if (count) console.log(`✓ removed ${count} retired categories`);
}

async function seedSettings() {
  for (const [key, value] of Object.entries(SETTINGS_DEFAULTS)) {
    await prisma.siteSettings.upsert({
      where: { key },
      update: { value: String(value) },
      create: { key, value: String(value) },
    });
  }
  console.log(`✓ ${Object.keys(SETTINGS_DEFAULTS).length} site settings`);
}

async function seedAdmin() {
  const email = process.env.ADMIN_EMAIL?.toLowerCase();
  const password = process.env.ADMIN_PASSWORD;

  if (!email || !password) {
    console.log(
      "• Skipped admin user — set ADMIN_EMAIL and ADMIN_PASSWORD in .env to create one.",
    );
    return;
  }

  const hashed = await bcrypt.hash(password, 10);
  await prisma.user.upsert({
    where: { email },
    update: { role: "Admin", status: "Active" },
    create: {
      name: process.env.ADMIN_NAME || "Administrator",
      email,
      password: hashed,
      role: "Admin",
      status: "Active",
    },
  });
  console.log(`✓ admin user ${email}`);
}

async function main() {
  console.log("Seeding Sohail Chemical & Scientific Stores…\n");
  await seedCategories();
  await removeLegacyPlaceholders();
  await seedChemicalRanges();
  await seedSettings();
  await seedAdmin();
  console.log("\nDone.");
}

main()
  .catch((e) => {
    console.error("Seed failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
