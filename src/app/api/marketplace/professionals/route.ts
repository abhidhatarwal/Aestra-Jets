import { NextResponse } from "next/server";
import { requireRoles } from "@/lib/auth/session";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import { evaluateMatch, DEFAULT_MATCHING_WEIGHTS, type MatchingWeights } from "@/lib/matching/engine";
import { handleApiError } from "@/lib/api/errors";

export async function GET(req: Request) {
  try {
    const user = await requireRoles(["operator", "super_admin", "admin_staff"]);
    const { searchParams } = new URL(req.url);
    const category = searchParams.get("category") || "";
    const aircraft = (searchParams.get("aircraft") || "").trim().toLowerCase();
    const location = (searchParams.get("location") || "").trim().toLowerCase();
    const availability = searchParams.get("availability") || "";
    const minTotalHours = Number(searchParams.get("minTotalHours") || 0);
    const minPicHours = Number(searchParams.get("minPicHours") || 0);
    const requirementId = searchParams.get("requirementId") || "";
    const query = (searchParams.get("q") || "").trim().toLowerCase();

    const sb = getSupabaseAdmin();
    const isAdmin = user.roles.includes("super_admin") || user.roles.includes("admin_staff");

    let operatorVerified = isAdmin;
    if (!isAdmin && user.organisationId) {
      const { data: org } = await sb
        .from("operator_organisations")
        .select("verification_status")
        .eq("id", user.organisationId)
        .maybeSingle();
      operatorVerified = org?.verification_status === "approved";
    }

    let profQuery = sb
      .from("professional_profiles")
      .select(
        `id, category, headline, bio, current_location, country_of_residence,
         availability_status, available_from_date, preferred_countries, preferred_regions,
         total_flight_hours, pic_hours, sic_hours, total_experience_years,
         verification_status, profile_visibility, rating_avg, rating_count,
         expected_daily_rate, expected_currency,
         users(full_name, avatar_url),
         professional_aircraft_ratings(manufacturer, model, type_rating_code, is_current)`
      )
      .is("deleted_at", null);

    if (!isAdmin) {
      profQuery = profQuery.eq("verification_status", "approved").neq("profile_visibility", "hidden");
    }

    const { data: rawProfiles } = await profQuery;

    let requirement: Record<string, unknown> | null = null;
    if (requirementId) {
      const { data } = await sb.from("crew_requirements").select("*").eq("id", requirementId).maybeSingle();
      requirement = data;
    }

    const { data: wRow } = await sb.from("system_settings").select("value_json").eq("key", "matching_weights").maybeSingle();
    const weights: MatchingWeights = (wRow?.value_json as MatchingWeights) || DEFAULT_MATCHING_WEIGHTS;

    let results = (rawProfiles || [])
      .map((p: Record<string, unknown>) => {
        const u = p.users as { full_name?: string; avatar_url?: string | null } | null;
        const ratings = (p.professional_aircraft_ratings as Array<{ manufacturer: string; model: string; type_rating_code?: string; is_current: boolean }>) || [];
        return {
          id: String(p.id),
          fullName: u?.full_name || "Aviation Professional",
          avatarUrl: u?.avatar_url || null,
          category: String(p.category),
          headline: p.headline ? String(p.headline) : null,
          bio: p.bio ? String(p.bio) : null,
          currentLocation: p.current_location ? String(p.current_location) : null,
          countryOfResidence: p.country_of_residence ? String(p.country_of_residence) : null,
          availabilityStatus: String(p.availability_status),
          availableFromDate: p.available_from_date ? String(p.available_from_date) : null,
          preferredCountries: (p.preferred_countries as string[]) || [],
          preferredRegions: (p.preferred_regions as string[]) || [],
          totalFlightHours: Number(p.total_flight_hours || 0),
          picHours: Number(p.pic_hours || 0),
          totalExperienceYears: Number(p.total_experience_years || 0),
          verificationStatus: String(p.verification_status),
          ratingAvg: Number(p.rating_avg || 0),
          ratingCount: Number(p.rating_count || 0),
          expectedDailyRate: operatorVerified && p.expected_daily_rate ? Number(p.expected_daily_rate) : null,
          expectedCurrency: String(p.expected_currency || "USD"),
          restricted: !operatorVerified,
          aircraftRatings: ratings.map((r) => ({
            manufacturer: r.manufacturer,
            model: r.model,
            typeRatingCode: r.type_rating_code || null,
            isCurrent: Boolean(r.is_current),
          })),
        };
      })
      .filter((p) => {
        if (category && p.category !== category) return false;
        if (availability && p.availabilityStatus !== availability) return false;
        if (minTotalHours > 0 && p.totalFlightHours < minTotalHours) return false;
        if (minPicHours > 0 && p.picHours < minPicHours) return false;
        if (location) {
          const hit = (p.currentLocation || "").toLowerCase().includes(location) ||
            (p.countryOfResidence || "").toLowerCase().includes(location) ||
            p.preferredRegions.some((r) => r.toLowerCase().includes(location));
          if (!hit) return false;
        }
        if (aircraft) {
          const hit = p.aircraftRatings.some((r) =>
            r.manufacturer.toLowerCase().includes(aircraft) || r.model.toLowerCase().includes(aircraft)
          );
          if (!hit) return false;
        }
        if (query) {
          const blob = [p.fullName, p.headline || "", p.currentLocation || "", ...p.aircraftRatings.map((a) => `${a.manufacturer} ${a.model}`)].join(" ").toLowerCase();
          if (!blob.includes(query)) return false;
        }
        return true;
      })
      .map((p) => {
        const match = requirement
          ? evaluateMatch(
              {
                id: p.id,
                category: p.category,
                verificationStatus: p.verificationStatus,
                availabilityStatus: p.availabilityStatus,
                availableFromDate: p.availableFromDate,
                currentLocation: p.currentLocation,
                preferredRegions: p.preferredRegions,
                preferredCountries: p.preferredCountries,
                totalFlightHours: p.totalFlightHours,
                picHours: p.picHours,
                totalExperienceYears: p.totalExperienceYears,
                aircraftRatings: p.aircraftRatings,
              },
              {
                professionalCategory: String(requirement.professional_category),
                aircraftManufacturer: requirement.aircraft_manufacturer as string | null,
                aircraftModel: requirement.aircraft_model as string | null,
                requiredTypeRating: requirement.required_type_rating as string | null,
                assignmentLocation: requirement.assignment_location as string | null,
                country: requirement.country as string | null,
                region: requirement.region as string | null,
                startDate: String(requirement.start_date),
                endDate: String(requirement.end_date),
                minTotalHours: Number(requirement.min_total_hours || 0),
                minPicHours: Number(requirement.min_pic_hours || 0),
                jurisdiction: requirement.jurisdiction as string | null,
              },
              weights
            )
          : null;
        return { ...p, match };
      });

    if (requirement) {
      results = results.sort((a, b) => (b.match?.score ?? 0) - (a.match?.score ?? 0));
    }

    return NextResponse.json({
      professionals: results,
      operatorVerified,
      matchingWeights: weights,
      total: results.length,
    });
  } catch (err) {
    return handleApiError(err);
  }
}
