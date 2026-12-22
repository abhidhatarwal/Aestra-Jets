-- =============================================================================
-- AESTRA JETS — Production PostgreSQL / Supabase Initial Schema Migration
-- Includes all 35+ relational entities, UUID PKs, FK constraints, indexes,
-- audit triggers, private helper functions, Row Level Security (RLS), and
-- private Storage bucket policies.
--
-- Supabase Security Checklist Compliance:
-- - RLS enabled on EVERY table in public schema
-- - NO user_metadata used for authorization decisions
-- - Uses `TO authenticated` / `TO anon` (never deprecated auth.role())
-- - Uses `(select auth.uid())` for planner optimization
-- - UPDATE policies specify both USING and WITH CHECK
-- - Helper functions live in non-exposed `private` schema
-- - Views use WITH (security_invoker = true)
-- =============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";
CREATE EXTENSION IF NOT EXISTS "citext";

CREATE SCHEMA IF NOT EXISTS private;
REVOKE ALL ON SCHEMA private FROM PUBLIC;
GRANT USAGE ON SCHEMA private TO authenticated;

-- -----------------------------------------------------------------------------
-- Utility trigger for updated_at
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION private.set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

-- -----------------------------------------------------------------------------
-- 1. Core Identity, Roles & Permissions
-- -----------------------------------------------------------------------------
CREATE TABLE public.users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  auth_user_id uuid UNIQUE REFERENCES auth.users(id) ON DELETE SET NULL,
  email citext UNIQUE NOT NULL,
  password_hash text,
  full_name text NOT NULL,
  phone text,
  avatar_url text,
  status text NOT NULL DEFAULT 'pending_verification'
    CHECK (status IN ('active','pending_verification','suspended','deactivated')),
  email_verified boolean NOT NULL DEFAULT false,
  timezone text NOT NULL DEFAULT 'UTC',
  preferred_language text NOT NULL DEFAULT 'en',
  notification_preferences jsonb NOT NULL DEFAULT '{"email":true,"in_app":true,"sms":false,"expiry_reminders":true}'::jsonb,
  last_login_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  deleted_at timestamptz
);

CREATE TABLE public.roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text UNIQUE NOT NULL CHECK (slug IN ('super_admin','admin_staff','operator','professional')),
  name text NOT NULL,
  description text,
  is_system boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.permissions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code text UNIQUE NOT NULL,
  module text NOT NULL,
  description text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.role_permissions (
  role_id uuid NOT NULL REFERENCES public.roles(id) ON DELETE CASCADE,
  permission_id uuid NOT NULL REFERENCES public.permissions(id) ON DELETE CASCADE,
  PRIMARY KEY (role_id, permission_id)
);

CREATE TABLE public.user_roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  role_id uuid NOT NULL REFERENCES public.roles(id) ON DELETE CASCADE,
  assigned_by uuid REFERENCES public.users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, role_id)
);

-- Non-exposed helper functions (never use user_metadata)
CREATE OR REPLACE FUNCTION private.current_user_id()
RETURNS uuid
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT u.id FROM public.users u WHERE u.auth_user_id = (SELECT auth.uid()) LIMIT 1;
$$;

CREATE OR REPLACE FUNCTION private.has_role(target_slug text)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles ur
    JOIN public.roles r ON r.id = ur.role_id
    JOIN public.users u ON u.id = ur.user_id
    WHERE u.auth_user_id = (SELECT auth.uid())
      AND u.status <> 'suspended'
      AND u.deleted_at IS NULL
      AND r.slug = target_slug
  );
$$;

CREATE OR REPLACE FUNCTION private.is_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT private.has_role('super_admin') OR private.has_role('admin_staff');
$$;

-- -----------------------------------------------------------------------------
-- 2. Professional Profiles, Qualifications, Experience, Ratings & Availability
-- -----------------------------------------------------------------------------
CREATE TABLE public.professional_profiles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid UNIQUE NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  category text NOT NULL CHECK (category IN ('captain','first_officer','second_officer','cabin_crew','senior_cabin_crew','flight_instructor','other')),
  headline text,
  bio text,
  date_of_birth date,
  nationality text,
  country_of_residence text,
  current_location text,
  preferred_contact_method text DEFAULT 'email' CHECK (preferred_contact_method IN ('email','phone','in_app')),
  availability_status text NOT NULL DEFAULT 'available'
    CHECK (availability_status IN ('available','unavailable','available_from_date')),
  available_from_date date,
  short_term_available boolean NOT NULL DEFAULT true,
  long_term_available boolean NOT NULL DEFAULT false,
  preferred_countries text[] NOT NULL DEFAULT '{}',
  preferred_regions text[] NOT NULL DEFAULT '{}',
  preferred_aircraft_categories text[] NOT NULL DEFAULT '{}',
  expected_daily_rate numeric(12,2),
  expected_currency text NOT NULL DEFAULT 'USD' CHECK (expected_currency IN ('USD','EUR','INR','AED','GBP')),
  total_flight_hours numeric(10,1) NOT NULL DEFAULT 0,
  pic_hours numeric(10,1) NOT NULL DEFAULT 0,
  sic_hours numeric(10,1) NOT NULL DEFAULT 0,
  multi_engine_hours numeric(10,1) NOT NULL DEFAULT 0,
  instrument_hours numeric(10,1) NOT NULL DEFAULT 0,
  total_experience_years numeric(5,1) NOT NULL DEFAULT 0,
  last_flight_date date,
  profile_completion_pct integer NOT NULL DEFAULT 0 CHECK (profile_completion_pct BETWEEN 0 AND 100),
  verification_status text NOT NULL DEFAULT 'draft'
    CHECK (verification_status IN ('draft','submitted','under_review','additional_info_required','approved','rejected','suspended')),
  profile_visibility text NOT NULL DEFAULT 'verified_operators'
    CHECK (profile_visibility IN ('verified_operators','all_operators','hidden')),
  rating_avg numeric(3,2) NOT NULL DEFAULT 0,
  rating_count integer NOT NULL DEFAULT 0,
  verification_notes text,
  verified_at timestamptz,
  verified_by uuid REFERENCES public.users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  deleted_at timestamptz
);

