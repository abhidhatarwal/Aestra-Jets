import { getDb, nowIso } from "@/lib/db/sqlite";
import { DEFAULT_MATCHING_WEIGHTS, type MatchingWeights } from "@/lib/matching/engine";
import { safeJsonParse, daysUntil } from "@/lib/utils";
import type { SessionUser } from "@/types";

export function getSystemSetting<T>(key: string, fallback: T): T {
  const db = getDb();
  const row = db
    .prepare("SELECT value_json FROM system_settings WHERE key = ? LIMIT 1")
    .get(key) as { value_json: string } | undefined;
  if (!row) return fallback;
  return safeJsonParse<T>(row.value_json, fallback);
}

export function getMatchingWeights(): MatchingWeights {
  return getSystemSetting<MatchingWeights>("matching_weights", DEFAULT_MATCHING_WEIGHTS);
}

export function calculateProfessionalCompletion(professionalId: string): number {
  const db = getDb();
  const prof = db
    .prepare("SELECT * FROM professional_profiles WHERE id = ? LIMIT 1")
    .get(professionalId) as Record<string, unknown> | undefined;
  if (!prof) return 0;

  let score = 0;
  // Personal info (20)
  if (prof.headline) score += 5;
  if (prof.nationality && prof.country_of_residence) score += 5;
  if (prof.current_location) score += 5;
  if (prof.bio) score += 5;

  // Qualifications / hours (25)
  const isPilot = ["captain", "first_officer", "second_officer", "flight_instructor"].includes(
    String(prof.category)
  );
  if (isPilot) {
    if (Number(prof.total_flight_hours) > 0) score += 10;
  } else {
    if (Number(prof.total_experience_years) > 0) score += 10;
  }

  const qualCnt = (
    db
      .prepare("SELECT COUNT(*) as c FROM professional_qualifications WHERE professional_id = ?")
      .get(professionalId) as { c: number }
  ).c;
  if (qualCnt > 0) score += 15;

  // Aircraft ratings (15)
  const ratingCnt = (
    db
      .prepare("SELECT COUNT(*) as c FROM professional_aircraft_ratings WHERE professional_id = ?")
      .get(professionalId) as { c: number }
  ).c;
  if (ratingCnt > 0) score += 15;

  // Experience (15)
  const expCnt = (
    db
      .prepare("SELECT COUNT(*) as c FROM professional_experience WHERE professional_id = ?")
      .get(professionalId) as { c: number }
  ).c;
  if (expCnt > 0) score += 15;

  // Documents (15)
  const docCnt = (
    db
      .prepare(
        "SELECT COUNT(*) as c FROM professional_documents WHERE professional_id = ? AND deleted_at IS NULL"
      )
      .get(professionalId) as { c: number }
  ).c;
  if (docCnt >= 2) score += 15;
  else if (docCnt === 1) score += 8;

  // Availability & compensation (10)
  if (prof.availability_status) score += 5;
  if (prof.expected_daily_rate && Number(prof.expected_daily_rate) > 0) score += 5;

  const pct = Math.min(100, Math.round(score));
  db.prepare("UPDATE professional_profiles SET profile_completion_pct = ?, updated_at = ? WHERE id = ?").run(
    pct,
    nowIso(),
    professionalId
  );
  return pct;
}

export function checkConfirmedBookingOverlap(
  professionalId: string,
  startDate: string,
  endDate: string,
  excludeBookingId?: string
): { hasOverlap: boolean; conflictingBooking?: Record<string, unknown> } {
  const db = getDb();
  const query = excludeBookingId
    ? `SELECT id, booking_reference, start_date, end_date, status FROM bookings
       WHERE professional_id = ?
         AND id <> ?
         AND status IN ('confirmed', 'in_progress')
         AND NOT (end_date < ? OR start_date > ?)
       LIMIT 1`
    : `SELECT id, booking_reference, start_date, end_date, status FROM bookings
       WHERE professional_id = ?
         AND status IN ('confirmed', 'in_progress')
         AND NOT (end_date < ? OR start_date > ?)
       LIMIT 1`;

  const row = excludeBookingId
    ? db.prepare(query).get(professionalId, excludeBookingId, startDate, endDate)
    : db.prepare(query).get(professionalId, startDate, endDate);

  return {
    hasOverlap: Boolean(row),
    conflictingBooking: row,
  };
}

export function hasExpiredMandatoryDocs(professionalId: string): boolean {
  const db = getDb();
  const docs = db
    .prepare(
      `SELECT category, status, expiry_date FROM professional_documents
       WHERE professional_id = ? AND deleted_at IS NULL
         AND category IN ('identity', 'licence', 'medical_certificate', 'cabin_safety_training', 'recurrent_check')`
    )
    .all(professionalId) as Array<{ category: string; status: string; expiry_date: string | null }>;

  for (const doc of docs) {
    if (doc.status === "expired") return true;
    if (doc.expiry_date) {
      const days = daysUntil(doc.expiry_date);
      if (days !== null && days < 0) return true;
    }
  }
  return false;
}

