import type { Metadata } from "next";
import { generateSEO } from "@/lib/seo";

export const metadata: Metadata = generateSEO({
  title: "Sign In",
  description: "Sign in to your Sohail Chemical & Scientific Stores account to track your quote requests.",
  path: "/login",
  // Account pages carry no public content and should stay out of search results.
  noIndex: true,
});

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
