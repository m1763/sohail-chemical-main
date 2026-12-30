import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { z } from "zod";
import { getCategories } from "@/lib/catalogue-source";
import { requireStaff } from "@/lib/api-auth";
import { PUBLIC_CACHE_HEADERS, revalidateCategoriesCache } from "@/lib/cache";

export const dynamic = "force-dynamic";

const categorySchema = z.object({
  name: z.string().min(1, "Category name is required"),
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

function slugify(value: string) {
  return value
    .toLowerCase()
    .replace(/[–—]/g, "-")
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export async function GET(req: NextRequest) {
  const fresh = new URL(req.url).searchParams.get("fresh") === "1";
  const data = fresh
    ? await prisma.category.findMany({ orderBy: [{ order: "asc" }, { name: "asc" }] })
    : (await getCategories()).data;
  return NextResponse.json(data, {
    headers: fresh ? { "Cache-Control": "no-store" } : PUBLIC_CACHE_HEADERS,
  });
}

export async function POST(req: NextRequest) {
  const denied = await requireStaff();
  if (denied) return denied;

  try {
    const body = await req.json();
    const data = categorySchema.parse(body);

    const category = await prisma.category.create({
      data: {
        name: data.name,
        slug: data.slug?.trim() || slugify(data.name),
        description: data.description || "",
        icon: data.icon || "FlaskConical",
        image: data.image || null,
        imageAlt: data.imageAlt || null,
        subcategories: data.subcategories ?? [],
        group: data.group || "equipment",
        featured: data.featured ?? false,
        order: data.order ?? 0,
      },
    });

    revalidateCategoriesCache(category.slug);
    return NextResponse.json(category, { status: 201 });
  } catch (e: any) {
    if (e instanceof z.ZodError) {
      return NextResponse.json(
        { error: e.errors.map((x) => x.message).join(", ") },
        { status: 400 },
      );
    }
    return NextResponse.json(
      { error: e?.message ?? "Failed to create category" },
      { status: 400 },
    );
  }
}
