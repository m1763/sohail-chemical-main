import type { Metadata } from "next";
import { generateSEO } from "@/lib/seo";

export const metadata: Metadata = generateSEO({
  title: "Create Account",
  description: "Create an account with Sohail Chemical & Scientific Stores to track your quote requests.",
  path: "/register",
  // Account pages carry no public content and should stay out of search results.
  noIndex: true,
});

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
