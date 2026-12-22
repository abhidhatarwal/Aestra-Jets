import { NextResponse } from "next/server";
import { requirePermission } from "@/lib/auth/session";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import { handleApiError } from "@/lib/api/errors";

export async function GET() {
  try {
    await requirePermission("audit.view");
    const { data } = await getSupabaseAdmin()
      .from("audit_logs")
      .select("*, users!actor_user_id(full_name, email)")
      .order("created_at", { ascending: false })
      .limit(150);
    return NextResponse.json({
      logs: (data || []).map((l: Record<string, unknown>) => ({
        ...l,
        actor_name: (l.users as { full_name?: string } | null)?.full_name || null,
        actor_email: (l.users as { email?: string } | null)?.email || null,
      })),
    });
  } catch (err) {
    return handleApiError(err);
  }
}