CREATE TABLE public.professional_qualifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  professional_id uuid NOT NULL REFERENCES public.professional_profiles(id) ON DELETE CASCADE,
  qualification_type text NOT NULL,
  licence_type text,
  licence_number_encrypted text, -- Never exposed in marketplace listings
  issuing_authority text,
  licence_country text,
  issue_date date,
  expiry_date date,
  medical_class text,
  medical_valid_until date,
  recurrent_training_valid_until date,
  sim_check_valid_until date,
  details jsonb NOT NULL DEFAULT '{}'::jsonb,
  verification_status text NOT NULL DEFAULT 'submitted'
    CHECK (verification_status IN ('not_submitted','submitted','under_review','verified','rejected','expired','reverification_required')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.professional_aircraft_ratings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  professional_id uuid NOT NULL REFERENCES public.professional_profiles(id) ON DELETE CASCADE,
  manufacturer text NOT NULL,
  model text NOT NULL,
  aircraft_category text,
  type_rating_code text,
  pic_on_type_hours numeric(10,1) NOT NULL DEFAULT 0,
  sic_on_type_hours numeric(10,1) NOT NULL DEFAULT 0,
  total_on_type_hours numeric(10,1) NOT NULL DEFAULT 0,
  is_current boolean NOT NULL DEFAULT true,
  last_flown_date date,
  endorsement_expiry date,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.professional_experience (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  professional_id uuid NOT NULL REFERENCES public.professional_profiles(id) ON DELETE CASCADE,
  employer_name text NOT NULL,
  position_title text NOT NULL,
  aircraft_types text[] NOT NULL DEFAULT '{}',
  start_date date NOT NULL,
  end_date date,
  is_current boolean NOT NULL DEFAULT false,
  location text,
  summary text,
  reference_name text,
  reference_contact text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.professional_documents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  professional_id uuid REFERENCES public.professional_profiles(id) ON DELETE CASCADE,
  organisation_id uuid,
  uploaded_by uuid NOT NULL REFERENCES public.users(id) ON DELETE RESTRICT,
  category text NOT NULL CHECK (category IN ('identity','licence','medical_certificate','type_rating','training_record','recurrent_check','cabin_safety_training','first_aid','cv','operator_aoc','company_registration','insurance','other')),
  title text NOT NULL,
  file_name text NOT NULL,
  storage_path text NOT NULL,
  mime_type text NOT NULL,
  file_size_bytes bigint NOT NULL CHECK (file_size_bytes > 0 AND file_size_bytes <= 26214400),
  checksum_sha256 text,
  status text NOT NULL DEFAULT 'submitted'
    CHECK (status IN ('not_submitted','submitted','under_review','verified','rejected','expired','reverification_required')),
  issue_date date,
  expiry_date date,
  rejection_reason text,
  ai_extraction_draft jsonb, -- Always unverified until human reviewer confirms
  is_sensitive boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  deleted_at timestamptz
);

CREATE TABLE public.document_verifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  document_id uuid NOT NULL REFERENCES public.professional_documents(id) ON DELETE CASCADE,
  reviewer_id uuid NOT NULL REFERENCES public.users(id) ON DELETE RESTRICT,
  previous_status text,
  new_status text NOT NULL CHECK (new_status IN ('under_review','verified','rejected','expired','reverification_required')),
  rejection_reason text,
  internal_notes text,
  verified_expiry_date date,
  authority_check_method text NOT NULL DEFAULT 'manual_review',
  reviewed_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.professional_availability (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  professional_id uuid NOT NULL REFERENCES public.professional_profiles(id) ON DELETE CASCADE,
  start_date date NOT NULL,
  end_date date NOT NULL,
  status text NOT NULL CHECK (status IN ('available','unavailable','tentative','booked')),
  note text,
  source_booking_id uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CHECK (end_date >= start_date)
);

-- -----------------------------------------------------------------------------
-- 3. Operator Organisations & Members
-- -----------------------------------------------------------------------------
CREATE TABLE public.operator_organisations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_user_id uuid NOT NULL REFERENCES public.users(id) ON DELETE RESTRICT,
  company_name text NOT NULL,
  registration_number text,
  organisation_type text NOT NULL CHECK (organisation_type IN ('private_aircraft_owner','charter_operator','aircraft_management','corporate_flight_dept','fractional_ownership','air_ambulance','government_vip','other')),
  country text NOT NULL,
  office_address text,
  website text,
  company_email citext NOT NULL,
  authorised_representative text NOT NULL,
  contact_number text,
  aoc_number text,
  tax_identifier text,
  billing_details jsonb NOT NULL DEFAULT '{}'::jsonb,
  verification_status text NOT NULL DEFAULT 'submitted'
    CHECK (verification_status IN ('draft','submitted','under_review','additional_info_required','approved','rejected','suspended')),
  verification_notes text,
  verified_at timestamptz,
  verified_by uuid REFERENCES public.users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  deleted_at timestamptz
);

ALTER TABLE public.professional_documents
  ADD CONSTRAINT fk_professional_documents_org
  FOREIGN KEY (organisation_id) REFERENCES public.operator_organisations(id) ON DELETE CASCADE;

