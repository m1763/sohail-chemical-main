import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { sendContactEmail } from "@/lib/mailer";

export const dynamic = "force-dynamic";

const contactSchema = z.object({
  name: z.string().trim().min(2, "Please enter your name").max(120),
  email: z.string().trim().email("Please enter a valid email address").max(160),
  phone: z.string().trim().max(40).optional().nullable(),
  company: z.string().trim().max(160).optional().nullable(),
  subject: z.string().trim().max(200).optional().nullable(),
  message: z.string().trim().min(5, "Please enter your message").max(4000),
  /** Honeypot — must stay empty. */
  website: z.string().max(0, "Rejected").optional(),
});

const WINDOW_MS = 10 * 60 * 1000;
const MAX = 5;
const hits = new Map<string, number[]>();

function rateLimited(ip: string) {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  if (recent.length >= MAX) return true;
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) hits.clear();
  return false;
}

export async function POST(req: NextRequest) {
  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    req.headers.get("x-real-ip") ||
    "unknown";

  if (rateLimited(ip)) {
    return NextResponse.json(
      { error: "Too many messages. Please try again in a few minutes." },
      { status: 429 },
    );
  }

  try {
    const data = contactSchema.parse(await req.json());
    const sent = await sendContactEmail({
      name: data.name,
      email: data.email,
      phone: data.phone ?? null,
      company: data.company ?? null,
      subject: data.subject ?? null,
      message: data.message,
    });

    if (!sent) {
      return NextResponse.json(
        {
          error:
            "We could not send your message right now. Please call us on 051-5552337 or email sohailscientificstore@gmail.com.",
        },
        { status: 503 },
      );
    }

    return NextResponse.json({ success: true }, { status: 201 });
  } catch (e) {
    if (e instanceof z.ZodError) {
      return NextResponse.json(
        {
          error: e.errors[0]?.message ?? "Please check the form and try again.",
          fieldErrors: e.flatten().fieldErrors,
        },
        { status: 400 },
      );
    }
    console.error("POST /api/contact error:", e);
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
}
