import { NextResponse } from "next/server";
import { requireRoles } from "@/lib/auth/session";
import { getSupabaseAdmin, isSupabaseMode, formatSupabaseError } from "@/lib/supabase/admin";
import { professionalProfileSchema } from "@/lib/validation/schemas";
import { logAudit, notifyAdmins } from "@/lib/audit";
import { handleApiError } from "@/lib/api/errors";

async function recalcCompletionSupabase(profileId: string): Promise<number> {
  const sb = getSupabaseAdmin();
  const { data: prof } = await sb.from("professional_profiles").select("*").eq("id", profileId).maybeSingle();
  if (!prof) return 0;
  let score = 0;
  if (prof.headline) score += 5;
  if (prof.nationality && prof.country_of_residence) score += 5;
  if (prof.current_location) score += 5;
  if (prof.bio) score += 5;
  const isPilot = ["captain", "first_officer", "second_officer", "flight_instructor"].includes(String(prof.category));
  if (isPilot ? Number(prof.total_flight_hours) > 0 : Number(prof.total_experience_years) > 0) score += 10;
  const [{ count: qCnt }, { count: rCnt }, { count: eCnt }, { count: dCnt }] = await Promise.all([
    sb.from("professional_qualifications").select("id", { count: "exact", head: true }).eq("professional_id", profileId),
    sb.from("professional_aircraft_ratings").select("id", { count: "exact", head: true }).eq("professional_id", profileId),
    sb.from("professional_experience").select("id", { count: "exact", head: true }).eq("professional_id", profileId),
    sb.from("professional_documents").select("id", { count: "exact", head: true }).eq("professional_id", profileId).is("deleted_at", null),
  ]);
  if ((qCnt ?? 0) > 0) score += 15;
  if ((rCnt ?? 0) > 0) score += 15;
  if ((eCnt ?? 0) > 0) score += 15;
  if ((dCnt ?? 0) >= 2) score += 15;
  else if ((dCnt ?? 0) === 1) score += 8;
  if (prof.availability_status) score += 5;
  if (prof.expected_daily_rate && Number(prof.expected_daily_rate) > 0) score += 5;
  const pct = Math.min(100, score);
  await sb.from("professional_profiles").update({ profile_completion_pct: pct }).eq("id", profileId);
  return pct;
}