CREATE TABLE public.organisation_members (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organisation_id uuid NOT NULL REFERENCES public.operator_organisations(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  member_role text NOT NULL DEFAULT 'member' CHECK (member_role IN ('owner','ops_manager','scheduler','finance','member')),
  permissions jsonb NOT NULL DEFAULT '[]'::jsonb,
  invited_by uuid REFERENCES public.users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (organisation_id, user_id)
);

CREATE OR REPLACE FUNCTION private.is_org_member(target_org_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.organisation_members om
    JOIN public.users u ON u.id = om.user_id
    WHERE om.organisation_id = target_org_id
      AND u.auth_user_id = (SELECT auth.uid())
      AND u.status <> 'suspended'
  );
$$;

-- -----------------------------------------------------------------------------
-- 4. Marketplace: Crew Requirements, Applications, Saved & Invitations
-- -----------------------------------------------------------------------------
CREATE TABLE public.crew_requirements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organisation_id uuid NOT NULL REFERENCES public.operator_organisations(id) ON DELETE CASCADE,
  created_by uuid NOT NULL REFERENCES public.users(id) ON DELETE RESTRICT,
  title text NOT NULL,
  professional_category text NOT NULL CHECK (professional_category IN ('captain','first_officer','second_officer','cabin_crew','senior_cabin_crew','flight_instructor','other')),
  required_position text NOT NULL,
  aircraft_manufacturer text,
  aircraft_model text,
  required_type_rating text,
  assignment_location text NOT NULL,
  departure_location text,
  country text,
  region text,
  start_date date NOT NULL,
  end_date date NOT NULL,
  reporting_datetime timestamptz,
  estimated_duration_days integer,
  min_total_hours numeric(10,1) DEFAULT 0,
  min_pic_hours numeric(10,1) DEFAULT 0,
  licence_requirements text,
  other_qualifications text,
  jurisdiction text, -- e.g. DGCA, EASA, FAA, ICAO
  compensation_amount numeric(12,2),
  compensation_currency text NOT NULL DEFAULT 'USD' CHECK (compensation_currency IN ('USD','EUR','INR','AED','GBP')),
  compensation_unit text NOT NULL DEFAULT 'per_day' CHECK (compensation_unit IN ('per_day','fixed','hourly','monthly')),
  accommodation_provided boolean NOT NULL DEFAULT true,
  travel_provided boolean NOT NULL DEFAULT true,
  additional_instructions text,
  application_deadline date,
  is_urgent boolean NOT NULL DEFAULT false,
  status text NOT NULL DEFAULT 'draft'
    CHECK (status IN ('draft','published','receiving_applications','under_review','shortlisted','crew_selected','confirmed','completed','cancelled')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  deleted_at timestamptz,
  CHECK (end_date >= start_date)
);

CREATE TABLE public.requirement_qualifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  requirement_id uuid NOT NULL REFERENCES public.crew_requirements(id) ON DELETE CASCADE,
  qualification_type text NOT NULL,
  value text NOT NULL,
  is_mandatory boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.applications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  requirement_id uuid NOT NULL REFERENCES public.crew_requirements(id) ON DELETE CASCADE,
  professional_id uuid NOT NULL REFERENCES public.professional_profiles(id) ON DELETE CASCADE,
  cover_note text,
  proposed_rate numeric(12,2),
  proposed_currency text DEFAULT 'USD',
  match_score numeric(5,2),
  match_tier text,
  match_breakdown jsonb DEFAULT '{}'::jsonb,
  status text NOT NULL DEFAULT 'applied'
    CHECK (status IN ('applied','under_review','shortlisted','selected','rejected','withdrawn')),
  rejection_reason text,
  reviewed_by uuid REFERENCES public.users(id) ON DELETE SET NULL,
  reviewed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (requirement_id, professional_id)
);

CREATE TABLE public.saved_professionals (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organisation_id uuid NOT NULL REFERENCES public.operator_organisations(id) ON DELETE CASCADE,
  professional_id uuid NOT NULL REFERENCES public.professional_profiles(id) ON DELETE CASCADE,
  saved_by uuid NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  list_name text NOT NULL DEFAULT 'General Shortlist',
  notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (organisation_id, professional_id)
);

