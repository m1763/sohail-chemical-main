/**
 * Keep only products that have an image (R2 or legacy Cloudinary), delete everything else.
 *
 * Usage:
 *   npm run db:prune-products            # dry-run (shows what would be deleted)
 *   npm run db:prune-products -- --force # actually delete
 */
import { PrismaClient } from "@prisma/client";
import dotenv from "dotenv";
dotenv.config();

const prisma = new PrismaClient();

function hasImage(image: string | null): boolean {
  if (!image) return false;
  return (
    image.includes("r2.dev") ||
    image.includes("cloudflarestorage.com") ||
    image.includes("cloudinary.com")
  );
}

async function main() {
  const force = process.argv.includes("--force");

  const all = await prisma.product.findMany({
    select: { id: true, name: true, slug: true, image: true },
  });

  const withImage = all.filter((p) => hasImage(p.image));
  const withoutImage = all.filter((p) => !hasImage(p.image));

  console.log(`\nProducts WITH  image : ${withImage.length}`);
  console.log(`Products WITHOUT image: ${withoutImage.length}`);
  console.log(`\nKeeping:`);
  withImage.forEach((p) => console.log(`  ✔  ${p.name}`));

  if (!force) {
    console.log(`\n━━━ DRY RUN ━━━`);
    console.log(`Would DELETE ${withoutImage.length} products.`);
    console.log(`Re-run with --force to actually delete.\n`);
    return;
  }

  const ids = withoutImage.map((p) => p.id);
  const { count } = await prisma.product.deleteMany({
    where: { id: { in: ids } },
  });

  console.log(`\n✓ Deleted ${count} products.`);
  console.log(`✓ ${withImage.length} products with images remain.\n`);
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());