export async function GET() {
  try {
    const user = await requireRoles(["professional", "super_admin", "admin_staff"]);
    if (!isSupabaseMode()) {
      return NextResponse.json({ profile: null, error: "Supabase mode required on serverless deployment." }, { status: 400 });
    }
    const sb = getSupabaseAdmin();
    const { data: profile } = await sb
      .from("professional_profiles")
      .select("*")
      .eq("user_id", user.id)
      .is("deleted_at", null)
      .maybeSingle();

    if (!profile) return NextResponse.json({ profile: null });

    const [quals, ratings, experience, documents, availability] = await Promise.all([
      sb.from("professional_qualifications").select("*").eq("professional_id", profile.id).order("created_at", { ascending: false }),
      sb.from("professional_aircraft_ratings").select("*").eq("professional_id", profile.id).order("created_at", { ascending: false }),
      sb.from("professional_experience").select("*").eq("professional_id", profile.id).order("start_date", { ascending: false }),
      sb.from("professional_documents").select("*").eq("professional_id", profile.id).is("deleted_at", null).order("created_at", { ascending: false }),
      sb.from("professional_availability").select("*").eq("professional_id", profile.id).order("start_date", { ascending: true }),
    ]);

    return NextResponse.json({
      profile: {
        ...profile,
        preferredCountries: profile.preferred_countries || [],
        preferredRegions: profile.preferred_regions || [],
        preferredAircraftCategories: profile.preferred_aircraft_categories || [],
        shortTermAvailable: Boolean(profile.short_term_available),
        longTermAvailable: Boolean(profile.long_term_available),
      },
      qualifications: quals.data || [],
      aircraftRatings: ratings.data || [],
      experience: experience.data || [],
      documents: documents.data || [],
      availability: availability.data || [],
    });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function PATCH(req: Request) {
  try {
    const user = await requireRoles(["professional"]);
    const body = await req.json();
    const sb = getSupabaseAdmin();

    const { data: prof } = await sb
      .from("professional_profiles")
      .select("id, verification_status")
      .eq("user_id", user.id)
      .maybeSingle();
    if (!prof) return NextResponse.json({ error: "Professional profile not found." }, { status: 404 });

    const action = body.action as string | undefined;

    if (action === "add_qualification") {
      const { data, error } = await sb.from("professional_qualifications").insert({
        professional_id: prof.id,
        qualification_type: String(body.qualificationType || "pilot_licence"),
        licence_type: body.licenceType || null,
        licence_number_encrypted: body.licenceNumber || null,
        issuing_authority: body.issuingAuthority || null,
        licence_country: body.licenceCountry || null,
        issue_date: body.issueDate || null,
        expiry_date: body.expiryDate || null,
        medical_class: body.medicalClass || null,
        medical_valid_until: body.medicalValidUntil || null,
        recurrent_training_valid_until: body.recurrentTrainingValidUntil || null,
        sim_check_valid_until: body.simCheckValidUntil || null,
        verification_status: "submitted",
      }).select("id").single();
      if (error) return NextResponse.json({ error: formatSupabaseError(error) }, { status: 500 });
      const pct = await recalcCompletionSupabase(prof.id);
      await logAudit({ actorUserId: user.id, action: "professional.qualification_added", entityType: "professional_qualification", entityId: data?.id });
      return NextResponse.json({ ok: true, id: data?.id, profileCompletionPct: pct });
    }

    if (action === "delete_qualification" && body.id) {
      await sb.from("professional_qualifications").delete().eq("id", String(body.id)).eq("professional_id", prof.id);
      const pct = await recalcCompletionSupabase(prof.id);
      return NextResponse.json({ ok: true, profileCompletionPct: pct });
    }

    if (action === "add_rating") {
      const { data, error } = await sb.from("professional_aircraft_ratings").insert({
        professional_id: prof.id,
        manufacturer: String(body.manufacturer || "").trim(),
        model: String(body.model || "").trim(),
        aircraft_category: body.aircraftCategory || null,
        type_rating_code: body.typeRatingCode || null,
        pic_on_type_hours: Number(body.picOnTypeHours || 0),
        sic_on_type_hours: Number(body.sicOnTypeHours || 0),
        total_on_type_hours: Number(body.totalOnTypeHours || 0),
        is_current: body.isCurrent !== false,
        last_flown_date: body.lastFlownDate || null,
        endorsement_expiry: body.endorsementExpiry || null,
      }).select("id").single();
      if (error) return NextResponse.json({ error: formatSupabaseError(error) }, { status: 500 });
      const pct = await recalcCompletionSupabase(prof.id);
      return NextResponse.json({ ok: true, id: data?.id, profileCompletionPct: pct });
    }

    if (action === "delete_rating" && body.id) {
      await sb.from("professional_aircraft_ratings").delete().eq("id", String(body.id)).eq("professional_id", prof.id);
      const pct = await recalcCompletionSupabase(prof.id);
      return NextResponse.json({ ok: true, profileCompletionPct: pct });
    }

    if (action === "submit_for_review") {
      const pct = await recalcCompletionSupabase(prof.id);
      if (pct < 40) {
        return NextResponse.json({ error: "Please complete at least 40% of your profile before submitting for verification." }, { status: 400 });
      }
      await sb.from("professional_profiles").update({ verification_status: "submitted" }).eq("id", prof.id);
      await notifyAdmins("verification", "Professional Profile Submitted", `${user.fullName} submitted their profile for review.`, "/admin/verifications");
      await logAudit({ actorUserId: user.id, action: "professional.submitted_for_verification", entityType: "professional_profile", entityId: prof.id });
      return NextResponse.json({ ok: true, verificationStatus: "submitted", profileCompletionPct: pct });
    }

    const parsed = professionalProfileSchema.parse(body);
    const { error } = await sb.from("professional_profiles").update({
      category: parsed.category,
      headline: parsed.headline ?? null,
      bio: parsed.bio ?? null,
      date_of_birth: parsed.dateOfBirth || null,
      nationality: parsed.nationality ?? null,
      country_of_residence: parsed.countryOfResidence ?? null,
      current_location: parsed.currentLocation ?? null,
      preferred_contact_method: parsed.preferredContactMethod ?? "email",
      availability_status: parsed.availabilityStatus ?? "available",
      available_from_date: parsed.availableFromDate || null,
      short_term_available: parsed.shortTermAvailable !== false,
      long_term_available: Boolean(parsed.longTermAvailable),
      preferred_countries: parsed.preferredCountries ?? [],
      preferred_regions: parsed.preferredRegions ?? [],
      preferred_aircraft_categories: parsed.preferredAircraftCategories ?? [],
      expected_daily_rate: parsed.expectedDailyRate ?? null,
      expected_currency: parsed.expectedCurrency ?? "USD",
      total_flight_hours: parsed.totalFlightHours ?? 0,
      pic_hours: parsed.picHours ?? 0,
      sic_hours: parsed.sicHours ?? 0,
      multi_engine_hours: parsed.multiEngineHours ?? 0,
      instrument_hours: parsed.instrumentHours ?? 0,
      total_experience_years: parsed.totalExperienceYears ?? 0,
      last_flight_date: parsed.lastFlightDate || null,
      profile_visibility: parsed.profileVisibility ?? "verified_operators",
    }).eq("id", prof.id);
    if (error) return NextResponse.json({ error: formatSupabaseError(error) }, { status: 500 });

    const pct = await recalcCompletionSupabase(prof.id);
    await logAudit({ actorUserId: user.id, action: "professional.profile_updated", entityType: "professional_profile", entityId: prof.id });
    return NextResponse.json({ ok: true, profileCompletionPct: pct });
  } catch (err) {
    return handleApiError(err);
  }
}
