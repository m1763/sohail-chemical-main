import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Admin Sign In | Sohail Chemical & Scientific Stores",
  robots: "noindex, nofollow",
};

export default function AdminLoginLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
