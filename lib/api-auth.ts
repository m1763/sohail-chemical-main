/**
 * Route-handler auth guards.
 *
 * The middleware only protects /admin *pages* — it does not cover /api routes,
 * so every mutating endpoint must guard itself. Call these at the top of a
 * handler and return the response if one comes back.
 */
import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";

export type SessionRole = "Admin" | "Operator" | "Viewer";

export async function getSessionUser() {
  try {
    const session = await auth();
    if (!session?.user) return null;
    return {
      id: (session.user as any).id as string | undefined,
      name: session.user.name ?? "",
      email: session.user.email ?? "",
      role: ((session.user as any).role ?? "Viewer") as SessionRole,
    };
  } catch {
    return null;
  }
}

const unauthorized = () =>
  NextResponse.json({ error: "Authentication required" }, { status: 401 });

const forbidden = () =>
  NextResponse.json({ error: "You do not have access to this resource" }, { status: 403 });

/** Admin or Operator — anyone who may manage catalogue content. */
export async function requireStaff() {
  const user = await getSessionUser();
  if (!user) return unauthorized();
  if (user.role !== "Admin" && user.role !== "Operator") return forbidden();
  return null;
}

/** Admin only — user management and destructive actions. */
export async function requireAdmin() {
  const user = await getSessionUser();
  if (!user) return unauthorized();
  if (user.role !== "Admin") return forbidden();
  return null;
}
