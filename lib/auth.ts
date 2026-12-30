import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { z } from "zod";

import { prisma } from "@/lib/prisma";
import { authConfig } from "@/lib/auth.config";

/**
 * Full NextAuth configuration — Node runtime only.
 *
 * Uses the Edge-safe base from lib/auth.config.ts and adds the Credentials
 * provider, which needs bcrypt and Prisma. The middleware imports the base
 * config instead, so neither dependency is pulled into the Edge bundle.
 */
const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  providers: [
    Credentials({
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        try {
          const parsed = loginSchema.safeParse(credentials);
          if (!parsed.success) return null;

          const email = parsed.data.email.toLowerCase();
          const user = await prisma.user.findUnique({ where: { email } });
          if (!user || user.status === "Suspended") return null;

          const valid = await bcrypt.compare(parsed.data.password, user.password);
          if (!valid) return null;

          // Non-blocking: a failed timestamp update must not fail the sign-in.
          prisma.user
            .update({ where: { id: user.id }, data: { lastActive: new Date() } })
            .catch(() => {});

          return {
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role,
          };
        } catch (err) {
          console.error(
            "[auth] authorize error:",
            err instanceof Error ? err.message : err,
          );
          return null;
        }
      },
    }),
  ],
});
