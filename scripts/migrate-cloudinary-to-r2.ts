/**
 * Migrate all existing Cloudinary image URLs in the database to Cloudflare R2.
 *
 * For every Product and Category that has a cloudinary.com image URL:
 *   1. Fetches the image from Cloudinary over HTTP.
 *   2. Uploads it to R2 under the same path structure.
 *   3. Updates the DB record with the new R2 URL.
 *
 * Usage:
 *   npm run db:migrate-images             # dry-run (no uploads, no DB changes)
 *   npm run db:migrate-images -- --run    # actually migrate
 *
 * Safe to re-run: records that already have an r2.dev URL are skipped.
 */

import { PrismaClient } from "@prisma/client";
import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";
import dotenv from "dotenv";

dotenv.config();

const prisma = new PrismaClient();

function getR2Client() {
  return new S3Client({
    region: "auto",
    endpoint: `https://${process.env.CLOUDFLARE_ACCOUNT_ID}.r2.cloudflarestorage.com`,
    credentials: {
      accessKeyId: process.env.R2_ACCESS_KEY_ID!,
      secretAccessKey: process.env.R2_SECRET_ACCESS_KEY!,
    },
  });
}

const BUCKET = process.env.R2_BUCKET_NAME!;
const PUBLIC_URL = (process.env.NEXT_PUBLIC_R2_PUBLIC_URL || "").replace(/\/$/, "");

/** Derive a stable R2 key from a Cloudinary URL.
 *  e.g. https://res.cloudinary.com/abc/image/upload/sohail-chemical/products/slug.webp
 *       → sohail-chemical/products/slug.webp
 */
function cloudinaryUrlToKey(url: string): string {
  // Strip everything up to and including /upload/ (or /upload/v1234567/)
  const match = url.match(/\/upload\/(?:v\d+\/)?(.+)$/);
  if (match) return match[1];
  // Fallback: take the last path segments
  const parts = new URL(url).pathname.split("/").filter(Boolean);
  return parts.slice(parts.indexOf("upload") + 1).join("/");
}

async function fetchBuffer(url: string): Promise<{ buffer: Buffer; contentType: string }> {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status} fetching ${url}`);
  const contentType = res.headers.get("content-type") || "image/jpeg";
  const arrayBuffer = await res.arrayBuffer();
  return { buffer: Buffer.from(arrayBuffer), contentType };
}

async function uploadToR2(key: string, buffer: Buffer, contentType: string): Promise<string> {
  const client = getR2Client();
  await client.send(
    new PutObjectCommand({
      Bucket: BUCKET,
      Key: key,
      Body: buffer,
      ContentType: contentType,
      CacheControl: "public, max-age=31536000, immutable",
    }),
  );
  return `${PUBLIC_URL}/${key}`;
}

function isCloudinary(url: string | null | undefined): boolean {
  return !!(url && (url.includes("cloudinary.com") || url.includes("res.cloudinary")));
}

function isR2(url: string | null | undefined): boolean {
  return !!(url && (url.includes("r2.dev") || url.includes("cloudflarestorage.com")));
}

async function main() {
  const dryRun = !process.argv.includes("--run");

  if (dryRun) {
    console.log("━━━ DRY RUN — pass --run to actually migrate ━━━\n");
  }

  let migrated = 0, skipped = 0, failed = 0;

  // ── Migrate Product images ────────────────────────────────────────────────
  const products = await prisma.product.findMany({
    select: { id: true, name: true, image: true, imageAlt: true, gallery: true },
  });

  console.log(`Found ${products.length} products\n`);

  for (const product of products) {
    // Skip if main image is already R2 or empty
    if (!isCloudinary(product.image) && !product.gallery.some((g) => isCloudinary(g.url))) {
      skipped++;
      continue;
    }

    console.log(`  Processing: ${product.name}`);

    try {
      let newMainImage = product.image;

      // Migrate gallery entries (which also covers the main image in most cases)
      const newGallery = await Promise.all(
        product.gallery.map(async (g) => {
          if (!isCloudinary(g.url)) return g; // already R2 or local, keep as-is
          const key = cloudinaryUrlToKey(g.url);
          if (dryRun) {
            console.log(`    [dry] gallery: ${g.url} → ${PUBLIC_URL}/${key}`);
            return { ...g, url: `${PUBLIC_URL}/${key}` };
          }
          const { buffer, contentType } = await fetchBuffer(g.url);
          const r2url = await uploadToR2(key, buffer, contentType);
          console.log(`    ✔ gallery: ${key}`);
          return { ...g, url: r2url };
        }),
      );

      // If main image is Cloudinary but not in gallery, migrate it separately
      if (isCloudinary(product.image)) {
        const key = cloudinaryUrlToKey(product.image!);
        if (dryRun) {
          console.log(`    [dry] image:   ${product.image} → ${PUBLIC_URL}/${key}`);
          newMainImage = `${PUBLIC_URL}/${key}`;
        } else {
          // Check if we already uploaded this key via gallery
          const fromGallery = newGallery.find((g) => g.url.includes(key));
          if (fromGallery) {
            newMainImage = fromGallery.url;
          } else {
            const { buffer, contentType } = await fetchBuffer(product.image!);
            newMainImage = await uploadToR2(key, buffer, contentType);
            console.log(`    ✔ image:   ${key}`);
          }
        }
      } else if (newGallery.length > 0) {
        newMainImage = newGallery[0].url;
      }

      if (!dryRun) {
        await prisma.product.update({
          where: { id: product.id },
          data: {
            image: newMainImage,
            gallery: newGallery,
          },
        });
      }

      migrated++;
    } catch (e) {
      console.error(`  ✗ FAILED: ${product.name}: ${e instanceof Error ? e.message : e}`);
      failed++;
    }
  }

  // ── Migrate Category images ───────────────────────────────────────────────
  const categories = await prisma.category.findMany({
    select: { id: true, name: true, image: true, imageAlt: true },
  });

  console.log(`\nFound ${categories.length} categories\n`);

  for (const cat of categories) {
    if (!isCloudinary(cat.image)) {
      skipped++;
      continue;
    }

    console.log(`  Processing category: ${cat.name}`);
    try {
      const key = cloudinaryUrlToKey(cat.image!);
      let newUrl: string;

      if (dryRun) {
        console.log(`    [dry] image: ${cat.image} → ${PUBLIC_URL}/${key}`);
        newUrl = `${PUBLIC_URL}/${key}`;
      } else {
        const { buffer, contentType } = await fetchBuffer(cat.image!);
        newUrl = await uploadToR2(key, buffer, contentType);
        await prisma.category.update({
          where: { id: cat.id },
          data: { image: newUrl },
        });
        console.log(`    ✔ ${key}`);
      }
      migrated++;
    } catch (e) {
      console.error(`  ✗ FAILED category: ${cat.name}: ${e instanceof Error ? e.message : e}`);
      failed++;
    }
  }

  console.log(`
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  ${dryRun ? "Dry-run" : "Migration"} complete
  Migrated : ${migrated}
  Skipped  : ${skipped}  (already R2 or no image)
  Failed   : ${failed}
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`);

  if (dryRun) {
    console.log("\nRun with --run to perform the actual migration.\n");
  }
}

main()
  .catch((e) => { console.error("Migration failed:", e); process.exit(1); })
  .finally(() => prisma.$disconnect());
