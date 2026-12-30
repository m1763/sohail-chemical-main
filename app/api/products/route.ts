import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { z } from "zod";
import { getProducts, searchProducts } from "@/lib/catalogue-source";
import { requireStaff } from "@/lib/api-auth";
import { PUBLIC_CACHE_HEADERS, revalidateProductsCache } from "@/lib/cache";

export const dynamic = "force-dynamic";

const productSchema = z.object({
  name: z.string().min(1, "Name is required"),
  slug: z.string().trim().optional().nullable(),
  category: z.string().min(1, "Category is required"),
  subcategory: z.string().optional().nullable(),
  shortDesc: z.string().default(""),
  description: z.string().default(""),
  model: z.string().optional().nullable(),
  imageAlt: z.string().optional().nullable(),
  featured: z.boolean().default(false),
  gallery: z
    .array(
      z.object({
        url: z.string().min(1),
        alt: z.string().optional().nullable(),
        order: z.number().int().default(0),
      }),
    )
    .default([]),
  packaging: z.string().optional().nullable(),
  unit: z.string().optional().nullable(),

  brand: z.string().optional().nullable(),
  formula: z.string().optional().nullable(),
  casNumber: z.string().optional().nullable(),
  grade: z.string().optional().nullable(),
  purity: z.string().optional().nullable(),
  packSizes: z.array(z.string()).default([]),
  origin: z.string().optional().nullable(),
  applications: z.array(z.string()).default([]),
  storage: z.string().optional().nullable(),
  safety: z.string().optional().nullable(),
  moq: z.string().optional().nullable(),
  availability: z.enum(["InStock", "OnRequest", "MadeToOrder"]).default("OnRequest"),
  price: z.string().optional().nullable(),

  datasheetUrl: z.string().optional().nullable(),
  msdsUrl: z.string().optional().nullable(),
  coaAvailable: z.boolean().default(false),

  specs: z
    .array(z.object({ label: z.string(), value: z.string() }))
    .default([]),

  icon: z.string().default("FlaskConical"),
  image: z.string().optional().nullable(),
  active: z.boolean().default(true),
  order: z.number().default(0),
});

/** Blank strings coming from admin form inputs should be stored as null. */
function normalise<T extends Record<string, unknown>>(data: T) {
  const out: Record<string, unknown> = { ...data };
  for (const [k, v] of Object.entries(out)) {
    if (typeof v === "string" && v.trim() === "") out[k] = null;
  }
  out.name = data.name;
  out.category = data.category;
  out.shortDesc = data.shortDesc ?? "";
  out.description = data.description ?? "";
  return out;
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const category = searchParams.get("category");
  const q = searchParams.get("q")?.trim();
  const limitParam = searchParams.get("limit");
  const limit = limitParam ? Math.max(1, Math.min(100, parseInt(limitParam, 10))) : null;
  const fresh = searchParams.get("fresh") === "1";

  // Targeted DB query for search requests instead of loading the entire collection.
  if (q) {
    const products = await searchProducts(q, { category, limit: limit ?? 20 });
    return NextResponse.json(products, {
      headers: { "Cache-Control": "public, s-maxage=300, stale-while-revalidate=3600" },
    });
  }

  const data = fresh
    ? await prisma.product.findMany({
        where: { active: true },
        orderBy: [{ order: "asc" }, { name: "asc" }],
      })
    : (await getProducts()).data;

  let products = data.filter((p) => p.active !== false);
  if (category && category !== "All") {
    products = products.filter((p) => p.category === category);
  }
  if (limit !== null) {
    products = products.slice(0, limit);
  }

  return NextResponse.json(products, {
    headers: fresh ? { "Cache-Control": "no-store" } : PUBLIC_CACHE_HEADERS,
  });
}

export async function POST(req: NextRequest) {
  const denied = await requireStaff();
  if (denied) return denied;

  try {
    const body = await req.json();
    const data = productSchema.parse(body);
    const product = await prisma.product.create({
      data: normalise(data) as any,
    });
    revalidateProductsCache(product.slug || product.id);
    return NextResponse.json(product, { status: 201 });
  } catch (e: any) {
    if (e instanceof z.ZodError) {
      return NextResponse.json(
        { error: e.errors.map((x) => x.message).join(", ") },
        { status: 400 },
      );
    }
    console.error("POST /api/products error:", e);
    return NextResponse.json(
      { error: e?.message ?? "Failed to create product" },
      { status: 400 },
    );
  }
}
