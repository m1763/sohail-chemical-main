import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/api-auth";

export const dynamic = "force-dynamic";

/**
 * The signed-in customer's own quote requests.
 *
 * Matched by user id where the request was submitted while signed in, and by
 * email otherwise, so requests made before signing in still show up.
 */
export async function GET() {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json(
      { error: "Authentication required" },
      { status: 401 },
    );
  }

  try {
    const quotes = await prisma.quoteRequest.findMany({
      where: {
        OR: [
          ...(user.id ? [{ userId: user.id }] : []),
          { email: user.email.toLowerCase() },
        ],
      },
      orderBy: { createdAt: "desc" },
      take: 100,
    });
    return NextResponse.json(quotes, {
      headers: { "Cache-Control": "no-store" },
    });
  } catch (e) {
    console.error("GET /api/quotes/mine error:", e);
    return NextResponse.json(
      { error: "Failed to load your quote requests" },
      { status: 500 },
    );
  }
}
