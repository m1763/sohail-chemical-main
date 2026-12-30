import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { z } from "zod";
import { requireStaff } from "@/lib/api-auth";
import { revalidateCategoriesCache } from "@/lib/cache";

export const dynamic = "force-dynamic";

const categorySchema = z.object({
  name: z.string().min(1).optional(),
  slug: z.string().optional().nullable(),
  description: z.string().optional(),
  icon: z.string().optional(),
  image: z.string().optional().nullable(),
  imageAlt: z.string().optional().nullable(),
  subcategories: z.array(z.string()).optional(),
  group: z.string().optional(),
  featured: z.boolean().optional(),
  order: z.number().optional(),
});

export async function PUT(
  req: NextRequest,
  { params }: { params: { id: string } },
) {
  const denied = await requireStaff();
  if (denied) return denied;

  try {
    const body = await req.json();
    const data = categorySchema.parse(body);

    const updateData: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(data)) {
      if (value !== undefined) updateData[key] = value;
    }

    const category = await prisma.category.update({
      where: { id: params.id },
      data: updateData as any,
    });

    revalidateCategoriesCache(category.slug);
    return NextResponse.json(category);
  } catch (e: any) {
    if (e instanceof z.ZodError) {
      return NextResponse.json(
        { error: e.errors.map((x) => x.message).join(", ") },
        { status: 400 },
      );
    }
    console.error("PUT /api/categories/[id] error:", e);
    return NextResponse.json(
      { error: e?.message ?? "Failed to update category" },
      { status: 500 },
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
    await prisma.category.delete({ where: { id: params.id } });
    revalidateCategoriesCache();
    return NextResponse.json({ success: true });
  } catch (e: any) {
    console.error("DELETE /api/categories/[id] error:", e);
    return NextResponse.json(
      { error: e?.message ?? "Failed to delete category" },
      { status: 500 },
    );
  }
}