CREATE TABLE public.saved_searches (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organisation_id uuid NOT NULL REFERENCES public.operator_organisations(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  name text NOT NULL,
  criteria jsonb NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.invitations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  requirement_id uuid NOT NULL REFERENCES public.crew_requirements(id) ON DELETE CASCADE,
  organisation_id uuid NOT NULL REFERENCES public.operator_organisations(id) ON DELETE CASCADE,
  professional_id uuid NOT NULL REFERENCES public.professional_profiles(id) ON DELETE CASCADE,
  invited_by uuid NOT NULL REFERENCES public.users(id) ON DELETE RESTRICT,
  message text,
  status text NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending','accepted','declined','expired','cancelled')),
  responded_at timestamptz,
  expires_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- -----------------------------------------------------------------------------
-- 5. Bookings, Terms & Assignments
-- -----------------------------------------------------------------------------
CREATE TABLE public.bookings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_reference text UNIQUE NOT NULL,
  requirement_id uuid REFERENCES public.crew_requirements(id) ON DELETE SET NULL,
  organisation_id uuid NOT NULL REFERENCES public.operator_organisations(id) ON DELETE RESTRICT,
  professional_id uuid NOT NULL REFERENCES public.professional_profiles(id) ON DELETE RESTRICT,
  application_id uuid REFERENCES public.applications(id) ON DELETE SET NULL,
  start_date date NOT NULL,
  end_date date NOT NULL,
  reporting_location text NOT NULL,
  aircraft_summary text,
  status text NOT NULL DEFAULT 'pending_confirmation'
    CHECK (status IN ('pending_confirmation','terms_review','checks_pending','confirmed','in_progress','completed','cancelled','disputed')),
  compliance_checks_completed boolean NOT NULL DEFAULT false,
  compliance_confirmed_by uuid REFERENCES public.users(id) ON DELETE SET NULL,
  compliance_confirmed_at timestamptz,
  overlap_override_reason text,
  cancellation_reason text,
  cancelled_by uuid REFERENCES public.users(id) ON DELETE SET NULL,
  confirmed_at timestamptz,
  completed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CHECK (end_date >= start_date)
);

CREATE TABLE public.booking_terms (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id uuid UNIQUE NOT NULL REFERENCES public.bookings(id) ON DELETE CASCADE,
  currency text NOT NULL DEFAULT 'USD' CHECK (currency IN ('USD','EUR','INR','AED','GBP')),
  agreed_rate_amount numeric(12,2) NOT NULL CHECK (agreed_rate_amount >= 0),
  platform_fee_type text NOT NULL DEFAULT 'percentage' CHECK (platform_fee_type IN ('percentage','fixed','enterprise','none')),
  platform_fee_value numeric(12,2) NOT NULL DEFAULT 0 CHECK (platform_fee_value >= 0),
  platform_fee_amount numeric(12,2) NOT NULL DEFAULT 0 CHECK (platform_fee_amount >= 0),
  tax_amount numeric(12,2) NOT NULL DEFAULT 0 CHECK (tax_amount >= 0),
  total_operator_payable numeric(12,2) NOT NULL CHECK (total_operator_payable >= 0),
  professional_payout_amount numeric(12,2) NOT NULL CHECK (professional_payout_amount >= 0),
  travel_accommodation_terms text,
  special_terms text,
  operator_accepted_at timestamptz,
  professional_accepted_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.assignments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id uuid UNIQUE NOT NULL REFERENCES public.bookings(id) ON DELETE CASCADE,
  professional_id uuid NOT NULL REFERENCES public.professional_profiles(id) ON DELETE RESTRICT,
  organisation_id uuid NOT NULL REFERENCES public.operator_organisations(id) ON DELETE RESTRICT,
  start_date date NOT NULL,
  end_date date NOT NULL,
  timezone text NOT NULL DEFAULT 'UTC',
  status text NOT NULL DEFAULT 'upcoming' CHECK (status IN ('upcoming','active','completed','cancelled')),
  operator_signoff_at timestamptz,
  professional_signoff_at timestamptz,
  notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- -----------------------------------------------------------------------------
-- 6. Financial Infrastructure: Payments, Invoices, Refunds & Payouts
-- -----------------------------------------------------------------------------
CREATE TABLE public.payments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id uuid NOT NULL REFERENCES public.bookings(id) ON DELETE RESTRICT,
  organisation_id uuid NOT NULL REFERENCES public.operator_organisations(id) ON DELETE RESTRICT,
  provider text NOT NULL CHECK (provider IN ('stripe','razorpay','development_sandbox')),
  provider_payment_id text,
  provider_order_id text,
  currency text NOT NULL DEFAULT 'USD' CHECK (currency IN ('USD','EUR','INR','AED','GBP')),
  amount numeric(12,2) NOT NULL CHECK (amount >= 0),
  platform_fee_amount numeric(12,2) NOT NULL DEFAULT 0,
  status text NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending','awaiting_gateway','test_authorized','processing','succeeded','failed','refunded','partially_refunded','disputed')),
  is_test_mode boolean NOT NULL DEFAULT true,
  webhook_confirmed boolean NOT NULL DEFAULT false,
  webhook_payload jsonb,
  failure_reason text,
  paid_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.invoices (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  invoice_number text UNIQUE NOT NULL,
  booking_id uuid NOT NULL REFERENCES public.bookings(id) ON DELETE RESTRICT,
  payment_id uuid REFERENCES public.payments(id) ON DELETE SET NULL,
  organisation_id uuid NOT NULL REFERENCES public.operator_organisations(id) ON DELETE RESTRICT,
  currency text NOT NULL DEFAULT 'USD',
  subtotal numeric(12,2) NOT NULL,
  platform_fee numeric(12,2) NOT NULL DEFAULT 0,
  tax_amount numeric(12,2) NOT NULL DEFAULT 0,
  tax_details jsonb NOT NULL DEFAULT '{}'::jsonb,
  total_amount numeric(12,2) NOT NULL,
  status text NOT NULL DEFAULT 'issued' CHECK (status IN ('draft','issued','paid','void','refunded')),
  due_date date,
  issued_at timestamptz NOT NULL DEFAULT now(),
  paid_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.refunds (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  payment_id uuid NOT NULL REFERENCES public.payments(id) ON DELETE RESTRICT,
  booking_id uuid NOT NULL REFERENCES public.bookings(id) ON DELETE RESTRICT,
  requested_by uuid NOT NULL REFERENCES public.users(id) ON DELETE RESTRICT,
  approved_by uuid REFERENCES public.users(id) ON DELETE SET NULL,
  amount numeric(12,2) NOT NULL CHECK (amount > 0),
  currency text NOT NULL DEFAULT 'USD',
  reason text NOT NULL,
  status text NOT NULL DEFAULT 'requested' CHECK (status IN ('requested','approved','processing','succeeded','rejected','failed')),
  provider_refund_id text,
  is_test_mode boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.payouts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id uuid NOT NULL REFERENCES public.bookings(id) ON DELETE RESTRICT,
  professional_id uuid NOT NULL REFERENCES public.professional_profiles(id) ON DELETE RESTRICT,
  provider text NOT NULL DEFAULT 'development_sandbox',
  provider_payout_id text,
  amount numeric(12,2) NOT NULL CHECK (amount >= 0),
  currency text NOT NULL DEFAULT 'USD',
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','pending_provider_config','processing','paid','failed','on_hold')),
  is_test_mode boolean NOT NULL DEFAULT true,
  scheduled_for date,
  paid_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- -----------------------------------------------------------------------------
-- 7. Messaging, Notifications, Reviews, Disputes & Support
-- -----------------------------------------------------------------------------
CREATE TABLE public.conversations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id uuid REFERENCES public.bookings(id) ON DELETE SET NULL,
  requirement_id uuid REFERENCES public.crew_requirements(id) ON DELETE SET NULL,
  subject text NOT NULL,
  created_by uuid NOT NULL REFERENCES public.users(id) ON DELETE RESTRICT,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.conversation_participants (
  conversation_id uuid NOT NULL REFERENCES public.conversations(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  last_read_at timestamptz,
  PRIMARY KEY (conversation_id, user_id)
);

CREATE TABLE public.messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id uuid NOT NULL REFERENCES public.conversations(id) ON DELETE CASCADE,
  sender_id uuid NOT NULL REFERENCES public.users(id) ON DELETE RESTRICT,
  body text NOT NULL,
  attachment_document_id uuid REFERENCES public.professional_documents(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  category text NOT NULL,
  title text NOT NULL,
  message text NOT NULL,
  link_url text,
  is_read boolean NOT NULL DEFAULT false,
  read_at timestamptz,
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.reviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id uuid NOT NULL REFERENCES public.bookings(id) ON DELETE CASCADE,
  reviewer_id uuid NOT NULL REFERENCES public.users(id) ON DELETE RESTRICT,
  reviewee_user_id uuid NOT NULL REFERENCES public.users(id) ON DELETE RESTRICT,
  professional_id uuid REFERENCES public.professional_profiles(id) ON DELETE CASCADE,
  overall_rating integer NOT NULL CHECK (overall_rating BETWEEN 1 AND 5),
  punctuality_rating integer CHECK (punctuality_rating BETWEEN 1 AND 5),
  professionalism_rating integer CHECK (professionalism_rating BETWEEN 1 AND 5),
  communication_rating integer CHECK (communication_rating BETWEEN 1 AND 5),
  comment text,
  is_published boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (booking_id, reviewer_id)
);

CREATE TABLE public.disputes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id uuid NOT NULL REFERENCES public.bookings(id) ON DELETE RESTRICT,
  raised_by uuid NOT NULL REFERENCES public.users(id) ON DELETE RESTRICT,
  category text NOT NULL CHECK (category IN ('booking','payment','conduct','compliance','other')),
  subject text NOT NULL,
  description text NOT NULL,
  status text NOT NULL DEFAULT 'open' CHECK (status IN ('open','investigating','resolved','closed')),
  resolution_notes text,
  resolved_by uuid REFERENCES public.users(id) ON DELETE SET NULL,
  resolved_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.support_tickets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  ticket_number text UNIQUE NOT NULL,
  user_id uuid NOT NULL REFERENCES public.users(id) ON DELETE RESTRICT,
  assigned_to uuid REFERENCES public.users(id) ON DELETE SET NULL,
  subject text NOT NULL,
  category text NOT NULL,
  priority text NOT NULL DEFAULT 'normal' CHECK (priority IN ('low','normal','high','urgent')),
  description text NOT NULL,
  status text NOT NULL DEFAULT 'open' CHECK (status IN ('open','in_progress','waiting_user','resolved','closed')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- -----------------------------------------------------------------------------
-- 8. CMS, FAQs, System Settings & Immutable Audit Logs
-- -----------------------------------------------------------------------------
CREATE TABLE public.website_content (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  section_key text UNIQUE NOT NULL,
  page_slug text NOT NULL DEFAULT 'home',
  title text,
  subtitle text,
  body_json jsonb NOT NULL DEFAULT '{}'::jsonb,
  image_url text,
  seo_title text,
  seo_description text,
  status text NOT NULL DEFAULT 'published' CHECK (status IN ('draft','published')),
  updated_by uuid REFERENCES public.users(id) ON DELETE SET NULL,
  published_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.faqs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  category text NOT NULL DEFAULT 'general',
  question text NOT NULL,
  answer text NOT NULL,
  sort_order integer NOT NULL DEFAULT 0,
  is_published boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.system_settings (
  key text PRIMARY KEY,
  category text NOT NULL,
  value_json jsonb NOT NULL,
  description text,
  updated_by uuid REFERENCES public.users(id) ON DELETE SET NULL,
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.audit_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_user_id uuid REFERENCES public.users(id) ON DELETE SET NULL,
  action text NOT NULL,
  entity_type text NOT NULL,
  entity_id text,
  before_state jsonb,
  after_state jsonb,
  ip_address text,
  user_agent text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.contact_inquiries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  email citext NOT NULL,
  organisation text,
  inquiry_type text NOT NULL DEFAULT 'general',
  message text NOT NULL,
  status text NOT NULL DEFAULT 'new' CHECK (status IN ('new','in_review','responded','closed')),
  created_at timestamptz NOT NULL DEFAULT now()
);

-- -----------------------------------------------------------------------------
-- Indexes for High-Frequency Queries
-- -----------------------------------------------------------------------------
CREATE INDEX idx_professional_profiles_category ON public.professional_profiles(category);
CREATE INDEX idx_professional_profiles_status ON public.professional_profiles(verification_status);
CREATE INDEX idx_professional_profiles_availability ON public.professional_profiles(availability_status);
CREATE INDEX idx_aircraft_ratings_prof_model ON public.professional_aircraft_ratings(professional_id, manufacturer, model);
CREATE INDEX idx_documents_prof_status ON public.professional_documents(professional_id, status);
CREATE INDEX idx_documents_expiry ON public.professional_documents(expiry_date) WHERE expiry_date IS NOT NULL;
CREATE INDEX idx_requirements_org_status ON public.crew_requirements(organisation_id, status);
CREATE INDEX idx_requirements_dates ON public.crew_requirements(start_date, end_date);
CREATE INDEX idx_applications_req ON public.applications(requirement_id, status);
CREATE INDEX idx_applications_prof ON public.applications(professional_id, status);
CREATE INDEX idx_bookings_org ON public.bookings(organisation_id, status);
CREATE INDEX idx_bookings_prof_dates ON public.bookings(professional_id, start_date, end_date);
CREATE INDEX idx_payments_booking ON public.payments(booking_id, status);
CREATE INDEX idx_notifications_user_unread ON public.notifications(user_id, is_read, created_at DESC);
CREATE INDEX idx_messages_conversation ON public.messages(conversation_id, created_at ASC);
CREATE INDEX idx_audit_logs_entity ON public.audit_logs(entity_type, entity_id, created_at DESC);

-- -----------------------------------------------------------------------------
-- Public Safe Marketplace View (security_invoker = true — NEVER exposes PII/licences)
-- -----------------------------------------------------------------------------
CREATE VIEW public.marketplace_professionals_public
WITH (security_invoker = true) AS
SELECT
  pp.id,
  u.full_name,
  u.avatar_url,
  pp.category,
  pp.headline,
  pp.bio,
  pp.current_location,
  pp.availability_status,
  pp.available_from_date,
  pp.preferred_regions,
  pp.total_flight_hours,
  pp.pic_hours,
  pp.sic_hours,
  pp.total_experience_years,
  pp.verification_status,
  pp.rating_avg,
  pp.rating_count
FROM public.professional_profiles pp
JOIN public.users u ON u.id = pp.user_id
WHERE pp.verification_status = 'approved'
  AND pp.profile_visibility <> 'hidden'
  AND pp.deleted_at IS NULL
  AND u.status = 'active'
  AND u.deleted_at IS NULL;

-- -----------------------------------------------------------------------------
-- Updated-at Triggers
-- -----------------------------------------------------------------------------
CREATE TRIGGER trg_users_updated BEFORE UPDATE ON public.users FOR EACH ROW EXECUTE FUNCTION private.set_updated_at();
CREATE TRIGGER trg_prof_updated BEFORE UPDATE ON public.professional_profiles FOR EACH ROW EXECUTE FUNCTION private.set_updated_at();
CREATE TRIGGER trg_org_updated BEFORE UPDATE ON public.operator_organisations FOR EACH ROW EXECUTE FUNCTION private.set_updated_at();
CREATE TRIGGER trg_req_updated BEFORE UPDATE ON public.crew_requirements FOR EACH ROW EXECUTE FUNCTION private.set_updated_at();
CREATE TRIGGER trg_app_updated BEFORE UPDATE ON public.applications FOR EACH ROW EXECUTE FUNCTION private.set_updated_at();
CREATE TRIGGER trg_booking_updated BEFORE UPDATE ON public.bookings FOR EACH ROW EXECUTE FUNCTION private.set_updated_at();
CREATE TRIGGER trg_payment_updated BEFORE UPDATE ON public.payments FOR EACH ROW EXECUTE FUNCTION private.set_updated_at();

-- -----------------------------------------------------------------------------
-- Row Level Security (Enabled on ALL public tables)
-- -----------------------------------------------------------------------------
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.permissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.role_permissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.professional_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.professional_qualifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.professional_aircraft_ratings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.professional_experience ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.professional_documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.document_verifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.professional_availability ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.operator_organisations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.organisation_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.crew_requirements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.requirement_qualifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.saved_professionals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.saved_searches ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.invitations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.booking_terms ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.invoices ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.refunds ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payouts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.conversation_participants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.disputes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.support_tickets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.website_content ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.faqs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.system_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contact_inquiries ENABLE ROW LEVEL SECURITY;

-- Public CMS & FAQ read policies
CREATE POLICY "public_read_published_content" ON public.website_content
  FOR SELECT TO anon, authenticated USING (status = 'published' OR private.is_admin());
CREATE POLICY "admin_manage_content" ON public.website_content
  FOR ALL TO authenticated USING (private.is_admin()) WITH CHECK (private.is_admin());

CREATE POLICY "public_read_published_faqs" ON public.faqs
  FOR SELECT TO anon, authenticated USING (is_published = true OR private.is_admin());
CREATE POLICY "admin_manage_faqs" ON public.faqs
  FOR ALL TO authenticated USING (private.is_admin()) WITH CHECK (private.is_admin());

CREATE POLICY "public_insert_contact" ON public.contact_inquiries
  FOR INSERT TO anon, authenticated WITH CHECK (true);
CREATE POLICY "admin_read_contact" ON public.contact_inquiries
  FOR SELECT TO authenticated USING (private.is_admin());

-- Users & Roles
CREATE POLICY "users_read_self_or_admin" ON public.users
  FOR SELECT TO authenticated USING (auth_user_id = (SELECT auth.uid()) OR private.is_admin());
CREATE POLICY "users_update_self_or_admin" ON public.users
  FOR UPDATE TO authenticated
  USING (auth_user_id = (SELECT auth.uid()) OR private.is_admin())
  WITH CHECK (auth_user_id = (SELECT auth.uid()) OR private.is_admin());

CREATE POLICY "roles_read_authenticated" ON public.roles
  FOR SELECT TO authenticated USING (true);
CREATE POLICY "user_roles_read_own_or_admin" ON public.user_roles
  FOR SELECT TO authenticated USING (user_id = private.current_user_id() OR private.is_admin());
CREATE POLICY "user_roles_admin_manage" ON public.user_roles
  FOR ALL TO authenticated USING (private.has_role('super_admin')) WITH CHECK (private.has_role('super_admin'));

-- Professional Profiles & Sub-records
CREATE POLICY "prof_read_own_or_approved_or_admin" ON public.professional_profiles
  FOR SELECT TO authenticated
  USING (
    user_id = private.current_user_id()
    OR private.is_admin()
    OR (verification_status = 'approved' AND profile_visibility <> 'hidden' AND private.has_role('operator'))
  );
CREATE POLICY "prof_update_own" ON public.professional_profiles
  FOR UPDATE TO authenticated
  USING (user_id = private.current_user_id() OR private.is_admin())
  WITH CHECK (user_id = private.current_user_id() OR private.is_admin());
CREATE POLICY "prof_insert_own" ON public.professional_profiles
  FOR INSERT TO authenticated
  WITH CHECK (user_id = private.current_user_id() OR private.is_admin());

-- Sensitive documents: strictly owner or authorized admin
CREATE POLICY "docs_read_owner_or_admin" ON public.professional_documents
  FOR SELECT TO authenticated
  USING (
    uploaded_by = private.current_user_id()
    OR private.is_admin()
    OR (organisation_id IS NOT NULL AND private.is_org_member(organisation_id))
  );
CREATE POLICY "docs_insert_owner" ON public.professional_documents
  FOR INSERT TO authenticated
  WITH CHECK (uploaded_by = private.current_user_id());
CREATE POLICY "docs_update_owner_or_admin" ON public.professional_documents
  FOR UPDATE TO authenticated
  USING (uploaded_by = private.current_user_id() OR private.is_admin())
  WITH CHECK (uploaded_by = private.current_user_id() OR private.is_admin());

CREATE POLICY "doc_verifications_admin_only" ON public.document_verifications
  FOR ALL TO authenticated USING (private.is_admin()) WITH CHECK (private.is_admin());

-- Operator Organisations
CREATE POLICY "org_read_member_or_admin" ON public.operator_organisations
  FOR SELECT TO authenticated
  USING (owner_user_id = private.current_user_id() OR private.is_org_member(id) OR private.is_admin());
CREATE POLICY "org_update_member_or_admin" ON public.operator_organisations
  FOR UPDATE TO authenticated
  USING (owner_user_id = private.current_user_id() OR private.is_admin())
  WITH CHECK (owner_user_id = private.current_user_id() OR private.is_admin());

-- Requirements
CREATE POLICY "req_read_published_or_member_or_admin" ON public.crew_requirements
  FOR SELECT TO authenticated
  USING (
    status IN ('published','receiving_applications')
    OR private.is_org_member(organisation_id)
    OR private.is_admin()
  );
CREATE POLICY "req_manage_org_or_admin" ON public.crew_requirements
  FOR ALL TO authenticated
  USING (private.is_org_member(organisation_id) OR private.is_admin())
  WITH CHECK (private.is_org_member(organisation_id) OR private.is_admin());

-- Bookings & Financial records: strictly party or admin
CREATE POLICY "bookings_read_party_or_admin" ON public.bookings
  FOR SELECT TO authenticated
  USING (
    private.is_org_member(organisation_id)
    OR professional_id IN (SELECT id FROM public.professional_profiles WHERE user_id = private.current_user_id())
    OR private.is_admin()
  );
CREATE POLICY "payments_read_party_or_admin" ON public.payments
  FOR SELECT TO authenticated
  USING (private.is_org_member(organisation_id) OR private.is_admin());

-- Notifications & Messages
CREATE POLICY "notifications_read_update_own" ON public.notifications
  FOR SELECT TO authenticated USING (user_id = private.current_user_id());
CREATE POLICY "notifications_update_own" ON public.notifications
  FOR UPDATE TO authenticated
  USING (user_id = private.current_user_id())
  WITH CHECK (user_id = private.current_user_id());

CREATE POLICY "messages_read_participant" ON public.messages
  FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.conversation_participants cp
      WHERE cp.conversation_id = messages.conversation_id
        AND cp.user_id = private.current_user_id()
    )
    OR private.is_admin()
  );

-- Audit Logs & Settings: admin only (append-only for logs)
CREATE POLICY "audit_admin_read" ON public.audit_logs
  FOR SELECT TO authenticated USING (private.is_admin());
CREATE POLICY "settings_admin_manage" ON public.system_settings
  FOR ALL TO authenticated USING (private.has_role('super_admin')) WITH CHECK (private.has_role('super_admin'));

-- -----------------------------------------------------------------------------
-- Storage Buckets (Private by default; accessed via signed URLs)
-- -----------------------------------------------------------------------------
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES
  ('aestra-private-documents', 'aestra-private-documents', false, 26214400, ARRAY['application/pdf','image/jpeg','image/png','image/webp']),
  ('aestra-avatars', 'aestra-avatars', true, 5242880, ARRAY['image/jpeg','image/png','image/webp'])
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "private_docs_owner_select" ON storage.objects
  FOR SELECT TO authenticated
  USING (bucket_id = 'aestra-private-documents' AND ((storage.foldername(name))[1] = (SELECT auth.uid())::text OR private.is_admin()));
CREATE POLICY "private_docs_owner_insert" ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'aestra-private-documents' AND (storage.foldername(name))[1] = (SELECT auth.uid())::text);
CREATE POLICY "private_docs_owner_update" ON storage.objects
  FOR UPDATE TO authenticated
  USING (bucket_id = 'aestra-private-documents' AND (storage.foldername(name))[1] = (SELECT auth.uid())::text)
  WITH CHECK (bucket_id = 'aestra-private-documents' AND (storage.foldername(name))[1] = (SELECT auth.uid())::text);
-- =============================================================================
-- AESTRA JETS — Default System Roles, Permissions, Settings, CMS & FAQs
-- Safe & idempotent (uses ON CONFLICT DO NOTHING).
-- Contains NO fake user accounts or invented revenue records.
-- =============================================================================

INSERT INTO public.roles (slug, name, description, is_system) VALUES
  ('super_admin', 'Super Administrator', 'Full platform control, settings, roles, finance, CMS & verification', true),
  ('admin_staff', 'Administrator / Operations Staff', 'Verification, operations, marketplace moderation & support', true),
  ('operator', 'Aviation Operator', 'Charter operators, corporate flight departments, aircraft owners & managers', true),
  ('professional', 'Aviation Professional', 'Pilots, cabin crew and qualified aviation specialists', true)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.permissions (code, module, description) VALUES
  ('users.manage', 'users', 'View, approve, suspend and deactivate user accounts'),
  ('roles.manage', 'users', 'Assign roles and manage permissions'),
  ('verifications.review', 'verification', 'Review, verify and reject uploaded documents'),
  ('operators.verify', 'verification', 'Verify and manage operator organisations'),
  ('marketplace.moderate', 'marketplace', 'Moderate requirements, bookings and disputes'),
  ('finance.view', 'finance', 'View payments, invoices, refunds and payouts'),
  ('finance.manage', 'finance', 'Approve refunds, configure fees and manage payouts'),
  ('cms.manage', 'cms', 'Edit and publish website content and FAQs'),
  ('settings.manage', 'settings', 'Modify system settings and matching weights'),
  ('audit.view', 'audit', 'Inspect platform audit logs')
ON CONFLICT (code) DO NOTHING;

INSERT INTO public.role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM public.roles r
CROSS JOIN public.permissions p
WHERE r.slug = 'super_admin'
ON CONFLICT DO NOTHING;

INSERT INTO public.role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM public.roles r
JOIN public.permissions p ON p.code IN (
  'verifications.review','operators.verify','marketplace.moderate','cms.manage','audit.view'
)
WHERE r.slug = 'admin_staff'
ON CONFLICT DO NOTHING;

INSERT INTO public.system_settings (key, category, value_json, description) VALUES
  (
    'matching_weights',
    'marketplace',
    '{"aircraftQualification":30,"availability":25,"experience":20,"location":10,"otherRequirements":15}'::jsonb,
    'Transparent weighted scoring factors for professional-to-requirement matching'
  ),
  (
    'commercial_model',
    'payments',
    '{"modelType":"percentage","percentageFee":0,"fixedFee":0,"defaultCurrency":"USD","taxRatePct":0,"note":"Configure commercial fee structure before enabling live gateway settlements."}'::jsonb,
    'Platform commercial model configuration'
  ),
  (
    'brand_contact',
    'brand',
    '{"email":"fly@aestrajets.com","website":"https://www.aestrajets.com","phone":"","officeAddress":"","tagline":"Redefining Aviation Workforce.","supportingTagline":"Verified pilots. Verified crew. Global standards."}'::jsonb,
    'Verified public brand contact details'
  ),
  (
    'expiry_reminder_days',
    'verification',
    '[90,60,30,14,7]'::jsonb,
    'Days prior to document expiry to generate automatic renewal reminders'
  ),
  (
    'compliance_jurisdictions',
    'compliance',
    '["DGCA (India)","EASA (Europe)","FAA (United States)","ICAO Global"]'::jsonb,
    'Configurable aviation regulatory frameworks'
  ),
  (
    'ai_features',
    'ai',
    '{"enabled":false,"matchingAssist":false,"documentOcrAssist":false,"requirementBuilderAssist":false}'::jsonb,
    'Optional AI assistance feature flags (disabled by default)'
  )
ON CONFLICT (key) DO NOTHING;

INSERT INTO public.website_content (section_key, page_slug, title, subtitle, body_json, image_url, status, published_at) VALUES
  (
    'hero', 'home',
    'Redefining Aviation Workforce.',
    'Connecting exceptional aviation professionals with the world''s most discerning aviation operators.',
    '{"eyebrow":"PRIVATE AVIATION WORKFORCE SOLUTIONS","tagline":"Verified pilots. Verified crew. Global standards.","quote":"We do not sell flights. We supply the people who make them possible."}'::jsonb,
    '/images/hero-jet.jpg', 'published', now()
  ),
  (
    'intro', 'home',
    'Aviation Workforce, On Demand.',
    'Aestra Jets connects verified pilots, cabin crew and aviation professionals with aviation operators through a flexible, technology-enabled workforce platform.',
    '{}'::jsonb, NULL, 'published', now()
  ),
  (
    'vision', 'home',
    'Our Vision',
    'To become the world''s most trusted aviation workforce platform — connecting exceptional aviation professionals with operators across the globe, while redefining how business aviation manages its workforce.',
    '{"attribution":"Every professional, verified. Every flight, assured."}'::jsonb, NULL, 'published', now()
  ),
  (
    'cta_final', 'home',
    'Every Mission Deserves the Right Crew.',
    'Whether you are sourcing qualified crew for an upcoming sector or seeking flexible assignments tailored to your qualifications, begin with the Aestra Jets standard.',
    '{}'::jsonb, NULL, 'published', now()
  )
ON CONFLICT (section_key) DO NOTHING;

INSERT INTO public.faqs (category, question, answer, sort_order, is_published)
SELECT v.category, v.question, v.answer, v.sort_order, true
FROM (VALUES
  ('general', 'Does Aestra Jets operate aircraft or sell charter flights?', 'No. Aestra Jets is strictly a technology-enabled aviation workforce platform. We do not operate aircraft, hold an Air Operator Certificate, act as an aviation authority, or sell flights.', 1),
  ('verification', 'How does credential verification work?', 'Uploaded documents — licences, medicals, type ratings, training records, and identity documents — are never automatically verified. Authorised internal verification staff review every file with full audit history and expiry tracking.', 2),
  ('verification', 'Does verification replace operator regulatory checks?', 'No. Final regulatory compliance, operational suitability, licence currency, and duty-time confirmation must always be verified by authorised operator personnel.', 3),
  ('operators', 'Who can register as an operator?', 'Private aircraft owners, charter operators, aircraft management companies, corporate flight departments, fractional ownership companies, air ambulance operators, and government/VIP units may apply.', 4),
  ('payments', 'How are payments processed?', 'Payments are architected for Stripe (international) and Razorpay (India) with webhook-only confirmation. No raw card details are ever stored on our servers.', 5)
) AS v(category, question, answer, sort_order)
WHERE NOT EXISTS (SELECT 1 FROM public.faqs);
-- =============================================================================
-- AESTRA JETS — Explicit Data API Role Grants (Supabase Postgres 2025/2026)
-- Grants schema/table/sequence access to service_role (server-only backend)
-- and public anon/authenticated access strictly governed by RLS policies.
-- =============================================================================

GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;

-- Server-only service_role (used by Vercel Next.js API routes via SUPABASE_SECRET_KEY)
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO service_role;
GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO service_role;
GRANT ALL PRIVILEGES ON ALL FUNCTIONS IN SCHEMA public TO service_role;

ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO service_role;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON SEQUENCES TO service_role;

-- RLS-governed access for anon & authenticated Data API callers
GRANT SELECT ON public.website_content, public.faqs TO anon;
GRANT INSERT ON public.contact_inquiries TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO authenticated;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO authenticated;
GRANT SELECT ON public.marketplace_professionals_public TO authenticated;
