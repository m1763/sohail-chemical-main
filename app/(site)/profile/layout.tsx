import type { Metadata } from "next";
import { SessionProvider } from "next-auth/react";
import { generateSEO } from "@/lib/seo";

export const metadata: Metadata = generateSEO({
  title: "My Account",
  description: "Your quote requests with Sohail Chemical & Scientific Stores.",
  path: "/profile",
  noIndex: true,
});

export default function ProfileLayout({ children }: { children: React.ReactNode }) {
  return (
    <SessionProvider refetchOnWindowFocus={false} refetchInterval={0}>
      {children}
    </SessionProvider>
  );
}
