import type { Metadata, Viewport } from "next";
import "./globals.css";
import { AppStoreProvider } from "@/store/AppStore";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import LoadingProvider from "@/components/providers/loading-provider";
import TopProgressBar from "@/components/ui/top-progress-bar";
import { generateSEO, SITE_URL } from "@/lib/seo";
import {
  LocalBusinessSchema,
  OrganizationSchema,
  WebsiteSchema,
} from "@/components/seo/structured-data";

export const metadata: Metadata = {
  ...generateSEO(),
  metadataBase: new URL(SITE_URL),
  icons: {
    icon: [
      { url: "/brand/icon-512.png", type: "image/png", sizes: "512x512" },
      { url: "/brand/icon-192.png", type: "image/png", sizes: "192x192" },
    ],
    shortcut: "/brand/icon-192.png",
    apple: [{ url: "/brand/apple-icon.png", sizes: "180x180" }],
  },
};

export const viewport: Viewport = {
  themeColor: "#1C3A72",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Archivo:wght@500;600;700;800&family=Inter:wght@400;500;600;700&display=swap"
        />
        <OrganizationSchema />
        <LocalBusinessSchema />
        <WebsiteSchema />
      </head>
      <body>
        <AppStoreProvider>
          <TooltipProvider>
            <LoadingProvider>
              <TopProgressBar />
              <Toaster />
              <Sonner />
              {children}
            </LoadingProvider>
          </TooltipProvider>
        </AppStoreProvider>
      </body>
    </html>
  );
}
