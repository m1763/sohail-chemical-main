/**
 * Safe settings-only seed script.
 *
 * Inserts missing SiteSettings keys from lib/company.ts (via SETTINGS_DEFAULTS).
 * Never overwrites existing SiteSettings values and never touches any other
 * collection (products, categories, users, quotes, social links).
 *
 * Run with: npm run db:seed-settings
 */
import { PrismaClient } from "@prisma/client";
import dotenv from "dotenv";
import { SETTINGS_DEFAULTS } from "../lib/settings-defaults";

dotenv.config();

const prisma = new PrismaClient();

async function main() {
  const entries = Object.entries(SETTINGS_DEFAULTS);
  let inserted = 0;
  let skipped = 0;

  for (const [key, value] of entries) {
    const existing = await prisma.siteSettings.findUnique({ where: { key } });
    if (existing) {
      skipped += 1;
      console.log(`  skip (exists): ${key} = "${existing.value}"`);
      continue;
    }
    await prisma.siteSettings.create({ data: { key, value } });
    inserted += 1;
    console.log(`  seed (new):    ${key} = "${value}"`);
  }

  console.log(`\nDone: ${inserted} inserted, ${skipped} already existed (untouched).`);
}

main()
  .catch((err) => {
    console.error("Failed to seed site settings:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
