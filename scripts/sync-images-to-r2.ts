/**
 * sync-images-to-r2.ts
 *
 * Run during Vercel build (before next build) to:
 *
 *  1. Upload every public/categories/*.webp to R2 under "categories/<filename>".
 *  2. Update the matching Category row in the DB with the new R2 URL.
 *  3. Clear broken Cloudinary URLs from Product.image / Product.gallery so the
 *     frontend falls back to the category photograph instead of a 404.
 *
 * Safe to re-run — categories already pointing at r2.dev are skipped.
 *
 * Uses only env vars already present on Vercel:
 *   CLOUDFLARE_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY,
 *   R2_BUCKET_NAME, NEXT_PUBLIC_R2_PUBLIC_URL, DATABASE_URL
 */

import { PrismaClient } from "@prisma/client";
import { S3Client, PutObjectCommand, HeadObjectCommand } from "@aws-sdk/client-s3";
import fs from "node:fs";
import path from "node:path";
import dotenv from "dotenv";

// Load .env when running locally (Vercel injects env vars automatically)
dotenv.config({ path: path.resolve(__dirname, "../.env") });

const prisma = new PrismaClient();

// ── R2 client ───────────────────────────────────────────────────────────────

function getR2Client() {
  const accountId = process.env.CLOUDFLARE_ACCOUNT_ID;
  const accessKeyId = process.env.R2_ACCESS_KEY_ID;
  const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY;

  if (!accountId || !accessKeyId || !secretAccessKey) {
    throw new Error(
      "Missing R2 env vars: CLOUDFLARE_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY",
    );
  }

  return new S3Client({
    region: "auto",
    endpoint: `https://${accountId}.r2.cloudflarestorage.com`,
    credentials: { accessKeyId, secretAccessKey },
  });
}

const BUCKET = process.env.R2_BUCKET_NAME!;
const PUBLIC_URL = (process.env.NEXT_PUBLIC_R2_PUBLIC_URL ?? "").replace(/\/$/, "");

// ── Helpers ──────────────────────────────────────────────────────────────────

function mimeFromExt(ext: string): string {
  const map: Record<string, string> = {
    webp: "image/webp",
    jpg: "image/jpeg",
    jpeg: "image/jpeg",
    png: "image/png",
    gif: "image/gif",
  };
  return map[ext.toLowerCase()] ?? "image/octet-stream";
}

async function keyExists(client: S3Client, key: string): Promise<boolean> {
  try {
    await client.send(new HeadObjectCommand({ Bucket: BUCKET, Key: key }));
    return true;
  } catch {
    return false;
  }
}

async function uploadFile(
  client: S3Client,
  localPath: string,
  key: string,
): Promise<string> {
  const buffer = fs.readFileSync(localPath);
  const ext = path.extname(localPath).replace(".", "");
  await client.send(
    new PutObjectCommand({
      Bucket: BUCKET,
      Key: key,
      Body: buffer,
      ContentType: mimeFromExt(ext),
      CacheControl: "public, max-age=31536000, immutable",
    }),
  );
  return `${PUBLIC_URL}/${key}`;
}

function isCloudinary(url: string | null | undefined): boolean {
  return !!(url && url.includes("cloudinary.com"));
}

function isR2(url: string | null | undefined): boolean {
  return !!(url && url.includes("r2.dev"));
}

// ── Main ─────────────────────────────────────────────────────────────────────

