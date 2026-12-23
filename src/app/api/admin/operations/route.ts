import { NextResponse } from "next/server";
import { requireRoles } from "@/lib/auth/session";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import { handleApiError } from "@/lib/api/errors";

export async function GET() {
  try {
    const user = await requireRoles(["super_admin", "admin_staff"]);
    const isCeo = user.roles.includes("super_admin") || user.hierarchyLevel === 1;
    const allowed =
      !user.isAdvisor &&
      (isCeo ||
        user.hierarchyLevel === 2 ||
        user.hierarchyLevel === 3 ||
        user.permissions.includes("marketplace.moderate"));

    if (!allowed) {
      return NextResponse.json({ error: "Operations monitoring permission required." }, { status: 403 });
    }

    const sb = getSupabaseAdmin();
    const [reqRes, bookRes] = await Promise.all([
      sb
        .from("crew_requirements")
        .select("id, title, professional_category, aircraft_manufacturer, aircraft_model, assignment_location, start_date, end_date, status, created_at, operator_organisations(company_name)")
        .is("deleted_at", null)
        .order("created_at", { ascending: false })
        .limit(150),
      sb
        .from("bookings")
        .select("id, booking_reference, status, start_date, end_date, created_at, operator_organisations(company_name), professional_profiles(category, users(full_name))")
        .order("created_at", { ascending: false })
        .limit(150),
    ]);

    return NextResponse.json({
      requirements: (reqRes.data || []).map((r: Record<string, unknown>) => ({
        ...r,
        company_name: (r.operator_organisations as { company_name?: string } | null)?.company_name || "—",
      })),
      bookings: (bookRes.data || []).map((b: Record<string, unknown>) => {
        const pp = b.professional_profiles as { category?: string; users?: { full_name?: string } } | null;
        return {
          ...b,
          company_name: (b.operator_organisations as { company_name?: string } | null)?.company_name || "—",
          professional_name: pp?.users?.full_name || "—",
          professional_category: pp?.category || "",
        };
      }),
    });
  } catch (err) {
    return handleApiError(err);
  }
}
