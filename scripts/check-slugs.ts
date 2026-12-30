import { PrismaClient } from "@prisma/client";
import dotenv from "dotenv";
import path from "node:path";
dotenv.config({ path: path.resolve(__dirname, "../.env") });

const prisma = new PrismaClient();

const imageSlug = [
  "conical-flask-india-50ml",
  "conical-flask-india-100ml",
  "conical-flask-india-250ml",
  "automatic-burette-acc-to-pellet-india-25ml",
  "automatic-burette-acc-to-pellet-india-50ml",
  "bod-bottles-india-500ml",
  "kjeldahl-flask-india-500ml",
  "glass-retort-india-250ml",
  "neck-flask-india-250ml",
  "neck-flask-india-500ml",
  "measuring-cylinder-plastic-base-india-1000ml",
  "digital-fruit-hardness-meter-complete-kit-stand-gy-4-china",
  "height-weight-scale-rgz-160-china",
];

async function main() {
  console.log("\n=== Checking unmatched image slugs ===\n");
  for (const s of imageSlug) {
    // Try first 2-3 words
    const words = s.split("-").slice(0, 3);
    const res = await prisma.product.findMany({
      where: { name: { contains: words.join(" "), mode: "insensitive" } },
      select: { slug: true, name: true },
      take: 3,
    });
    console.log(`Image: ${s}`);
    if (res.length === 0) {
      // Try just first word
      const res2 = await prisma.product.findMany({
        where: { name: { contains: words[0], mode: "insensitive" } },
        select: { slug: true, name: true },
        take: 3,
      });
      console.log(`  DB matches: ${JSON.stringify(res2.map((r) => ({ slug: r.slug, name: r.name })))}`);
    } else {
      console.log(`  DB matches: ${JSON.stringify(res.map((r) => ({ slug: r.slug, name: r.name })))}`);
    }
    console.log();
  }
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
