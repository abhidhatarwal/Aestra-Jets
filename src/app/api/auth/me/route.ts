import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth/session";
import { getDb } from "@/lib/db/sqlite";
import { getSupabaseAdmin, isSupabaseMode } from "@/lib/supabase/admin";

export async function GET() {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ user: null }, { status: 200 });
  }

  if (user.isEphemeral) {
    return NextResponse.json({
      user,
      unreadNotifications: 0,
      orgVerificationStatus: user.primaryRole === "operator" ? "draft" : null,
      profVerificationStatus: user.primaryRole === "professional" ? "draft" : null,
    });
  }

  if (isSupabaseMode()) {
    const sb = getSupabaseAdmin();
    const { count } = await sb
      .from("notifications")
      .select("id", { count: "exact", head: true })
      .eq("user_id", user.id)
      .eq("is_read", false);

    let orgVerificationStatus: string | null = null;
    if (user.organisationId) {
      const { data } = await sb
        .from("operator_organisations")
        .select("verification_status")
        .eq("id", user.organisationId)
        .maybeSingle();
      orgVerificationStatus = data?.verification_status ?? null;
    }

    let profVerificationStatus: string | null = null;
    if (user.professionalProfileId) {
      const { data } = await sb
        .from("professional_profiles")
        .select("verification_status")
        .eq("id", user.professionalProfileId)
        .maybeSingle();
      profVerificationStatus = data?.verification_status ?? null;
    }

    return NextResponse.json({
      user,
      unreadNotifications: count ?? 0,
      orgVerificationStatus,
      profVerificationStatus,
    });
  }

  const db = getDb();
  const unreadCount = (
    db
      .prepare("SELECT COUNT(*) as c FROM notifications WHERE user_id = ? AND is_read = 0")
      .get(user.id) as { c: number }
  ).c;

  let orgVerificationStatus: string | null = null;
  if (user.organisationId) {
    const org = db
      .prepare("SELECT verification_status FROM operator_organisations WHERE id = ? LIMIT 1")
      .get(user.organisationId) as { verification_status: string } | undefined;
    orgVerificationStatus = org?.verification_status ?? null;
  }

  let profVerificationStatus: string | null = null;
  if (user.professionalProfileId) {
    const prof = db
      .prepare("SELECT verification_status FROM professional_profiles WHERE id = ? LIMIT 1")
      .get(user.professionalProfileId) as { verification_status: string } | undefined;
    profVerificationStatus = prof?.verification_status ?? null;
  }

  return NextResponse.json({
    user,
    unreadNotifications: unreadCount,
    orgVerificationStatus,
    profVerificationStatus,
  });
}
