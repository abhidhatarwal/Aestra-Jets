// =============================================================================
// AESTRA JETS — Core Domain Types & Enumerations
// =============================================================================

export type RoleSlug =
  | "super_admin"
  | "admin_staff"
  | "operator"
  | "professional";

export type AccountStatus =
  | "active"
  | "pending_verification"
  | "suspended"
  | "deactivated";

export type ProfessionalCategory =
  | "captain"
  | "first_officer"
  | "second_officer"
  | "cabin_crew"
  | "senior_cabin_crew"
  | "flight_instructor"
  | "other";

export type VerificationStatus =
  | "draft"
  | "submitted"
  | "under_review"
  | "additional_info_required"
  | "approved"
  | "rejected"
  | "suspended";

export type DocumentStatus =
  | "not_submitted"
  | "submitted"
  | "under_review"
  | "verified"
  | "rejected"
  | "expired"
  | "reverification_required";

export type DocumentCategory =
  | "identity"
  | "licence"
  | "medical_certificate"
  | "type_rating"
  | "training_record"
  | "recurrent_check"
  | "cabin_safety_training"
  | "first_aid"
  | "cv"
  | "operator_aoc"
  | "company_registration"
  | "insurance"
  | "other";

export type OrganisationType =
  | "private_aircraft_owner"
  | "charter_operator"
  | "aircraft_management"
  | "corporate_flight_dept"
  | "fractional_ownership"
  | "air_ambulance"
  | "government_vip"
  | "other";

export type RequirementStatus =
  | "draft"
  | "published"
  | "receiving_applications"
  | "under_review"
  | "shortlisted"
  | "crew_selected"
  | "confirmed"
  | "completed"
  | "cancelled";

export type ApplicationStatus =
  | "applied"
  | "under_review"
  | "shortlisted"
  | "selected"
  | "rejected"
  | "withdrawn";

export type InvitationStatus =
  | "pending"
  | "accepted"
  | "declined"
  | "expired"
  | "cancelled";

export type BookingStatus =
  | "pending_confirmation"
  | "terms_review"
  | "checks_pending"
  | "confirmed"
  | "in_progress"
  | "completed"
  | "cancelled"
  | "disputed";

export type PaymentStatus =
  | "pending"
  | "awaiting_gateway"
  | "test_authorized"
  | "processing"
  | "succeeded"
  | "failed"
  | "refunded"
  | "partially_refunded"
  | "disputed";

export type PaymentProvider = "stripe" | "razorpay" | "development_sandbox";

export type CurrencyCode = "USD" | "EUR" | "INR" | "AED" | "GBP";

export interface SessionUser {
  id: string;
  email: string;
  fullName: string;
  primaryRole: RoleSlug;
  roles: RoleSlug[];
  permissions: string[];
  status: AccountStatus;
  emailVerified: boolean;
  organisationId?: string | null;
  professionalProfileId?: string | null;
  hierarchyLevel?: number;
  executiveTitle?: string | null;
  department?: string | null;
  reportsTo?: string | null;
  mustChangePassword?: boolean;
  onboardingCompleted?: boolean;
  isAdvisor?: boolean;
  isEphemeral?: boolean;
  ephemeralExpiresAt?: string | null;
}

export interface AdvisorMember {
  userId: string;
  email: string;
  fullName: string;
  title: string;
  specialty: string;
  termEndDate: string | null;
  notes: string | null;
  status: "active" | "suspended";
  permissions: string[];
  createdAt: string;
  updatedAt: string;
}

export interface OrgHierarchyMember {
  email: string | null;
  fullName: string;
  userId: string | null;
  roleKey: string;
  title: string;
  level: 1 | 2 | 3 | 4;
  department: string;
  reportsTo: string | null;
  permissions: string[];
}

export interface MatchBreakdown {
  aircraftQualification: number;
  availability: number;
  experience: number;
  location: number;
  otherRequirements: number;
}

export interface MatchResult {
  score: number;
  tier: "potential_match" | "qualification_match" | "verified_match" | "selected";
  mandatoryMet: boolean;
  missingMandatory: string[];
  breakdown: MatchBreakdown;
  explanation: string[];
}

export const PROFESSIONAL_CATEGORY_LABELS: Record<ProfessionalCategory, string> = {
  captain: "Captain",
  first_officer: "First Officer",
  second_officer: "Second Officer",
  cabin_crew: "Cabin Crew",
  senior_cabin_crew: "Senior Cabin Crew",
  flight_instructor: "Flight Instructor",
  other: "Aviation Specialist",
};

export const ORGANISATION_TYPE_LABELS: Record<OrganisationType, string> = {
  private_aircraft_owner: "Private Aircraft Owner",
  charter_operator: "Charter Operator",
  aircraft_management: "Aircraft Management Company",
  corporate_flight_dept: "Corporate Flight Department",
  fractional_ownership: "Fractional Ownership Company",
  air_ambulance: "Air Ambulance Operator",
  government_vip: "Government & VIP Aviation",
  other: "Other Aviation Organisation",
};

export const DOCUMENT_CATEGORY_LABELS: Record<DocumentCategory, string> = {
  identity: "Government Identity / Passport",
  licence: "Pilot / Aviation Licence",
  medical_certificate: "Medical Certificate",
  type_rating: "Aircraft Type Rating Endorsement",
  training_record: "Training Record",
  recurrent_check: "Recurrent / Simulator Check",
  cabin_safety_training: "Cabin Crew Safety Training",
  first_aid: "First Aid & Emergency Certification",
  cv: "Curriculum Vitae (CV)",
  operator_aoc: "Air Operator Certificate (AOC)",
  company_registration: "Company Registration Certificate",
  insurance: "Aviation Insurance Certificate",
  other: "Supporting Document",
};
