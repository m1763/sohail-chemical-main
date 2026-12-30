import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { z } from "zod";

export const dynamic = "force-dynamic";

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

/**
 * Pre-flight check for the admin sign-in form.
 *
 * Confirms the credentials belong to an active Admin before the NextAuth
 * sign-in call, so a non-admin gets a clear message instead of a silent
 * redirect loop.
 *
 * Responses are deliberately uniform: a wrong email, a wrong password and a
 * suspended account all return the same message, so this endpoint cannot be
 * used to discover which addresses have accounts.
 */
const GENERIC_ERROR = "Invalid email or password.";

const WINDOW_MS = 15 * 60 * 1000;
const MAX_ATTEMPTS = 10;
const attempts = new Map<string, number[]>();

function rateLimited(ip: string) {
  const now = Date.now();
  const recent = (attempts.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  if (recent.length >= MAX_ATTEMPTS) return true;
  recent.push(now);
  attempts.set(ip, recent);
  if (attempts.size > 2000) attempts.clear();
  return false;
}

export async function POST(req: NextRequest) {
  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    req.headers.get("x-real-ip") ||
    "unknown";

  if (rateLimited(ip)) {
    return NextResponse.json(
      { error: "Too many attempts. Please try again later." },
      { status: 429 },
    );
  }

  try {
    const parsed = loginSchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json({ error: GENERIC_ERROR }, { status: 400 });
    }

    const email = parsed.data.email.toLowerCase();
    const user = await prisma.user.findUnique({ where: { email } });

    // Always run a comparison so the response time does not reveal whether
    // the account exists.
    const hash =
      user?.password ??
      "$2a$10$invalidinvalidinvalidinvalidinvalidinvalidinvalidinvalidiu";
    const passwordOk = await bcrypt.compare(parsed.data.password, hash);

    if (!user || !passwordOk || user.status === "Suspended" || user.role !== "Admin") {
      return NextResponse.json({ error: GENERIC_ERROR }, { status: 401 });
    }

    return NextResponse.json({
      success: true,
      user: { id: user.id, name: user.name, email: user.email, role: user.role },
    });
  } catch (error) {
    console.error("[admin-login] error:", error);
    return NextResponse.json({ error: "Login failed" }, { status: 500 });
  }
}
