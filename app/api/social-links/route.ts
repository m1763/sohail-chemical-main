import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { z } from "zod";
import { requireStaff } from "@/lib/api-auth";
import { PUBLIC_CACHE_HEADERS, revalidateSocialLinksCache } from "@/lib/cache";

const schema = z.object({
  platform: z.string().min(1),
  url: z.string().url(),
  icon: z.string().default("Link"),
  label: z.string().min(1),
  active: z.boolean().default(true),
  order: z.number().int().default(0),
});

export async function GET(req: NextRequest) {
  try {
    const fresh = new URL(req.url).searchParams.get("fresh") === "1";
    const links = await prisma.socialLink.findMany({ orderBy: { order: "asc" } });
    return NextResponse.json(links, {
      headers: fresh ? { "Cache-Control": "no-store" } : PUBLIC_CACHE_HEADERS,
    });
  } catch {
    return NextResponse.json({ error: "Failed to fetch social links" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const denied = await requireStaff();
  if (denied) return denied;

  try {
    const body = await req.json();
    const data = schema.parse(body);
    const link = await prisma.socialLink.create({ data: data as any });
    revalidateSocialLinksCache();
    return NextResponse.json(link, { status: 201 });
  } catch (e: any) {
    return NextResponse.json({ error: e.message ?? "Failed to create link" }, { status: 400 });
  }
}
