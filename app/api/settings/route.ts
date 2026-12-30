import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireStaff } from "@/lib/api-auth";
import { PUBLIC_CACHE_HEADERS, revalidateSettingsCache } from "@/lib/cache";
import { sanitizeWhatsappDigits } from "@/lib/site-settings-shared";

// GET all settings as a key-value object
export async function GET(req: NextRequest) {
  try {
    const fresh = new URL(req.url).searchParams.get("fresh") === "1";
    const settings = await prisma.siteSettings.findMany();
    const obj: Record<string, string> = {};
    settings.forEach((s) => { obj[s.key] = s.value; });
    return NextResponse.json(obj, {
      headers: fresh ? { "Cache-Control": "no-store" } : PUBLIC_CACHE_HEADERS,
    });
  } catch {
    return NextResponse.json({ error: "Failed to fetch settings" }, { status: 500 });
  }
}

// POST — upsert multiple settings at once
// Body: { key: value, key2: value2, ... }
export async function POST(req: NextRequest) {
  const denied = await requireStaff();
  if (denied) return denied;

  try {
    const body = await req.json() as Record<string, string>;
    const ops = Object.entries(body).map(([key, rawValue]) => {
      const value =
        key === "contact_whatsapp" && typeof rawValue === "string" && rawValue.trim()
          ? sanitizeWhatsappDigits(rawValue)
          : String(rawValue ?? "").trim();
      return prisma.siteSettings.upsert({
        where: { key },
        update: { value },
        create: { key, value },
      });
    });
    await Promise.all(ops);
    revalidateSettingsCache();
    return NextResponse.json({ success: true });
  } catch (e: any) {
    return NextResponse.json({ error: e.message ?? "Failed to save settings" }, { status: 400 });
  }
}
