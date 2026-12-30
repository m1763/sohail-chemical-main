import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireStaff } from "@/lib/api-auth";

export const dynamic = "force-dynamic";

/**
 * Admin dashboard figures.
 *
 * All counts are real records from the database — nothing is estimated or
 * synthesised. There are no revenue or price figures: the site publishes no
 * pricing and takes no payments.
 */
export async function GET() {
  const denied = await requireStaff();
  if (denied) return denied;

  try {
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const [
      totalProducts,
      activeProducts,
      totalCategories,
      totalUsers,
      totalQuotes,
      newQuotes,
      recentQuotes,
      quotesByStatus,
      productsByCategory,
    ] = await Promise.all([
      prisma.product.count(),
      prisma.product.count({ where: { active: true } }),
      prisma.category.count(),
      prisma.user.count(),
      prisma.quoteRequest.count(),
      prisma.quoteRequest.count({ where: { status: "New" } }),
      prisma.quoteRequest.count({ where: { createdAt: { gte: thirtyDaysAgo } } }),
      prisma.quoteRequest.groupBy({ by: ["status"], _count: { _all: true } }),
      prisma.product.groupBy({ by: ["category"], _count: { _all: true } }),
    ]);

    return NextResponse.json(
      {
        totalProducts,
        activeProducts,
        totalCategories,
        totalUsers,
        totalQuotes,
        newQuotes,
        recentQuotes,
        quotesByStatus: quotesByStatus.map((r) => ({
          status: r.status,
          count: r._count._all,
        })),
        productsByCategory: productsByCategory
          .map((r) => ({ category: r.category, count: r._count._all }))
          .sort((a, b) => b.count - a.count),
      },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (e) {
    console.error("GET /api/analytics error:", e);
    return NextResponse.json(
      { error: "Failed to load analytics" },
      { status: 500 },
    );
  }
}
