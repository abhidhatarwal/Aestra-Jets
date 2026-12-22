import { NextResponse } from "next/server";
import { requireRoles } from "@/lib/auth/session";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import { logAudit } from "@/lib/audit";
import { handleApiError } from "@/lib/api/errors";

export async function POST(req: Request) {
  try {
    const user = await requireRoles(["operator"]);
    const body = await req.json();
    const bookingId = String(body.bookingId || "");
    const overallRating = Number(body.overallRating || 0);
    if (!bookingId || overallRating < 1 || overallRating > 5) return NextResponse.json({ error: "Provide valid booking and rating (1-5)." }, { status: 400 });

    const sb = getSupabaseAdmin();
    const { data: booking } = await sb
      .from("bookings")
      .select("*, professional_profiles(user_id)")
      .eq("id", bookingId)
      .eq("organisation_id", user.organisationId ?? "")
      .eq("status", "completed")
      .maybeSingle();
    if (!booking) return NextResponse.json({ error: "Reviews can only be submitted for your completed assignments." }, { status: 400 });

    await sb.from("reviews").insert({
      booking_id: bookingId,
      reviewer_id: user.id,
      reviewee_user_id: (booking.professional_profiles as { user_id: string }).user_id,
      professional_id: booking.professional_id,
      overall_rating: overallRating,
      punctuality_rating: Number(body.punctualityRating || overallRating),
      professionalism_rating: Number(body.professionalismRating || overallRating),
      communication_rating: Number(body.communicationRating || overallRating),
      comment: body.comment || null,
    });

    const { data: allR } = await sb.from("reviews").select("overall_rating").eq("professional_id", booking.professional_id);
    const cnt = allR?.length || 0;
    const avg = cnt > 0 ? Math.round(((allR || []).reduce((s, r) => s + r.overall_rating, 0) / cnt) * 100) / 100 : 0;
    await sb.from("professional_profiles").update({ rating_avg: avg, rating_count: cnt }).eq("id", booking.professional_id);
    await logAudit({ actorUserId: user.id, action: "review.submitted", entityType: "review", entityId: bookingId });
    return NextResponse.json({ ok: true }, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}
