import NextAuth from "next-auth";
import { NextResponse } from "next/server";
import { authConfig } from "@/lib/auth.config";

/**
 * Protects the /admin pages.
 *
 * Uses the Edge-safe auth config so bcrypt and Prisma stay out of the Edge
 * bundle — the session role is read straight from the signed JWT.
 *
 * Note: this covers admin *pages* only. API route handlers guard themselves
 * via lib/api-auth.ts.
 */
const { auth } = NextAuth(authConfig);

export default auth((req) => {
  const { pathname } = req.nextUrl;
  if (!pathname.startsWith("/admin")) return NextResponse.next();

  if (!req.auth) {
    const loginUrl = new URL("/admin-login", req.nextUrl.origin);
    loginUrl.searchParams.set("callbackUrl", pathname);
    return NextResponse.redirect(loginUrl);
  }

  const role = (req.auth.user as { role?: string } | undefined)?.role;

  // Only Admin may reach the admin panel.
  if (role !== "Admin") {
    const target = role === "Viewer" ? "/profile" : "/";
    return NextResponse.redirect(new URL(target, req.nextUrl.origin));
  }

  return NextResponse.next();
});

export const config = {
  matcher: ["/admin/:path*"],
};
