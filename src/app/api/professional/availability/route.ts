import { NextResponse } from "next/server";
import { requireRoles } from "@/lib/auth/session";
import { getSupabaseAdmin, formatSupabaseError } from "@/lib/supabase/admin";
import { handleApiError } from "@/lib/api/errors";

export async function GET() {
  try {
    const user = await requireRoles(["professional"]);
    if (!user.professionalProfileId) return NextResponse.json({ blocks: [], bookings: [] });
    const sb = getSupabaseAdmin();
    const [{ data: blocks }, { data: bookings }] = await Promise.all([
      sb.from("professional_availability").select("*").eq("professional_id", user.professionalProfileId).order("start_date"),
      sb.from("bookings").select("id, booking_reference, start_date, end_date, reporting_location, status").eq("professional_id", user.professionalProfileId).in("status", ["confirmed", "in_progress", "pending_confirmation"]).order("start_date"),
    ]);
    return NextResponse.json({ blocks: blocks || [], bookings: bookings || [] });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(req: Request) {
  try {
    const user = await requireRoles(["professional"]);
    if (!user.professionalProfileId) return NextResponse.json({ error: "Profile not found." }, { status: 404 });
    const body = await req.json();
    const startDate = String(body.startDate || "").trim();
    const endDate = String(body.endDate || "").trim();
    const status = String(body.status || "unavailable");
    if (!startDate || !endDate || endDate < startDate) {
      return NextResponse.json({ error: "Valid start and end dates are required." }, { status: 400 });
    }
    const sb = getSupabaseAdmin();
    if (status === "available") {
      const { data: conflicts } = await sb
        .from("bookings")
        .select("booking_reference")
        .eq("professional_id", user.professionalProfileId)
        .in("status", ["confirmed", "in_progress"])
        .lte("start_date", endDate)
        .gte("end_date", startDate)
        .limit(1);
      if (conflicts && conflicts.length > 0) {
        return NextResponse.json({ error: `Conflict detected with booking ${conflicts[0].booking_reference}.` }, { status: 409 });
      }
    }
    const { data, error } = await sb.from("professional_availability").insert({
      professional_id: user.professionalProfileId,
      start_date: startDate,
      end_date: endDate,
      status,
      note: body.note || null,
    }).select("id").single();
    if (error) return NextResponse.json({ error: formatSupabaseError(error) }, { status: 500 });
    return NextResponse.json({ ok: true, id: data?.id }, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function DELETE(req: Request) {
  try {
    const user = await requireRoles(["professional"]);
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id || !user.professionalProfileId) return NextResponse.json({ error: "Invalid request." }, { status: 400 });
    await getSupabaseAdmin().from("professional_availability").delete().eq("id", id).eq("professional_id", user.professionalProfileId);
    return NextResponse.json({ ok: true });
  } catch (err) {
    return handleApiError(err);
  }
}
