import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { z } from "zod";
import { getProductById } from "@/lib/catalogue-source";
import { requireStaff } from "@/lib/api-auth";
import { PUBLIC_CACHE_HEADERS, revalidateProductsCache } from "@/lib/cache";

export const dynamic = "force-dynamic";

const updateSchema = z.object({
  name: z.string().min(1).optional(),
  slug: z.string().optional().nullable(),
  category: z.string().min(1).optional(),
  subcategory: z.string().optional().nullable(),
  shortDesc: z.string().optional(),
  description: z.string().optional(),
  model: z.string().optional().nullable(),
  imageAlt: z.string().optional().nullable(),
  featured: z.boolean().optional(),
  gallery: z
    .array(
      z.object({
        url: z.string().min(1),
        alt: z.string().optional().nullable(),
        order: z.number().int().default(0),
      }),
    )
    .optional(),
  packaging: z.string().optional().nullable(),
  unit: z.string().optional().nullable(),

  brand: z.string().optional().nullable(),
  formula: z.string().optional().nullable(),
  casNumber: z.string().optional().nullable(),
  grade: z.string().optional().nullable(),
  purity: z.string().optional().nullable(),
  packSizes: z.array(z.string()).optional(),
  origin: z.string().optional().nullable(),
  applications: z.array(z.string()).optional(),
  storage: z.string().optional().nullable(),
  safety: z.string().optional().nullable(),
  moq: z.string().optional().nullable(),
  availability: z.enum(["InStock", "OnRequest", "MadeToOrder"]).optional(),
  price: z.string().optional().nullable(),

  datasheetUrl: z.string().optional().nullable(),
  msdsUrl: z.string().optional().nullable(),
  coaAvailable: z.boolean().optional(),

  specs: z.array(z.object({ label: z.string(), value: z.string() })).optional(),
  icon: z.string().optional(),
  image: z.string().optional().nullable(),
  active: z.boolean().optional(),
  order: z.number().optional(),
});

export async function GET(
  _: NextRequest,
  { params }: { params: { id: string } },
) {
  const product = await getProductById(params.id);
  if (!product) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  return NextResponse.json(product, {
    headers: PUBLIC_CACHE_HEADERS,
  });
}

export async function PUT(
  req: NextRequest,
  { params }: { params: { id: string } },
) {
  const denied = await requireStaff();
  if (denied) return denied;

  try {
    const body = await req.json();
    const data = updateSchema.parse(body);

    // Empty strings from the admin form clear the field rather than storing "".
    const updateData: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(data)) {
      if (value === undefined) continue;
      updateData[key] =
        typeof value === "string" && value.trim() === "" && key !== "shortDesc" && key !== "description"
          ? null
          : value;
    }

    const product = await prisma.product.update({
      where: { id: params.id },
      data: updateData as any,
    });
    revalidateProductsCache(product.slug || product.id);
    return NextResponse.json(product);
  } catch (e: any) {
    if (e instanceof z.ZodError) {
      return NextResponse.json(
        { error: e.errors.map((x) => x.message).join(", ") },
        { status: 400 },
      );
    }
    console.error("PUT /api/products/[id] error:", e);
    return NextResponse.json(
      { error: e?.message ?? "Failed to update product" },
      { status: 400 },
    );
  }
}

export async function DELETE(
  _: NextRequest,
  { params }: { params: { id: string } },
) {
  const denied = await requireStaff();
  if (denied) return denied;

  try {
    await prisma.product.delete({ where: { id: params.id } });
    revalidateProductsCache(params.id);
    return NextResponse.json({ success: true });
  } catch (e) {
    console.error("DELETE /api/products/[id] error:", e);
    return NextResponse.json(
      { error: "Failed to delete product" },
      { status: 500 },
    );
  }
}
