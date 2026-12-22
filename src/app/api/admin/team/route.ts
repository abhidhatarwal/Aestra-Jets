import { NextResponse } from "next/server";
import { requireRoles } from "@/lib/auth/session";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import { handleApiError } from "@/lib/api/errors";

export async function GET() {
  try {
    const user = await requireRoles(["super_admin", "admin_staff"]);
    const allowed =
      user.roles.includes("super_admin") ||
      user.hierarchyLevel === 1 ||
      user.hierarchyLevel === 2 ||
      user.hierarchyLevel === 3;
    if (!allowed) {
      return NextResponse.json(
        { error: "Organisation Chart access is restricted to CEO, COO, and VP Ops." },
        { status: 403 }
      );
    }
    const sb = getSupabaseAdmin();

    const [{ data: setting }, { count: profCount }, { count: opCount }] = await Promise.all([
      sb.from("system_settings").select("value_json").eq("key", "org_hierarchy").maybeSingle(),
      sb.from("professional_profiles").select("id", { count: "exact", head: true }).is("deleted_at", null),
      sb.from("operator_organisations").select("id", { count: "exact", head: true }).is("deleted_at", null),
    ]);

    const val = (setting?.value_json as { maxActiveCoo?: number; members?: unknown[]; updatedAt?: string } | null) || {
      maxActiveCoo: 1,
      members: [],
    };

    return NextResponse.json({
      maxActiveCoo: val.maxActiveCoo ?? 1,
      members: val.members ?? [],
      updatedAt: val.updatedAt ?? null,
      level5Counts: {
        professionals: profCount ?? 0,
        operators: opCount ?? 0,
      },
    });
  } catch (err) {
    return handleApiError(err);
  }
}