async function main() {
  if (!BUCKET || !PUBLIC_URL) {
    console.warn(
      "[sync-images] R2_BUCKET_NAME or NEXT_PUBLIC_R2_PUBLIC_URL not set — skipping.",
    );
    return;
  }

  const client = getR2Client();

  // Resolve the categories directory relative to this script's location.
  // __dirname is <project>/scripts — so go up one level to find public/
  const projectRoot = path.resolve(__dirname, "..");
  const categoriesDir = path.join(projectRoot, "public", "categories");

  if (!fs.existsSync(categoriesDir)) {
    console.warn(`[sync-images] ${categoriesDir} not found — skipping category upload.`);
  } else {
    // ── 1. Upload category images ───────────────────────────────────────────
    console.log("\n[sync-images] Uploading category images to R2…");

    const files = fs
      .readdirSync(categoriesDir)
      .filter((f) => /\.(webp|jpg|jpeg|png)$/i.test(f));

    for (const file of files) {
      const localPath = path.join(categoriesDir, file);
      const key = `categories/${file}`;
      const r2url = `${PUBLIC_URL}/${key}`;

      // Find the matching DB category by its slug (filename without extension)
      const slug = path.basename(file, path.extname(file));
      const category = await prisma.category.findFirst({
        where: { slug },
        select: { id: true, name: true, image: true },
      });

      if (!category) {
        console.log(`  · no DB category for slug "${slug}" — skipping`);
        continue;
      }

      // Skip if already pointing at R2
      if (isR2(category.image)) {
        console.log(`  ↷ already R2: ${category.name}`);
        continue;
      }

      // Upload if not already in R2 bucket
      const alreadyUploaded = await keyExists(client, key);
      if (!alreadyUploaded) {
        await uploadFile(client, localPath, key);
        console.log(`  ✔ uploaded: ${key}`);
      } else {
        console.log(`  ↷ already in bucket: ${key}`);
      }

      // Update DB
      await prisma.category.update({
        where: { id: category.id },
        data: { image: r2url },
      });
      console.log(`  ✔ DB updated: ${category.name} → ${r2url}`);
    }
  }

  // ── 2. Upload product images from public/approved-white-background ────────
  console.log("\n[sync-images] Uploading product images to R2…");

  const productsDir = path.join(projectRoot, "public", "approved-white-background");

  if (!fs.existsSync(productsDir)) {
    console.warn(`[sync-images] ${productsDir} not found — skipping product upload.`);
  } else {
    const productFiles = fs
      .readdirSync(productsDir)
      .filter((f) => /\.(webp|jpg|jpeg|png)$/i.test(f));

    console.log(`  Found ${productFiles.length} product image(s)`);

    for (const file of productFiles) {
      const slug = path.basename(file, path.extname(file));
      const localPath = path.join(productsDir, file);
      const key = `products/${file}`;
      const r2url = `${PUBLIC_URL}/${key}`;

      // Find matching product by slug (exact, then prefix, then keyword)
      let product = await prisma.product.findFirst({
        where: { slug },
        select: { id: true, name: true, image: true },
      });

      if (!product) {
        const candidates = await prisma.product.findMany({
          where: { slug: { startsWith: slug } },
          select: { id: true, name: true, image: true },
          take: 1,
        });
        product = candidates[0] ?? null;
      }

      if (!product) {
        console.log(`  · no match for "${slug}" — skipping`);
        continue;
      }

      // Skip if already has an R2 image
      if (isR2(product.image)) {
        console.log(`  ↷ already R2: ${product.name}`);
        continue;
      }

      // Upload to R2 if not already there
      const alreadyUploaded = await keyExists(client, key);
      if (!alreadyUploaded) {
        await uploadFile(client, localPath, key);
        console.log(`  ✔ uploaded: ${key}`);
      } else {
        console.log(`  ↷ already in bucket: ${key}`);
      }

      // Build alt text from slug
      const alt = slug.split("-").map((w: string) => w.charAt(0).toUpperCase() + w.slice(1)).join(" ");

      // Update DB
      await prisma.product.update({
        where: { id: product.id },
        data: {
          image: r2url,
          imageAlt: alt,
          gallery: [{ url: r2url, alt, order: 0 }],
        },
      });
      console.log(`  ✔ DB updated: ${product.name}`);
    }
  }

  // ── 3. Clear remaining broken Cloudinary product URLs ──────────────────
  console.log("\n[sync-images] Clearing remaining broken Cloudinary URLs from products…");

  const products = await prisma.product.findMany({
    select: { id: true, name: true, image: true, gallery: true },
  });

  let cleared = 0;

  for (const product of products) {
    const mainIsBroken = isCloudinary(product.image);
    const galleryBroken = product.gallery.some((g) => isCloudinary(g.url));

    if (!mainIsBroken && !galleryBroken) continue;

    const newGallery = product.gallery.filter((g) => !isCloudinary(g.url));
    const newImage = isCloudinary(product.image)
      ? (newGallery[0]?.url ?? null)
      : product.image;

    await prisma.product.update({
      where: { id: product.id },
      data: {
        image: newImage,
        gallery: newGallery,
      },
    });

    console.log(`  ✔ cleared: ${product.name}`);
    cleared++;
  }

  console.log(
    `\n[sync-images] Done. Cleared Cloudinary URLs from ${cleared} products.\n`,
  );
}

main()
  .catch((e) => {
    console.error("[sync-images] FAILED:", e);
    // Exit 0 so the build continues even if this step errors —
    // a missing image is better than a failed deploy.
    process.exit(0);
  })
  .finally(() => prisma.$disconnect());
