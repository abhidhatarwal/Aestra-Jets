import { NextResponse } from "next/server";
import { requireAuth, requireRoles } from "@/lib/auth/session";
import { getSupabaseAdmin, formatSupabaseError } from "@/lib/supabase/admin";
import { requirementSchema } from "@/lib/validation/schemas";
import { logAudit } from "@/lib/audit";
import { handleApiError } from "@/lib/api/errors";

export async function GET(req: Request) {
  try {
    const user = await requireAuth();
    const { searchParams } = new URL(req.url);
    const scope = searchParams.get("scope") || "default";
    const sb = getSupabaseAdmin();

    if ((user.roles.includes("super_admin") || user.roles.includes("admin_staff")) && scope !== "marketplace") {
      const { data } = await sb
        .from("crew_requirements")
        .select("*, operator_organisations(company_name), applications(count)")
        .is("deleted_at", null)
        .order("created_at", { ascending: false });
      return NextResponse.json({
        requirements: (data || []).map((r: Record<string, unknown>) => ({
          ...r,
          company_name: (r.operator_organisations as { company_name?: string } | null)?.company_name || "Operator",
          application_count: ((r.applications as Array<{ count: number }>)?.[0]?.count) ?? 0,
        })),
      });
    }

    if (user.primaryRole === "operator" && user.organisationId) {
      const { data } = await sb
        .from("crew_requirements")
        .select("*, operator_organisations(company_name), applications(count)")
        .eq("organisation_id", user.organisationId)
        .is("deleted_at", null)
        .order("created_at", { ascending: false });
      return NextResponse.json({
        requirements: (data || []).map((r: Record<string, unknown>) => ({
          ...r,
          company_name: (r.operator_organisations as { company_name?: string } | null)?.company_name || "Operator",
          application_count: ((r.applications as Array<{ count: number }>)?.[0]?.count) ?? 0,
        })),
      });
    }

    const { data } = await sb
      .from("crew_requirements")
      .select("*, operator_organisations(company_name, country)")
      .in("status", ["published", "receiving_applications"])
      .is("deleted_at", null)
      .order("is_urgent", { ascending: false })
      .order("start_date", { ascending: true });

    let myApps: Record<string, string> = {};
    if (user.professionalProfileId) {
      const { data: apps } = await sb
        .from("applications")
        .select("requirement_id, status")
        .eq("professional_id", user.professionalProfileId);
      myApps = Object.fromEntries((apps || []).map((a) => [a.requirement_id, a.status]));
    }

    return NextResponse.json({
      requirements: (data || []).map((r: Record<string, unknown>) => ({
        ...r,
        company_name: (r.operator_organisations as { company_name?: string } | null)?.company_name || "Operator",
        my_application_status: myApps[String(r.id)] || null,
      })),
    });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(req: Request) {
  try {
    const user = await requireRoles(["operator", "super_admin"]);
    if (!user.organisationId) return NextResponse.json({ error: "Operator organisation profile required." }, { status: 400 });
    const parsed = requirementSchema.parse(await req.json());
    if (parsed.endDate < parsed.startDate) return NextResponse.json({ error: "End date must be on or after start date." }, { status: 400 });

    const sb = getSupabaseAdmin();
    if (parsed.status === "published" && !user.roles.includes("super_admin")) {
      const { data: org } = await sb.from("operator_organisations").select("verification_status").eq("id", user.organisationId).maybeSingle();
      if (org?.verification_status !== "approved") {
        return NextResponse.json({ error: "Your organisation must be verified before publishing live requirements. Save as Draft and submit your organisation credentials for review." }, { status: 403 });
      }
    }

    const durationDays = Math.max(1, Math.round((new Date(parsed.endDate).getTime() - new Date(parsed.startDate).getTime()) / 86400000) + 1);
    const { data, error } = await sb.from("crew_requirements").insert({
      organisation_id: user.organisationId,
      created_by: user.id,
      title: parsed.title,
      professional_category: parsed.professionalCategory,
      required_position: parsed.requiredPosition,
      aircraft_manufacturer: parsed.aircraftManufacturer ?? null,
      aircraft_model: parsed.aircraftModel ?? null,
      required_type_rating: parsed.requiredTypeRating ?? null,
      assignment_location: parsed.assignmentLocation,
      departure_location: parsed.departureLocation ?? null,
      country: parsed.country ?? null,
      region: parsed.region ?? null,
      start_date: parsed.startDate,
      end_date: parsed.endDate,
      reporting_datetime: parsed.reportingDatetime || null,
      estimated_duration_days: durationDays,
      min_total_hours: parsed.minTotalHours ?? 0,
      min_pic_hours: parsed.minPicHours ?? 0,
      licence_requirements: parsed.licenceRequirements ?? null,
      other_qualifications: parsed.otherQualifications ?? null,
      jurisdiction: parsed.jurisdiction ?? null,
      compensation_amount: parsed.compensationAmount ?? null,
      compensation_currency: parsed.compensationCurrency,
      compensation_unit: parsed.compensationUnit,
      accommodation_provided: parsed.accommodationProvided,
      travel_provided: parsed.travelProvided,
      additional_instructions: parsed.additionalInstructions ?? null,
      application_deadline: parsed.applicationDeadline || null,
      is_urgent: parsed.isUrgent,
      status: parsed.status,
    }).select("id").single();

    if (error) return NextResponse.json({ error: formatSupabaseError(error) }, { status: 500 });
    await logAudit({ actorUserId: user.id, action: "requirement.created", entityType: "crew_requirement", entityId: data?.id });
    return NextResponse.json({ ok: true, id: data?.id }, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}
