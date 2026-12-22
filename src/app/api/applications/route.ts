import { NextResponse } from "next/server";
import { requireAuth, requireRoles } from "@/lib/auth/session";
import { getSupabaseAdmin, formatSupabaseError } from "@/lib/supabase/admin";
import { evaluateMatch, DEFAULT_MATCHING_WEIGHTS, type MatchingWeights } from "@/lib/matching/engine";
import { createNotification, logAudit } from "@/lib/audit";
import { handleApiError } from "@/lib/api/errors";

export async function GET() {
  try {
    const user = await requireAuth();
    const sb = getSupabaseAdmin();

    if (user.primaryRole === "professional" && user.professionalProfileId) {
      const { data } = await sb
        .from("applications")
        .select("*, crew_requirements(title, aircraft_manufacturer, aircraft_model, assignment_location, start_date, end_date, operator_organisations(company_name))")
        .eq("professional_id", user.professionalProfileId)
        .order("created_at", { ascending: false });
      return NextResponse.json({
        applications: (data || []).map((a: Record<string, unknown>) => {
          const r = a.crew_requirements as Record<string, unknown> | null;
          return {
            ...a,
            requirement_title: r?.title || "",
            start_date: r?.start_date || null,
            end_date: r?.end_date || null,
            company_name: (r?.operator_organisations as { company_name?: string } | null)?.company_name || "",
          };
        }),
      });
    }

    if (user.primaryRole === "operator" && user.organisationId) {
      const { data: reqs } = await sb.from("crew_requirements").select("id").eq("organisation_id", user.organisationId);
      const reqIds = (reqs || []).map((r) => r.id);
      if (reqIds.length === 0) return NextResponse.json({ applications: [] });
      const { data } = await sb
        .from("applications")
        .select("*, crew_requirements(title, start_date, end_date), professional_profiles(category, current_location, total_flight_hours, pic_hours, verification_status, users(full_name))")
        .in("requirement_id", reqIds)
        .order("match_score", { ascending: false });
      return NextResponse.json({
        applications: (data || []).map((a: Record<string, unknown>) => {
          const r = a.crew_requirements as Record<string, unknown> | null;
          const p = a.professional_profiles as Record<string, unknown> | null;
          return {
            ...a,
            requirement_title: r?.title || "",
            start_date: r?.start_date || null,
            professional_name: (p?.users as { full_name?: string } | null)?.full_name || "Professional",
            current_location: p?.current_location || "",
            total_flight_hours: p?.total_flight_hours || 0,
            verification_status: p?.verification_status || "submitted",
          };
        }),
      });
    }

    const { data } = await sb.from("applications").select("*").order("created_at", { ascending: false }).limit(100);
    return NextResponse.json({ applications: data || [] });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(req: Request) {
  try {
    const user = await requireRoles(["professional"]);
    if (!user.professionalProfileId) return NextResponse.json({ error: "Professional profile required." }, { status: 400 });
    const body = await req.json();
    const requirementId = String(body.requirementId || "");
    const sb = getSupabaseAdmin();

    const { data: requirement } = await sb.from("crew_requirements").select("*").eq("id", requirementId).maybeSingle();
    if (!requirement || !["published", "receiving_applications"].includes(String(requirement.status))) {
      return NextResponse.json({ error: "This assignment is no longer accepting applications." }, { status: 400 });
    }

    const { data: prof } = await sb
      .from("professional_profiles")
      .select("*, professional_aircraft_ratings(manufacturer, model, type_rating_code, is_current)")
      .eq("id", user.professionalProfileId)
      .maybeSingle();

    const { data: wRow } = await sb.from("system_settings").select("value_json").eq("key", "matching_weights").maybeSingle();
    const weights: MatchingWeights = (wRow?.value_json as MatchingWeights) || DEFAULT_MATCHING_WEIGHTS;

    const match = prof
      ? evaluateMatch(
          {
            id: prof.id,
            category: prof.category,
            verificationStatus: prof.verification_status,
            availabilityStatus: prof.availability_status,
            availableFromDate: prof.available_from_date,
            currentLocation: prof.current_location,
            preferredRegions: prof.preferred_regions || [],
            preferredCountries: prof.preferred_countries || [],
            totalFlightHours: Number(prof.total_flight_hours || 0),
            picHours: Number(prof.pic_hours || 0),
            totalExperienceYears: Number(prof.total_experience_years || 0),
            aircraftRatings: ((prof.professional_aircraft_ratings as Array<{ manufacturer: string; model: string; type_rating_code?: string; is_current: boolean }>) || []).map((r) => ({
              manufacturer: r.manufacturer,
              model: r.model,
              typeRatingCode: r.type_rating_code || null,
              isCurrent: Boolean(r.is_current),
            })),
          },
          {
            professionalCategory: String(requirement.professional_category),
            aircraftManufacturer: requirement.aircraft_manufacturer,
            aircraftModel: requirement.aircraft_model,
            requiredTypeRating: requirement.required_type_rating,
            assignmentLocation: requirement.assignment_location,
            country: requirement.country,
            region: requirement.region,
            startDate: String(requirement.start_date),
            endDate: String(requirement.end_date),
            minTotalHours: Number(requirement.min_total_hours || 0),
            minPicHours: Number(requirement.min_pic_hours || 0),
            jurisdiction: requirement.jurisdiction,
          },
          weights
        )
      : null;

    const { data, error } = await sb.from("applications").insert({
      requirement_id: requirementId,
      professional_id: user.professionalProfileId,
      cover_note: body.coverNote || null,
      proposed_rate: body.proposedRate ? Number(body.proposedRate) : null,
      proposed_currency: body.proposedCurrency || requirement.compensation_currency || "USD",
      match_score: match?.score ?? null,
      match_tier: match?.tier ?? "potential_match",
      match_breakdown: match?.breakdown ?? {},
      status: "applied",
    }).select("id").single();

    if (error) {
      if (error.code === "23505") return NextResponse.json({ error: "You have already applied to this requirement." }, { status: 409 });
      return NextResponse.json({ error: formatSupabaseError(error) }, { status: 500 });
    }

    await createNotification({
      userId: String(requirement.created_by),
      category: "application",
      title: "New Application Received",
      message: `${user.fullName} applied for "${requirement.title}" (Match: ${match?.score ?? "—"}%).`,
      linkUrl: "/operator/applications",
    });
    await logAudit({ actorUserId: user.id, action: "application.submitted", entityType: "application", entityId: data?.id });
    return NextResponse.json({ ok: true, id: data?.id, match }, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}
