/**
 * Import the supplied price list into the catalogue.
 *
 * Source: data/price-list-products.json, extracted from the client's
 * "PRICE LIST 2024.02.pdf". NO PRICE DATA IS PRESENT IN THAT FILE OR IMPORTED
 * HERE — the extraction deliberately excludes the price column.
 *
 * The import is idempotent: products are keyed on their slug and upserted, so
 * re-running never creates duplicates. Fields an administrator is expected to
 * curate (images, alt text, featured flag, description, availability) are only
 * set when creating, never overwritten on re-run.
 *
 * Usage:
 *   npm run db:import-products            # upsert categories + products
 *   npm run db:import-products -- --prune # also deactivate products that were
 *                                         # imported before but are no longer
 *                                         # in the source file
 */
import { PrismaClient, type Prisma } from "@prisma/client";
import dotenv from "dotenv";
import fs from "node:fs";
import path from "node:path";

import { CATEGORIES } from "../data/catalogue";

dotenv.config();

const prisma = new PrismaClient();

type SourceProduct = {
  name: string;
  slug: string;
  category: string;
  subcategory: string | null;
  model: string | null;
  brand: string | null;
  origin: string | null;
  capacity: string | null;
  packaging: string | null;
  unit: string | null;
  specs: { label: string; value: string }[];
  sourcePage: number;
  categorySlug: string;
};

function loadSource(): SourceProduct[] {
  const file = path.join(process.cwd(), "data", "price-list-products.json");
  if (!fs.existsSync(file)) {
    throw new Error(`Source file not found: ${file}`);
  }
  const data = JSON.parse(fs.readFileSync(file, "utf8"));
  if (!Array.isArray(data)) throw new Error("Source file is not an array");
  return data;
}

/**
 * A short, factual summary built only from fields the price list actually
 * provides. No marketing copy is invented.
 */
function shortDescription(p: SourceProduct): string {
  const bits: string[] = [];
  if (p.model) bits.push(`Model ${p.model}`);
  if (p.capacity) bits.push(p.capacity);
  if (p.brand) bits.push(p.brand);
  if (p.origin) bits.push(`Origin: ${p.origin}`);
  if (p.packaging) bits.push(`Packing ${p.packaging}`);
  return bits.join(" · ");
}

async function syncCategories() {
  let n = 0;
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
    n += 1;
  }
  console.log(`✓ ${n} categories synced`);
}

async function syncSubcategories(products: SourceProduct[]) {
  const byCategory: Record<string, string[]> = {};
  for (const p of products) {
    if (!p.subcategory) continue;
    const list = (byCategory[p.category] ??= []);
    if (!list.includes(p.subcategory)) list.push(p.subcategory);
  }
  const names = Object.keys(byCategory);
  for (const category of names) {
    await prisma.category
      .update({
        where: { name: category },
        data: { subcategories: byCategory[category].slice().sort() },
      })
      .catch(() => {
        /* category missing — reported by the category sync above */
      });
  }
  console.log(`✓ subcategories synced for ${names.length} categories`);
}

async function importProducts(products: SourceProduct[]) {
  const iconByCategory = new Map(CATEGORIES.map((c) => [c.name, c.icon]));
  let created = 0;
  let updated = 0;
  let failed = 0;

  for (let i = 0; i < products.length; i += 1) {
    const p = products[i];
    const short = shortDescription(p);

    // Only facts from the source. Fields the admin curates are set on create
    // and then left alone, so an import never clobbers their work.
    const onCreate: Prisma.ProductCreateInput = {
      name: p.name,
      slug: p.slug,
      category: p.category,
      subcategory: p.subcategory,
      model: p.model,
      brand: p.brand,
      origin: p.origin,
      packaging: p.packaging,
      unit: p.unit,
      shortDesc: short,
      description: "",
      packSizes: p.capacity ? [p.capacity] : [],
      specs: p.specs,
      icon: iconByCategory.get(p.category) ?? "FlaskConical",
      availability: "OnRequest",
      active: true,
      featured: false,
      order: i,
      sourcePage: p.sourcePage,
    };

    const onUpdate: Prisma.ProductUpdateInput = {
      name: p.name,
      category: p.category,
      subcategory: p.subcategory,
      model: p.model,
      brand: p.brand,
      origin: p.origin,
      packaging: p.packaging,
      unit: p.unit,
      shortDesc: short,
      packSizes: p.capacity ? [p.capacity] : [],
      specs: p.specs,
      sourcePage: p.sourcePage,
    };

    try {
      const existing = await prisma.product.findUnique({
        where: { slug: p.slug },
        select: { id: true },
      });
      if (existing) {
        await prisma.product.update({ where: { slug: p.slug }, data: onUpdate });
        updated += 1;
      } else {
        await prisma.product.create({ data: onCreate });
        created += 1;
      }
    } catch (e) {
      failed += 1;
      console.error(`  ! ${p.slug}: ${e instanceof Error ? e.message : e}`);
    }

    if ((i + 1) % 200 === 0) {
      console.log(`  … ${i + 1}/${products.length}`);
    }
  }

  console.log(`✓ products: ${created} created, ${updated} updated, ${failed} failed`);
  return { created, updated, failed };
}

async function prune(products: SourceProduct[]) {
  const keep = new Set(products.map((p) => p.slug));
  const imported = await prisma.product.findMany({
    where: { sourcePage: { not: null } },
    select: { id: true, slug: true, name: true },
  });
  const stale = imported.filter((p) => !p.slug || !keep.has(p.slug));
  if (stale.length === 0) {
    console.log("✓ nothing to prune");
    return;
  }
  await prisma.product.updateMany({
    where: { id: { in: stale.map((p) => p.id) } },
    data: { active: false },
  });
  console.log(`✓ deactivated ${stale.length} products no longer in the source`);
  for (const s of stale.slice(0, 20)) console.log(`    - ${s.name}`);
}

async function main() {
  const args = process.argv.slice(2);
  const products = loadSource();

  console.log(`Importing ${products.length} products from the supplied price list…\n`);
  await syncCategories();
  await importProducts(products);
  await syncSubcategories(products);
  if (args.includes("--prune")) await prune(products);

  const [total, active, byCat] = await Promise.all([
    prisma.product.count(),
    prisma.product.count({ where: { active: true } }),
    prisma.product.groupBy({ by: ["category"], _count: { _all: true } }),
  ]);

  console.log(`\nCatalogue now holds ${total} products (${active} active).`);
  for (const row of byCat.sort((a, b) => b._count._all - a._count._all)) {
    console.log(`  ${String(row._count._all).padStart(4)}  ${row.category}`);
  }
}

main()
  .catch((e) => {
    console.error("Import failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
