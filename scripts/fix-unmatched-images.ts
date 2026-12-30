/**
 * Manually maps the 13 unmatched image filenames to their correct DB slugs
 * and uploads them to R2, updating the DB.
 */
import { PrismaClient } from "@prisma/client";
import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";
import dotenv from "dotenv";
import fs from "node:fs";
import path from "node:path";

dotenv.config({ path: path.resolve(__dirname, "../.env") });

const prisma = new PrismaClient();
const IMAGE_DIR = path.resolve(__dirname, "../public/approved-white-background");
const BUCKET = process.env.R2_BUCKET_NAME!;
const PUBLIC_URL = (process.env.NEXT_PUBLIC_R2_PUBLIC_URL ?? "").replace(/\/$/, "");

// image filename slug  →  DB product slug
const MANUAL_MAP: Record<string, string> = {
  "conical-flask-india-50ml":                                          "conical-flask-50ml",
  "conical-flask-india-100ml":                                         "conical-flask-100ml",
  "conical-flask-india-250ml":                                         "conical-flask-250ml",
  "automatic-burette-acc-to-pellet-india-25ml":                        "automatic-burette-acc-to-pellet -25ml",
  "automatic-burette-acc-to-pellet-india-50ml":                        "automatic-burette-acc-to-pellet-50ml",
  "bod-bottles-india-500ml":                                           "bod-bottles-500ml",
  "kjeldahl-flask-india-500ml":                                        "kjeldahl-flask 500ml",
  "neck-flask-india-250ml":                                            "neck-flask-250ml",
  "neck-flask-india-500ml":                                            "neck-flask-500ml",
  "measuring-cylinder-plastic-base-india-1000ml":                      "measuring-cylinder-plastic-base-1000ml",
  "digital-fruit-hardness-meter-complete-kit-stand-gy-4-china":        "digital-fruit-hardness-meter-complete-kit-plus-stand-gy-4-china-gy-4",
  "height-weight-scale-rgz-160-china":                                 "height-and-weight-scale-rgz-160-china-rgz-160",
  // glass-retort has no matching product — skip
};

function mimeFromExt(ext: string): string {
  const map: Record<string, string> = {
    webp: "image/webp", jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png",
  };
  return map[ext.toLowerCase()] ?? "image/jpeg";
}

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

async function main() {
  const client = getR2Client();
  console.log("\n=== Fixing unmatched product images ===\n");

  for (const [imageSlug, dbSlug] of Object.entries(MANUAL_MAP)) {
    // Find the image file
    const files = fs.readdirSync(IMAGE_DIR).filter((f) =>
      path.basename(f, path.extname(f)) === imageSlug,
    );

    if (files.length === 0) {
      console.log(`  ✗ image file not found: ${imageSlug}`);
      continue;
    }

    const file = files[0];
    const localPath = path.join(IMAGE_DIR, file);
    const key = `products/${file}`;
    const r2url = `${PUBLIC_URL}/${key}`;

    // Find DB product
    const product = await prisma.product.findFirst({
      where: { slug: dbSlug },
      select: { id: true, name: true, image: true },
    });

    if (!product) {
      console.log(`  ✗ no DB product for slug "${dbSlug}"`);
      continue;
    }

    // Upload to R2
    const buffer = fs.readFileSync(localPath);
    const ext = path.extname(file).replace(".", "");
    await client.send(
      new PutObjectCommand({
        Bucket: BUCKET,
        Key: key,
        Body: buffer,
        ContentType: mimeFromExt(ext),
        CacheControl: "public, max-age=31536000, immutable",
      }),
    );

    const alt = imageSlug.split("-").map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(" ");

    await prisma.product.update({
      where: { id: product.id },
      data: {
        image: r2url,
        imageAlt: alt,
        gallery: [{ url: r2url, alt, order: 0 }],
      },
    });

    console.log(`  ✔ ${product.name} → ${r2url}`);
  }

  console.log("\nDone.\n");
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
