import type { NextAuthConfig } from "next-auth";

/**
 * Edge-safe NextAuth configuration.
 *
 * The middleware runs on the Edge runtime, where bcrypt and the Prisma client
 * are unavailable. This half of the config carries only what the middleware
 * needs — session strategy, cookie names and the jwt/session callbacks that
 * expose the user's role — and deliberately declares no providers.
 *
 * lib/auth.ts spreads this and adds the Credentials provider for the Node
 * runtime, where sign-in actually happens.
 */
export const authConfig = {
  secret: process.env.AUTH_SECRET ?? process.env.NEXTAUTH_SECRET,
  providers: [],
  callbacks: {
    jwt({ token, user }) {
      if (user) token.role = (user as { role?: string }).role;
      return token;
    },
    session({ session, token }) {
      if (session.user) {
        (session.user as { role?: unknown }).role = token.role;
        (session.user as { id?: unknown }).id = token.sub;
      }
      return session;
    },
  },
  pages: { signIn: "/login" },
  session: { strategy: "jwt" },
  cookies: {
    sessionToken: {
      name: "user-session-token",
      options: {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        secure: process.env.NODE_ENV === "production",
      },
    },
  },
  trustHost: true,
} satisfies NextAuthConfig;
