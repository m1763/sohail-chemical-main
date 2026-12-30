import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { z } from "zod";
import { requireStaff, getSessionUser } from "@/lib/api-auth";
import { sendQuoteEmails } from "@/lib/mailer";

export const dynamic = "force-dynamic";

const quoteItemSchema = z.object({
  productId: z.string().optional().nullable(),
  name: z.string().min(1),
  category: z.string().optional().nullable(),
  model: z.string().max(120).optional().nullable(),
  qty: z.number().int().min(1).max(1_000_000).default(1),
  packSize: z.string().max(120).optional().nullable(),
  grade: z.string().max(120).optional().nullable(),
  notes: z.string().max(1000).optional().nullable(),
});

const quoteSchema = z.object({
  name: z.string().trim().min(2, "Please enter your full name").max(120),
  company: z.string().trim().max(160).optional().nullable(),
  email: z.string().trim().email("Please enter a valid email address").max(160),
  phone: z
    .string()
    .trim()
    .min(7, "Please enter a valid phone number")
    .max(40)
    .regex(/^[0-9+()\-.\s]+$/, "Phone number contains invalid characters"),
  city: z.string().trim().max(120).optional().nullable(),
  address: z.string().trim().max(500).optional().nullable(),
  preferredContact: z.enum(["Email", "Phone", "WhatsApp"]).default("Email"),
  message: z.string().trim().max(4000).optional().nullable(),
  items: z.array(quoteItemSchema).max(200).default([]),
  /** Honeypot: real users never fill this hidden field. */
  website: z.string().max(0, "Rejected").optional(),
});

/** Simple in-memory rate limit — one submission burst per IP. */
const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000;
const RATE_LIMIT_MAX = 5;
const submissions = new Map<string, number[]>();

function rateLimited(ip: string) {
  const now = Date.now();
  const recent = (submissions.get(ip) ?? []).filter(
    (t) => now - t < RATE_LIMIT_WINDOW_MS,
  );
  if (recent.length >= RATE_LIMIT_MAX) return true;
  recent.push(now);
  submissions.set(ip, recent);
  // keep the map from growing without bound
  if (submissions.size > 5000) submissions.clear();
  return false;
}

function makeReference() {
  const now = new Date();
  const stamp = [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, "0"),
    String(now.getDate()).padStart(2, "0"),
  ].join("");
  const rand = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `SCQ-${stamp}-${rand}`;
}

/** Staff-only: list quote requests for the admin panel. */
export async function GET(req: NextRequest) {
  const denied = await requireStaff();
  if (denied) return denied;

  const { searchParams } = new URL(req.url);
  const page = Math.max(1, parseInt(searchParams.get("page") ?? "1", 10));
  const limit = Math.min(200, Math.max(1, parseInt(searchParams.get("limit") ?? "200", 10)));
  const skip = (page - 1) * limit;

  try {
    const [quotes, total] = await Promise.all([
      prisma.quoteRequest.findMany({
        orderBy: { createdAt: "desc" },
        skip,
        take: limit,
      }),
      prisma.quoteRequest.count(),
    ]);
    return NextResponse.json(
      { quotes, total, page, limit, pages: Math.ceil(total / limit) },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (e) {
    console.error("GET /api/quotes error:", e);
    return NextResponse.json(
      { error: "Failed to load quote requests" },
      { status: 500 },
    );
  }
}

/** Public: submit a combined quotation request. */
export async function POST(req: NextRequest) {
  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    req.headers.get("x-real-ip") ||
    "unknown";

  if (rateLimited(ip)) {
    return NextResponse.json(
      { error: "Too many requests. Please try again in a few minutes." },
      { status: 429 },
    );
  }

  let data: z.infer<typeof quoteSchema>;
  try {
    data = quoteSchema.parse(await req.json());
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
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  if (data.items.length === 0 && !data.message?.trim()) {
    return NextResponse.json(
      {
        error:
          "Add at least one product to your quote request, or describe your requirement in the message field.",
      },
      { status: 400 },
    );
  }

  const sessionUser = await getSessionUser();
  const reference = makeReference();

  const record = {
    reference,
    name: data.name,
    company: data.company || null,
    email: data.email.toLowerCase(),
    phone: data.phone,
    city: data.city || null,
    address: data.address || null,
    preferredContact: data.preferredContact,
    message: data.message || null,
    items: data.items.map((i) => ({
      productId: i.productId || null,
      name: i.name,
      category: i.category || null,
      model: i.model || null,
      qty: i.qty,
      packSize: i.packSize || null,
      grade: i.grade || null,
      notes: i.notes || null,
    })),
    status: "New" as const,
    userId: sessionUser?.id ?? null,
  };

  let saved: { id: string } | null = null;
  try {
    saved = await prisma.quoteRequest.create({ data: record as any });
  } catch (e) {
    // A database outage must not lose the enquiry — the notification email
    // below is the fallback delivery path, so log loudly and carry on.
    console.error(
      "[quotes] could not persist quote request",
      reference,
      e instanceof Error ? e.message : e,
    );
  }

  // Email notification (staff) + acknowledgement (customer).
  // Never fails the request: the enquiry is already stored.
  const mail = await sendQuoteEmails({ ...record, id: saved?.id ?? reference });

  if (!saved && !mail.staffSent) {
    return NextResponse.json(
      {
        error:
          "We could not record your request right now. Please call us on 051-5552337 or email sohailscientificstore@gmail.com.",
      },
      { status: 503 },
    );
  }

  return NextResponse.json(
    { ...record, id: saved?.id ?? reference, createdAt: new Date().toISOString() },
    { status: 201 },
  );
}
