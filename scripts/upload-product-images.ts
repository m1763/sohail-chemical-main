/**
 * Upload approved product images to Cloudflare R2 and link them to the
 * matching product in MongoDB.
 *
 * Image filenames are expected to be the product slug, e.g.:
 *   conical-flask-india-50ml.webp  →  product with slug "conical-flask-india-50ml"
 *
 * Usage:
 *   npm run db:upload-images                 # skip already-imaged products
 *   npm run db:upload-images -- --force      # re-upload and overwrite
 *   npm run db:upload-images -- --dry-run    # preview matches, no upload
 */

import { PrismaClient } from "@prisma/client";
import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";
import dotenv from "dotenv";
import fs from "node:fs";
import path from "node:path";

// Load .env from project root
dotenv.config({ path: path.resolve(__dirname, "../.env") });function mimeFromExt(ext: string): string {
  const map: Record<string, string> = {
    jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png",
    webp: "image/webp", gif: "image/gif", svg: "image/svg+xml",
  };
  return map[ext.toLowerCase()] ?? "image/jpeg";
}

dotenv.config();

const prisma = new PrismaClient();

const IMAGE_DIR = path.resolve(__dirname, "../public/approved-white-background");
const R2_FOLDER = "products";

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

async function uploadToR2(filePath: string, slug: string): Promise<string> {
  const ext = path.extname(filePath).toLowerCase().replace(".", "");
  const key = `${R2_FOLDER}/${slug}.${ext}`;
  const buffer = fs.readFileSync(filePath);
  const contentType = mimeFromExt(ext);
  const bucket = process.env.R2_BUCKET_NAME!;
  const publicUrl = process.env.NEXT_PUBLIC_R2_PUBLIC_URL!.replace(/\/$/, "");

  const client = getR2Client();
  await client.send(
    new PutObjectCommand({
      Bucket: bucket,
      Key: key,
      Body: buffer,
      ContentType: contentType,
      CacheControl: "public, max-age=31536000, immutable",
    }),
  );

  return `${publicUrl}/${key}`;
}

function makeAltText(slug: string): string {
  return slug
    .split("-")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

async function findProduct(imgSlug: string) {
  const exact = await prisma.product.findUnique({
    where: { slug: imgSlug },
    select: { id: true, name: true, image: true, slug: true },
  });
  if (exact) return exact;

  const candidates = await prisma.product.findMany({
    where: { slug: { startsWith: imgSlug } },
    select: { id: true, name: true, image: true, slug: true },
    take: 1,
  });
  if (candidates.length > 0) return candidates[0];

  const words = imgSlug.split("-").filter((w) => w.length > 2).slice(0, 2);
  if (words.length >= 2) {
    const kwCandidates = await prisma.product.findMany({
      where: {
        AND: [
          { slug: { contains: words[0] } },
          { slug: { contains: words[1] } },
        ],
      },
      select: { id: true, name: true, image: true, slug: true },
      take: 1,
    });
    if (kwCandidates.length > 0) return kwCandidates[0];
  }

  return null;
}

async function main() {
  const args = process.argv.slice(2);
  const force = args.includes("--force");
  const dryRun = args.includes("--dry-run");

  if (!fs.existsSync(IMAGE_DIR)) {
    console.error(`Image directory not found: ${IMAGE_DIR}`);
    process.exit(1);
  }

  const files = fs
    .readdirSync(IMAGE_DIR)
    .filter((f) => /\.(webp|jpg|jpeg|png)$/i.test(f));

  console.log(`Found ${files.length} image(s) in ${IMAGE_DIR}\n`);

  let uploaded = 0, skipped = 0, notFound = 0, failed = 0;

  for (const file of files) {
    const slug = path.basename(file, path.extname(file));
    const filePath = path.join(IMAGE_DIR, file);

    const product = await findProduct(slug);

    if (!product) {
      console.log(`  ✗ NO MATCH  ${slug}`);
      notFound++;
      continue;
    }

    const hasImage =
      product.image?.includes("r2.dev") ||
      product.image?.includes("cloudinary.com");

    if (hasImage && !force) {
      console.log(`  ↷ SKIP      ${slug}  (already has image)`);
      skipped++;
      continue;
    }

    if (dryRun) {
      console.log(`  ✔ DRY-RUN   ${slug}  →  "${product.name}"`);
      uploaded++;
      continue;
    }

    try {
      const url = await uploadToR2(filePath, slug);
      const alt = makeAltText(slug);

      await prisma.product.update({
        where: { id: product.id },
        data: {
          image: url,
          imageAlt: alt,
          gallery: [{ url, alt, order: 0 }],
        },
      });

      console.log(`  ✔ UPLOADED  ${slug}`);
      uploaded++;
    } catch (e) {
      console.error(`  ✗ FAILED    ${slug}: ${e instanceof Error ? e.message : e}`);
      failed++;
    }
  }

  console.log(`
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  Upload complete
  Uploaded : ${uploaded}
  Skipped  : ${skipped}
  Not found: ${notFound}
  Failed   : ${failed}
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`);
}

main()
  .catch((e) => { console.error("Script failed:", e); process.exit(1); })
  .finally(() => prisma.$disconnect());
