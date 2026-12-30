import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { z } from "zod";
import { requireStaff, requireAdmin } from "@/lib/api-auth";

export const dynamic = "force-dynamic";

const updateSchema = z.object({
  status: z.enum(["New", "InReview", "Quoted", "Closed"]).optional(),
  adminNote: z.string().max(4000).optional().nullable(),
});

export async function GET(
  _: NextRequest,
  { params }: { params: { id: string } },
) {
  const denied = await requireStaff();
  if (denied) return denied;

  try {
    const quote = await prisma.quoteRequest.findUnique({
      where: { id: params.id },
    });
    if (!quote) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }
    return NextResponse.json(quote);
  } catch {
    return NextResponse.json(
      { error: "Failed to load quote request" },
      { status: 500 },
    );
  }
}

export async function PUT(
  req: NextRequest,
  { params }: { params: { id: string } },
) {
  const denied = await requireStaff();
  if (denied) return denied;

  try {
    const data = updateSchema.parse(await req.json());
    const quote = await prisma.quoteRequest.update({
      where: { id: params.id },
      data: {
        ...(data.status !== undefined && { status: data.status }),
        ...(data.adminNote !== undefined && { adminNote: data.adminNote }),
      },
    });
    return NextResponse.json(quote);
  } catch (e: any) {
    if (e instanceof z.ZodError) {
      return NextResponse.json(
        { error: e.errors.map((x) => x.message).join(", ") },
        { status: 400 },
      );
    }
    console.error("PUT /api/quotes/[id] error:", e);
    return NextResponse.json(
      { error: e?.message ?? "Failed to update quote request" },
      { status: 500 },
    );
  }
}

export async function DELETE(
  _: NextRequest,
  { params }: { params: { id: string } },
) {
  const denied = await requireAdmin();
  if (denied) return denied;

  try {
    await prisma.quoteRequest.delete({ where: { id: params.id } });
    return NextResponse.json({ success: true });
  } catch (e: any) {
    console.error("DELETE /api/quotes/[id] error:", e);
    return NextResponse.json(
      { error: e?.message ?? "Failed to delete quote request" },
      { status: 500 },
    );
  }
}
