import type { Metadata, Viewport } from "next";
import "./globals.css";
import { Archivo, Inter } from "next/font/google";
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

const archivo = Archivo({
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
  variable: "--font-display",
  display: "swap",
  preload: false,
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-body",
  display: "swap",
  preload: false,
});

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
    <html lang="en" className={`${archivo.variable} ${inter.variable}`}>
      <head>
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
