/**
 * Clears catalogue and quotation data so the database can be re-seeded.
 * User accounts are preserved unless --with-users is passed.
 *
 * Usage:  npm run db:reset -- --force
 */
import { PrismaClient } from "@prisma/client";
import dotenv from "dotenv";

dotenv.config();

const prisma = new PrismaClient();

async function main() {
  const args = process.argv.slice(2);
  if (!args.includes("--force")) {
    console.log(
      "This deletes all products, categories and quote requests.\n" +
        "Re-run with --force to confirm:  npm run db:reset -- --force",
    );
    return;
  }

  const quotes = await prisma.quoteRequest.deleteMany({});
  console.log(`✓ deleted ${quotes.count} quote requests`);

  const products = await prisma.product.deleteMany({});
  console.log(`✓ deleted ${products.count} products`);

  const categories = await prisma.category.deleteMany({});
  console.log(`✓ deleted ${categories.count} categories`);

  if (args.includes("--with-users")) {
    const users = await prisma.user.deleteMany({});
    console.log(`✓ deleted ${users.count} users`);
  } else {
    console.log("• kept user accounts (pass --with-users to remove them)");
  }

  console.log("\nDone. Run `npm run db:seed` to reseed.");
}

main()
  .catch((e) => {
    console.error("Reset failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
