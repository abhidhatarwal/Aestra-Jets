import { NextResponse } from "next/server";
import { contactInquirySchema } from "@/lib/validation/schemas";
import { getDb, newId, nowIso } from "@/lib/db/sqlite";
import { getSupabaseAdmin, isSupabaseMode, formatSupabaseError } from "@/lib/supabase/admin";
import { notifyAdmins } from "@/lib/audit";
import { handleApiError } from "@/lib/api/errors";
import { checkRateLimit, getRequestIp } from "@/lib/security/rate-limit";

export async function POST(req: Request) {
  try {
    const ip = getRequestIp(req);
    const rl = checkRateLimit({ key: `contact:ip:${ip}`, limit: 5, windowMs: 15 * 60_000 });
    if (!rl.allowed) {
      return NextResponse.json(
        { error: "Too many enquiries sent. Please wait a few minutes and try again." },
        { status: 429, headers: { "Retry-After": String(rl.retryAfterSec) } }
      );
    }

    const body = await req.json();
    const parsed = contactInquirySchema.parse(body);

    if (isSupabaseMode()) {
      const { data, error } = await getSupabaseAdmin()
        .from("contact_inquiries")
        .insert({
          name: parsed.name,
          email: parsed.email.toLowerCase(),
          organisation: parsed.organisation || null,
          inquiry_type: parsed.inquiryType,
          message: parsed.message,
          status: "new",
        })
        .select("id")
        .single();
      if (error) return NextResponse.json({ error: formatSupabaseError(error) }, { status: 500 });

      await notifyAdmins(
        "inquiry",
        `New Contact Inquiry (${parsed.inquiryType})`,
        `${parsed.name} (${parsed.email}) submitted an enquiry.`,
        "/admin"
      );
      return NextResponse.json({ ok: true, id: data.id }, { status: 201 });
    }

    const db = getDb();
    const id = newId();
    db.prepare(
      `INSERT INTO contact_inquiries (id, name, email, organisation, inquiry_type, message, status, created_at)
       VALUES (?, ?, ?, ?, ?, ?, 'new', ?)`
    ).run(id, parsed.name, parsed.email.toLowerCase(), parsed.organisation || null, parsed.inquiryType, parsed.message, nowIso());

    await notifyAdmins("inquiry", `New Contact Inquiry (${parsed.inquiryType})`, `${parsed.name} (${parsed.email}) submitted an enquiry.`, "/admin");
    return NextResponse.json({ ok: true, id }, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}
