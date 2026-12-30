import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/seo";

export default function robots(): MetadataRoute.Robots {
  const blockedScrapers = [
    "Bytespider",
    "GPTBot",
    "ChatGPT-User",
    "ClaudeBot",
    "anthropic-ai",
    "CCBot",
    "Amazonbot",
    "AhrefsBot",
    "SemrushBot",
    "DotBot",
    "MJ12bot",
    "BLEXBot",
    "DataForSeoBot",
  ];

  return {
    rules: [
      {
        userAgent: blockedScrapers,
        disallow: "/",
      },
      {
        userAgent: "*",
        allow: "/",
        disallow: [
          "/admin/",
          "/admin-login",
          "/api/",
          "/login",
          "/register",
          "/profile",
          "/_next/",
        ],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
