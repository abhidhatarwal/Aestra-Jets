import { NextResponse } from "next/server";
import { requireRoles, requirePermission } from "@/lib/auth/session";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import { logAudit } from "@/lib/audit";
import { handleApiError } from "@/lib/api/errors";

export async function GET() {
  try {
    await requireRoles(["super_admin", "admin_staff"]);
    const { data } = await getSupabaseAdmin().from("system_settings").select("*").order("category").order("key");
    return NextResponse.json({
      settings: (data || []).map((r) => ({
        key: r.key,
        category: r.category,
        value: r.value_json,
        description: r.description,
        updatedAt: r.updated_at,
      })),
    });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function PATCH(req: Request) {
  try {
    const admin = await requirePermission("settings.manage");
    const body = await req.json();
    const key = String(body.key || "").trim();
    if (!key || body.value === undefined) return NextResponse.json({ error: "Setting key and value are required." }, { status: 400 });
    await getSupabaseAdmin().from("system_settings").upsert({
      key,
      category: String(body.category || "general"),
      value_json: body.value,
      description: String(body.description || ""),
      updated_by: admin.id,
      updated_at: new Date().toISOString(),
    });
    await logAudit({ actorUserId: admin.id, action: "settings.updated", entityType: "system_setting", entityId: key, afterState: body.value });
    return NextResponse.json({ ok: true });
  } catch (err) {
    return handleApiError(err);
  }
}