export function getPublicMarketplaceProjection(professionalId: string) {
  const db = getDb();
  const prof = db
    .prepare(
      `SELECT pp.id, pp.category, pp.headline, pp.bio, pp.current_location,
              pp.country_of_residence, pp.availability_status, pp.available_from_date,
              pp.short_term_available, pp.long_term_available,
              pp.preferred_countries_json, pp.preferred_regions_json,
              pp.preferred_aircraft_categories_json,
              pp.total_flight_hours, pp.pic_hours, pp.sic_hours, pp.multi_engine_hours,
              pp.instrument_hours, pp.total_experience_years, pp.last_flight_date,
              pp.verification_status, pp.profile_visibility, pp.rating_avg, pp.rating_count,
              pp.expected_daily_rate, pp.expected_currency,
              u.full_name, u.avatar_url
       FROM professional_profiles pp
       JOIN users u ON u.id = pp.user_id
       WHERE pp.id = ? AND pp.deleted_at IS NULL AND u.deleted_at IS NULL
       LIMIT 1`
    )
    .get(professionalId) as Record<string, unknown> | undefined;

  if (!prof) return null;

  const ratings = db
    .prepare(
      `SELECT id, manufacturer, model, aircraft_category, type_rating_code,
              pic_on_type_hours, sic_on_type_hours, total_on_type_hours,
              is_current, endorsement_expiry
       FROM professional_aircraft_ratings WHERE professional_id = ?`
    )
    .all(professionalId);

  // NOTE: Intentionally omits licence_number and raw identity/medical documents from marketplace projections!
  const qualificationsSummary = db
    .prepare(
      `SELECT id, qualification_type, licence_type, issuing_authority, licence_country,
              expiry_date, medical_class, medical_valid_until, recurrent_training_valid_until,
              sim_check_valid_until, verification_status
       FROM professional_qualifications WHERE professional_id = ?`
    )
    .all(professionalId);

  const experience = db
    .prepare(
      `SELECT id, employer_name, position_title, aircraft_types_json, start_date, end_date, is_current, location, summary
       FROM professional_experience WHERE professional_id = ? ORDER BY start_date DESC`
    )
    .all(professionalId);

  const verifiedDocSummary = db
    .prepare(
      `SELECT category, status, expiry_date
       FROM professional_documents
       WHERE professional_id = ? AND deleted_at IS NULL AND is_sensitive = 1`
    )
    .all(professionalId);

  return {
    id: String(prof.id),
    fullName: String(prof.full_name),
    avatarUrl: prof.avatar_url ? String(prof.avatar_url) : null,
    category: String(prof.category),
    headline: prof.headline ? String(prof.headline) : null,
    bio: prof.bio ? String(prof.bio) : null,
    currentLocation: prof.current_location ? String(prof.current_location) : null,
    countryOfResidence: prof.country_of_residence ? String(prof.country_of_residence) : null,
    availabilityStatus: String(prof.availability_status),
    availableFromDate: prof.available_from_date ? String(prof.available_from_date) : null,
    shortTermAvailable: Boolean(prof.short_term_available),
    longTermAvailable: Boolean(prof.long_term_available),
    preferredCountries: safeJsonParse<string[]>(prof.preferred_countries_json, []),
    preferredRegions: safeJsonParse<string[]>(prof.preferred_regions_json, []),
    totalFlightHours: Number(prof.total_flight_hours || 0),
    picHours: Number(prof.pic_hours || 0),
    sicHours: Number(prof.sic_hours || 0),
    multiEngineHours: Number(prof.multi_engine_hours || 0),
    instrumentHours: Number(prof.instrument_hours || 0),
    totalExperienceYears: Number(prof.total_experience_years || 0),
    lastFlightDate: prof.last_flight_date ? String(prof.last_flight_date) : null,
    verificationStatus: String(prof.verification_status),
    ratingAvg: Number(prof.rating_avg || 0),
    ratingCount: Number(prof.rating_count || 0),
    expectedDailyRate: prof.expected_daily_rate ? Number(prof.expected_daily_rate) : null,
    expectedCurrency: String(prof.expected_currency || "USD"),
    aircraftRatings: ratings.map((r) => ({
      id: String(r.id),
      manufacturer: String(r.manufacturer),
      model: String(r.model),
      aircraftCategory: r.aircraft_category ? String(r.aircraft_category) : null,
      typeRatingCode: r.type_rating_code ? String(r.type_rating_code) : null,
      picOnTypeHours: Number(r.pic_on_type_hours || 0),
      totalOnTypeHours: Number(r.total_on_type_hours || 0),
      isCurrent: Boolean(r.is_current),
      endorsementExpiry: r.endorsement_expiry ? String(r.endorsement_expiry) : null,
    })),
    qualificationsSummary,
    experience: experience.map((e) => ({
      id: String(e.id),
      employerName: String(e.employer_name),
      positionTitle: String(e.position_title),
      aircraftTypes: safeJsonParse<string[]>(e.aircraft_types_json, []),
      startDate: String(e.start_date),
      endDate: e.end_date ? String(e.end_date) : null,
      isCurrent: Boolean(e.is_current),
      location: e.location ? String(e.location) : null,
      summary: e.summary ? String(e.summary) : null,
    })),
    documentBadges: verifiedDocSummary,
  };
}

export function isOperatorVerified(user: SessionUser): boolean {
  if (user.roles.includes("super_admin") || user.roles.includes("admin_staff")) return true;
  if (!user.organisationId) return false;
  const db = getDb();
  const org = db
    .prepare("SELECT verification_status FROM operator_organisations WHERE id = ? LIMIT 1")
    .get(user.organisationId) as { verification_status: string } | undefined;
  return org?.verification_status === "approved";
}

export function ensureDefaultCmsSeeded(): void {
  // Handled cleanly in scripts/seed.ts or first read of public CMS
}
