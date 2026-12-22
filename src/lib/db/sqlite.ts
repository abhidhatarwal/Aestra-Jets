import path from "node:path";
import fs from "node:fs";
import crypto from "node:crypto";

// Load node:sqlite safely at runtime without confusing bundlers
type StatementSync = {
  run: (...params: unknown[]) => { changes: number; lastInsertRowid: number | bigint };
  get: (...params: unknown[]) => Record<string, unknown> | undefined;
  all: (...params: unknown[]) => Record<string, unknown>[];
};

type DatabaseSyncInstance = {
  exec: (sql: string) => void;
  prepare: (sql: string) => StatementSync;
  close: () => void;
};

let dbInstance: DatabaseSyncInstance | null = null;

export function newId(): string {
  return crypto.randomUUID();
}

export function nowIso(): string {
  return new Date().toISOString();
}

function getDbPath(): string {
  const configured = process.env.SQLITE_DB_PATH || "./data/aestra-jets.sqlite";
  return path.isAbsolute(configured)
    ? configured
    : path.join(process.cwd(), configured);
}

export function getDb(): DatabaseSyncInstance {
  if (dbInstance) return dbInstance;

  const dbPath = getDbPath();
  const dir = path.dirname(dbPath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }

  // Dynamic require avoids Next/webpack static bundling errors for node:sqlite
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const req = eval("require") as NodeRequire;
  const sqlite = req("node:sqlite") as {
    DatabaseSync: new (filePath: string) => DatabaseSyncInstance;
  };

  const db = new sqlite.DatabaseSync(dbPath);
  db.exec("PRAGMA journal_mode = WAL;");
  db.exec("PRAGMA foreign_keys = ON;");

  initializeSchema(db);
  dbInstance = db;
  return db;
}

export function withTransaction<T>(fn: (db: DatabaseSyncInstance) => T): T {
  const db = getDb();
  db.exec("BEGIN IMMEDIATE;");
  try {
    const result = fn(db);
    db.exec("COMMIT;");
    return result;
  } catch (err) {
    db.exec("ROLLBACK;");
    throw err;
  }
}

function initializeSchema(db: DatabaseSyncInstance): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      full_name TEXT NOT NULL,
      phone TEXT,
      avatar_url TEXT,
      status TEXT NOT NULL DEFAULT 'active',
      email_verified INTEGER NOT NULL DEFAULT 0,
      email_verification_token TEXT,
      password_reset_token TEXT,
      password_reset_expires_at TEXT,
      timezone TEXT NOT NULL DEFAULT 'UTC',
      preferred_language TEXT NOT NULL DEFAULT 'en',
      notification_preferences_json TEXT NOT NULL DEFAULT '{"email":true,"in_app":true,"sms":false,"expiry_reminders":true}',
      last_login_at TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      deleted_at TEXT
    );

    CREATE TABLE IF NOT EXISTS roles (
      id TEXT PRIMARY KEY,
      slug TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL,
      description TEXT,
      is_system INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS permissions (
      id TEXT PRIMARY KEY,
      code TEXT UNIQUE NOT NULL,
      module TEXT NOT NULL,
      description TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS role_permissions (
      role_id TEXT NOT NULL REFERENCES roles(id) ON DELETE CASCADE,
      permission_id TEXT NOT NULL REFERENCES permissions(id) ON DELETE CASCADE,
      PRIMARY KEY (role_id, permission_id)
    );

    CREATE TABLE IF NOT EXISTS user_roles (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      role_id TEXT NOT NULL REFERENCES roles(id) ON DELETE CASCADE,
      assigned_by TEXT REFERENCES users(id) ON DELETE SET NULL,
      created_at TEXT NOT NULL,
      UNIQUE (user_id, role_id)
    );

    CREATE TABLE IF NOT EXISTS professional_profiles (
      id TEXT PRIMARY KEY,
      user_id TEXT UNIQUE NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      category TEXT NOT NULL DEFAULT 'captain',
      headline TEXT,
      bio TEXT,
      date_of_birth TEXT,
      nationality TEXT,
      country_of_residence TEXT,
      current_location TEXT,
      preferred_contact_method TEXT DEFAULT 'email',
      availability_status TEXT NOT NULL DEFAULT 'available',
      available_from_date TEXT,
      short_term_available INTEGER NOT NULL DEFAULT 1,
      long_term_available INTEGER NOT NULL DEFAULT 0,
      preferred_countries_json TEXT NOT NULL DEFAULT '[]',
      preferred_regions_json TEXT NOT NULL DEFAULT '[]',
      preferred_aircraft_categories_json TEXT NOT NULL DEFAULT '[]',
      expected_daily_rate REAL,
      expected_currency TEXT NOT NULL DEFAULT 'USD',
      total_flight_hours REAL NOT NULL DEFAULT 0,
      pic_hours REAL NOT NULL DEFAULT 0,
      sic_hours REAL NOT NULL DEFAULT 0,
      multi_engine_hours REAL NOT NULL DEFAULT 0,
      instrument_hours REAL NOT NULL DEFAULT 0,
      total_experience_years REAL NOT NULL DEFAULT 0,
      last_flight_date TEXT,
      profile_completion_pct INTEGER NOT NULL DEFAULT 15,
      verification_status TEXT NOT NULL DEFAULT 'draft',
      profile_visibility TEXT NOT NULL DEFAULT 'verified_operators',
      rating_avg REAL NOT NULL DEFAULT 0,
      rating_count INTEGER NOT NULL DEFAULT 0,
      verification_notes TEXT,
      verified_at TEXT,
      verified_by TEXT REFERENCES users(id) ON DELETE SET NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      deleted_at TEXT
    );

    CREATE TABLE IF NOT EXISTS professional_qualifications (
      id TEXT PRIMARY KEY,
      professional_id TEXT NOT NULL REFERENCES professional_profiles(id) ON DELETE CASCADE,
      qualification_type TEXT NOT NULL,
      licence_type TEXT,
      licence_number TEXT,
      issuing_authority TEXT,
      licence_country TEXT,
      issue_date TEXT,
      expiry_date TEXT,
      medical_class TEXT,
      medical_valid_until TEXT,
      recurrent_training_valid_until TEXT,
      sim_check_valid_until TEXT,
      details_json TEXT NOT NULL DEFAULT '{}',
      verification_status TEXT NOT NULL DEFAULT 'submitted',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS professional_aircraft_ratings (
      id TEXT PRIMARY KEY,
      professional_id TEXT NOT NULL REFERENCES professional_profiles(id) ON DELETE CASCADE,
      manufacturer TEXT NOT NULL,
      model TEXT NOT NULL,
      aircraft_category TEXT,
      type_rating_code TEXT,
      pic_on_type_hours REAL NOT NULL DEFAULT 0,
      sic_on_type_hours REAL NOT NULL DEFAULT 0,
      total_on_type_hours REAL NOT NULL DEFAULT 0,
      is_current INTEGER NOT NULL DEFAULT 1,
      last_flown_date TEXT,
      endorsement_expiry TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS professional_experience (
      id TEXT PRIMARY KEY,
      professional_id TEXT NOT NULL REFERENCES professional_profiles(id) ON DELETE CASCADE,
      employer_name TEXT NOT NULL,
      position_title TEXT NOT NULL,
      aircraft_types_json TEXT NOT NULL DEFAULT '[]',
      start_date TEXT NOT NULL,
      end_date TEXT,
      is_current INTEGER NOT NULL DEFAULT 0,
      location TEXT,
      summary TEXT,
      reference_name TEXT,
      reference_contact TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS operator_organisations (
      id TEXT PRIMARY KEY,
      owner_user_id TEXT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
      company_name TEXT NOT NULL,
      registration_number TEXT,
      organisation_type TEXT NOT NULL,
      country TEXT NOT NULL,
      office_address TEXT,
      website TEXT,
      company_email TEXT NOT NULL,
      authorised_representative TEXT NOT NULL,
      contact_number TEXT,
      aoc_number TEXT,
      tax_identifier TEXT,
      billing_details_json TEXT NOT NULL DEFAULT '{}',
      verification_status TEXT NOT NULL DEFAULT 'submitted',
      verification_notes TEXT,
      verified_at TEXT,
      verified_by TEXT REFERENCES users(id) ON DELETE SET NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      deleted_at TEXT
    );

    CREATE TABLE IF NOT EXISTS organisation_members (
      id TEXT PRIMARY KEY,
      organisation_id TEXT NOT NULL REFERENCES operator_organisations(id) ON DELETE CASCADE,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      member_role TEXT NOT NULL DEFAULT 'member',
      permissions_json TEXT NOT NULL DEFAULT '[]',
      invited_by TEXT REFERENCES users(id) ON DELETE SET NULL,
      created_at TEXT NOT NULL,
      UNIQUE (organisation_id, user_id)
    );

    CREATE TABLE IF NOT EXISTS professional_documents (
      id TEXT PRIMARY KEY,
      professional_id TEXT REFERENCES professional_profiles(id) ON DELETE CASCADE,
      organisation_id TEXT REFERENCES operator_organisations(id) ON DELETE CASCADE,
      uploaded_by TEXT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
      category TEXT NOT NULL,
      title TEXT NOT NULL,
      file_name TEXT NOT NULL,
      storage_path TEXT NOT NULL,
      mime_type TEXT NOT NULL,
      file_size_bytes INTEGER NOT NULL,
      checksum_sha256 TEXT,
      status TEXT NOT NULL DEFAULT 'submitted',
      issue_date TEXT,
      expiry_date TEXT,
      rejection_reason TEXT,
      ai_extraction_draft_json TEXT,
      is_sensitive INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      deleted_at TEXT
    );

    CREATE TABLE IF NOT EXISTS document_verifications (
      id TEXT PRIMARY KEY,
      document_id TEXT NOT NULL REFERENCES professional_documents(id) ON DELETE CASCADE,
      reviewer_id TEXT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
      previous_status TEXT,
      new_status TEXT NOT NULL,
      rejection_reason TEXT,
      internal_notes TEXT,
      verified_expiry_date TEXT,
      authority_check_method TEXT NOT NULL DEFAULT 'manual_review',
      reviewed_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS professional_availability (
      id TEXT PRIMARY KEY,
      professional_id TEXT NOT NULL REFERENCES professional_profiles(id) ON DELETE CASCADE,
      start_date TEXT NOT NULL,
      end_date TEXT NOT NULL,
      status TEXT NOT NULL,
      note TEXT,
      source_booking_id TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS crew_requirements (
      id TEXT PRIMARY KEY,
      organisation_id TEXT NOT NULL REFERENCES operator_organisations(id) ON DELETE CASCADE,
      created_by TEXT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
      title TEXT NOT NULL,
      professional_category TEXT NOT NULL,
      required_position TEXT NOT NULL,
      aircraft_manufacturer TEXT,
      aircraft_model TEXT,
      required_type_rating TEXT,
      assignment_location TEXT NOT NULL,
      departure_location TEXT,
      country TEXT,
      region TEXT,
      start_date TEXT NOT NULL,
      end_date TEXT NOT NULL,
      reporting_datetime TEXT,
      estimated_duration_days INTEGER,
      min_total_hours REAL DEFAULT 0,
      min_pic_hours REAL DEFAULT 0,
      licence_requirements TEXT,
      other_qualifications TEXT,
      jurisdiction TEXT,
      compensation_amount REAL,
      compensation_currency TEXT NOT NULL DEFAULT 'USD',
      compensation_unit TEXT NOT NULL DEFAULT 'per_day',
      accommodation_provided INTEGER NOT NULL DEFAULT 1,
      travel_provided INTEGER NOT NULL DEFAULT 1,
      additional_instructions TEXT,
      application_deadline TEXT,
      is_urgent INTEGER NOT NULL DEFAULT 0,
      status TEXT NOT NULL DEFAULT 'draft',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      deleted_at TEXT
    );

    CREATE TABLE IF NOT EXISTS requirement_qualifications (
      id TEXT PRIMARY KEY,
      requirement_id TEXT NOT NULL REFERENCES crew_requirements(id) ON DELETE CASCADE,
      qualification_type TEXT NOT NULL,
      value TEXT NOT NULL,
      is_mandatory INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS applications (
      id TEXT PRIMARY KEY,
      requirement_id TEXT NOT NULL REFERENCES crew_requirements(id) ON DELETE CASCADE,
      professional_id TEXT NOT NULL REFERENCES professional_profiles(id) ON DELETE CASCADE,
      cover_note TEXT,
      proposed_rate REAL,
      proposed_currency TEXT DEFAULT 'USD',
      match_score REAL,
      match_tier TEXT,
      match_breakdown_json TEXT DEFAULT '{}',
      status TEXT NOT NULL DEFAULT 'applied',
      rejection_reason TEXT,
      reviewed_by TEXT REFERENCES users(id) ON DELETE SET NULL,
      reviewed_at TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      UNIQUE (requirement_id, professional_id)
    );

    CREATE TABLE IF NOT EXISTS saved_professionals (
      id TEXT PRIMARY KEY,
      organisation_id TEXT NOT NULL REFERENCES operator_organisations(id) ON DELETE CASCADE,
      professional_id TEXT NOT NULL REFERENCES professional_profiles(id) ON DELETE CASCADE,
      saved_by TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      list_name TEXT NOT NULL DEFAULT 'General Shortlist',
      notes TEXT,
      created_at TEXT NOT NULL,
      UNIQUE (organisation_id, professional_id)
    );

    CREATE TABLE IF NOT EXISTS saved_searches (
      id TEXT PRIMARY KEY,
      organisation_id TEXT NOT NULL REFERENCES operator_organisations(id) ON DELETE CASCADE,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      name TEXT NOT NULL,
      criteria_json TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS invitations (
      id TEXT PRIMARY KEY,
      requirement_id TEXT NOT NULL REFERENCES crew_requirements(id) ON DELETE CASCADE,
      organisation_id TEXT NOT NULL REFERENCES operator_organisations(id) ON DELETE CASCADE,
      professional_id TEXT NOT NULL REFERENCES professional_profiles(id) ON DELETE CASCADE,
      invited_by TEXT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
      message TEXT,
      status TEXT NOT NULL DEFAULT 'pending',
      responded_at TEXT,
      expires_at TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS bookings (
      id TEXT PRIMARY KEY,
      booking_reference TEXT UNIQUE NOT NULL,
      requirement_id TEXT REFERENCES crew_requirements(id) ON DELETE SET NULL,
      organisation_id TEXT NOT NULL REFERENCES operator_organisations(id) ON DELETE RESTRICT,
      professional_id TEXT NOT NULL REFERENCES professional_profiles(id) ON DELETE RESTRICT,
      application_id TEXT REFERENCES applications(id) ON DELETE SET NULL,
      start_date TEXT NOT NULL,
      end_date TEXT NOT NULL,
      reporting_location TEXT NOT NULL,
      aircraft_summary TEXT,
      status TEXT NOT NULL DEFAULT 'pending_confirmation',
      compliance_checks_completed INTEGER NOT NULL DEFAULT 0,
      compliance_confirmed_by TEXT REFERENCES users(id) ON DELETE SET NULL,
      compliance_confirmed_at TEXT,
      overlap_override_reason TEXT,
      cancellation_reason TEXT,
      cancelled_by TEXT REFERENCES users(id) ON DELETE SET NULL,
      confirmed_at TEXT,
      completed_at TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS booking_terms (
      id TEXT PRIMARY KEY,
      booking_id TEXT UNIQUE NOT NULL REFERENCES bookings(id) ON DELETE CASCADE,
      currency TEXT NOT NULL DEFAULT 'USD',
      agreed_rate_amount REAL NOT NULL,
      platform_fee_type TEXT NOT NULL DEFAULT 'percentage',
      platform_fee_value REAL NOT NULL DEFAULT 0,
      platform_fee_amount REAL NOT NULL DEFAULT 0,
      tax_amount REAL NOT NULL DEFAULT 0,
      total_operator_payable REAL NOT NULL,
      professional_payout_amount REAL NOT NULL,
      travel_accommodation_terms TEXT,
      special_terms TEXT,
      operator_accepted_at TEXT,
      professional_accepted_at TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS assignments (
      id TEXT PRIMARY KEY,
      booking_id TEXT UNIQUE NOT NULL REFERENCES bookings(id) ON DELETE CASCADE,
      professional_id TEXT NOT NULL REFERENCES professional_profiles(id) ON DELETE RESTRICT,
      organisation_id TEXT NOT NULL REFERENCES operator_organisations(id) ON DELETE RESTRICT,
      start_date TEXT NOT NULL,
      end_date TEXT NOT NULL,
      timezone TEXT NOT NULL DEFAULT 'UTC',
      status TEXT NOT NULL DEFAULT 'upcoming',
      operator_signoff_at TEXT,
      professional_signoff_at TEXT,
      notes TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS payments (
      id TEXT PRIMARY KEY,
      booking_id TEXT NOT NULL REFERENCES bookings(id) ON DELETE RESTRICT,
      organisation_id TEXT NOT NULL REFERENCES operator_organisations(id) ON DELETE RESTRICT,
      provider TEXT NOT NULL,
      provider_payment_id TEXT,
      provider_order_id TEXT,
      currency TEXT NOT NULL DEFAULT 'USD',
      amount REAL NOT NULL,
      platform_fee_amount REAL NOT NULL DEFAULT 0,
      status TEXT NOT NULL DEFAULT 'pending',
      is_test_mode INTEGER NOT NULL DEFAULT 1,
      webhook_confirmed INTEGER NOT NULL DEFAULT 0,
      webhook_payload_json TEXT,
      failure_reason TEXT,
      paid_at TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS invoices (
      id TEXT PRIMARY KEY,
      invoice_number TEXT UNIQUE NOT NULL,
      booking_id TEXT NOT NULL REFERENCES bookings(id) ON DELETE RESTRICT,
      payment_id TEXT REFERENCES payments(id) ON DELETE SET NULL,
      organisation_id TEXT NOT NULL REFERENCES operator_organisations(id) ON DELETE RESTRICT,
      currency TEXT NOT NULL DEFAULT 'USD',
      subtotal REAL NOT NULL,
      platform_fee REAL NOT NULL DEFAULT 0,
      tax_amount REAL NOT NULL DEFAULT 0,
      tax_details_json TEXT NOT NULL DEFAULT '{}',
      total_amount REAL NOT NULL,
      status TEXT NOT NULL DEFAULT 'issued',
      due_date TEXT,
      issued_at TEXT NOT NULL,
      paid_at TEXT,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS refunds (
      id TEXT PRIMARY KEY,
      payment_id TEXT NOT NULL REFERENCES payments(id) ON DELETE RESTRICT,
      booking_id TEXT NOT NULL REFERENCES bookings(id) ON DELETE RESTRICT,
      requested_by TEXT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
      approved_by TEXT REFERENCES users(id) ON DELETE SET NULL,
      amount REAL NOT NULL,
      currency TEXT NOT NULL DEFAULT 'USD',
      reason TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'requested',
      provider_refund_id TEXT,
      is_test_mode INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS payouts (
      id TEXT PRIMARY KEY,
      booking_id TEXT NOT NULL REFERENCES bookings(id) ON DELETE RESTRICT,
      professional_id TEXT NOT NULL REFERENCES professional_profiles(id) ON DELETE RESTRICT,
      provider TEXT NOT NULL DEFAULT 'development_sandbox',
      provider_payout_id TEXT,
      amount REAL NOT NULL,
      currency TEXT NOT NULL DEFAULT 'USD',
      status TEXT NOT NULL DEFAULT 'pending_provider_config',
      is_test_mode INTEGER NOT NULL DEFAULT 1,
      scheduled_for TEXT,
      paid_at TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS conversations (
      id TEXT PRIMARY KEY,
      booking_id TEXT REFERENCES bookings(id) ON DELETE SET NULL,
      requirement_id TEXT REFERENCES crew_requirements(id) ON DELETE SET NULL,
      subject TEXT NOT NULL,
      created_by TEXT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS conversation_participants (
      conversation_id TEXT NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      last_read_at TEXT,
      PRIMARY KEY (conversation_id, user_id)
    );

    CREATE TABLE IF NOT EXISTS messages (
      id TEXT PRIMARY KEY,
      conversation_id TEXT NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
      sender_id TEXT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
      body TEXT NOT NULL,
      attachment_document_id TEXT REFERENCES professional_documents(id) ON DELETE SET NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS notifications (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      category TEXT NOT NULL,
      title TEXT NOT NULL,
      message TEXT NOT NULL,
      link_url TEXT,
      is_read INTEGER NOT NULL DEFAULT 0,
      read_at TEXT,
      metadata_json TEXT NOT NULL DEFAULT '{}',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS reviews (
      id TEXT PRIMARY KEY,
      booking_id TEXT NOT NULL REFERENCES bookings(id) ON DELETE CASCADE,
      reviewer_id TEXT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
      reviewee_user_id TEXT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
      professional_id TEXT REFERENCES professional_profiles(id) ON DELETE CASCADE,
      overall_rating INTEGER NOT NULL,
      punctuality_rating INTEGER,
      professionalism_rating INTEGER,
      communication_rating INTEGER,
      comment TEXT,
      is_published INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL,
      UNIQUE (booking_id, reviewer_id)
    );

    CREATE TABLE IF NOT EXISTS disputes (
      id TEXT PRIMARY KEY,
      booking_id TEXT NOT NULL REFERENCES bookings(id) ON DELETE RESTRICT,
      raised_by TEXT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
      category TEXT NOT NULL,
      subject TEXT NOT NULL,
      description TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'open',
      resolution_notes TEXT,
      resolved_by TEXT REFERENCES users(id) ON DELETE SET NULL,
      resolved_at TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS support_tickets (
      id TEXT PRIMARY KEY,
      ticket_number TEXT UNIQUE NOT NULL,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
      assigned_to TEXT REFERENCES users(id) ON DELETE SET NULL,
      subject TEXT NOT NULL,
      category TEXT NOT NULL,
      priority TEXT NOT NULL DEFAULT 'normal',
      description TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'open',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS website_content (
      id TEXT PRIMARY KEY,
      section_key TEXT UNIQUE NOT NULL,
      page_slug TEXT NOT NULL DEFAULT 'home',
      title TEXT,
      subtitle TEXT,
      body_json TEXT NOT NULL DEFAULT '{}',
      image_url TEXT,
      seo_title TEXT,
      seo_description TEXT,
      status TEXT NOT NULL DEFAULT 'published',
      updated_by TEXT REFERENCES users(id) ON DELETE SET NULL,
      published_at TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS faqs (
      id TEXT PRIMARY KEY,
      category TEXT NOT NULL DEFAULT 'general',
      question TEXT NOT NULL,
      answer TEXT NOT NULL,
      sort_order INTEGER NOT NULL DEFAULT 0,
      is_published INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS system_settings (
      key TEXT PRIMARY KEY,
      category TEXT NOT NULL,
      value_json TEXT NOT NULL,
      description TEXT,
      updated_by TEXT REFERENCES users(id) ON DELETE SET NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS audit_logs (
      id TEXT PRIMARY KEY,
      actor_user_id TEXT REFERENCES users(id) ON DELETE SET NULL,
      action TEXT NOT NULL,
      entity_type TEXT NOT NULL,
      entity_id TEXT,
      before_state_json TEXT,
      after_state_json TEXT,
      ip_address TEXT,
      user_agent TEXT,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS contact_inquiries (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      organisation TEXT,
      inquiry_type TEXT NOT NULL DEFAULT 'general',
      message TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'new',
      created_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_prof_category ON professional_profiles(category);
    CREATE INDEX IF NOT EXISTS idx_prof_status ON professional_profiles(verification_status);
    CREATE INDEX IF NOT EXISTS idx_docs_prof ON professional_documents(professional_id, status);
    CREATE INDEX IF NOT EXISTS idx_req_org ON crew_requirements(organisation_id, status);
    CREATE INDEX IF NOT EXISTS idx_app_req ON applications(requirement_id, status);
    CREATE INDEX IF NOT EXISTS idx_bookings_prof ON bookings(professional_id, start_date, end_date);
    CREATE INDEX IF NOT EXISTS idx_notif_user ON notifications(user_id, is_read, created_at);
    CREATE INDEX IF NOT EXISTS idx_audit_entity ON audit_logs(entity_type, entity_id);
  `);

  ensureSystemRolesAndDefaults(db);
}

function ensureSystemRolesAndDefaults(db: DatabaseSyncInstance): void {
  const existing = db.prepare("SELECT COUNT(*) as cnt FROM roles").get() as { cnt: number };
  if (existing && Number(existing.cnt) > 0) return;

  const ts = nowIso();
  const insertRole = db.prepare(
    "INSERT OR IGNORE INTO roles (id, slug, name, description, is_system, created_at) VALUES (?, ?, ?, ?, 1, ?)"
  );
  const roleIds: Record<string, string> = {
    super_admin: newId(),
    admin_staff: newId(),
    operator: newId(),
    professional: newId(),
  };

  insertRole.run(roleIds.super_admin, "super_admin", "Super Administrator", "Full platform control, settings, roles, finance, CMS & verification", ts);
  insertRole.run(roleIds.admin_staff, "admin_staff", "Administrator / Operations Staff", "Verification, operations, marketplace moderation & support", ts);
  insertRole.run(roleIds.operator, "operator", "Aviation Operator", "Charter operators, corporate flight departments, aircraft owners & managers", ts);
  insertRole.run(roleIds.professional, "professional", "Aviation Professional", "Pilots, cabin crew and qualified aviation specialists", ts);

  const perms: [string, string, string][] = [
    ["users.manage", "users", "View, approve, suspend and deactivate user accounts"],
    ["roles.manage", "users", "Assign roles and manage permissions"],
    ["verifications.review", "verification", "Review, verify and reject uploaded documents"],
    ["operators.verify", "verification", "Verify and manage operator organisations"],
    ["marketplace.moderate", "marketplace", "Moderate requirements, bookings and disputes"],
    ["finance.view", "finance", "View payments, invoices, refunds and payouts"],
    ["finance.manage", "finance", "Approve refunds, configure fees and manage payouts"],
    ["cms.manage", "cms", "Edit and publish website content and FAQs"],
    ["settings.manage", "settings", "Modify system settings and matching weights"],
    ["audit.view", "audit", "Inspect platform audit logs"],
  ];

  const insertPerm = db.prepare(
    "INSERT OR IGNORE INTO permissions (id, code, module, description, created_at) VALUES (?, ?, ?, ?, ?)"
  );
  const insertRolePerm = db.prepare(
    "INSERT OR IGNORE INTO role_permissions (role_id, permission_id) VALUES (?, ?)"
  );

  for (const [code, mod, desc] of perms) {
    const pid = newId();
    insertPerm.run(pid, code, mod, desc, ts);
    insertRolePerm.run(roleIds.super_admin, pid);
    if (["verifications.review", "operators.verify", "marketplace.moderate", "cms.manage", "audit.view"].includes(code)) {
      insertRolePerm.run(roleIds.admin_staff, pid);
    }
  }

  // Default system settings (transparent, configurable — no assumed commission rate)
  const insertSetting = db.prepare(
    "INSERT OR IGNORE INTO system_settings (key, category, value_json, description, updated_at) VALUES (?, ?, ?, ?, ?)"
  );
  insertSetting.run(
    "matching_weights",
    "marketplace",
    JSON.stringify({
      aircraftQualification: 30,
      availability: 25,
      experience: 20,
      location: 10,
      otherRequirements: 15,
    }),
    "Transparent weighted scoring factors for professional-to-requirement matching",
    ts
  );
  insertSetting.run(
    "commercial_model",
    "payments",
    JSON.stringify({
      modelType: "percentage",
      percentageFee: 0,
      fixedFee: 0,
      defaultCurrency: "USD",
      taxRatePct: 0,
      note: "Configure commercial fee structure before enabling live gateway settlements.",
    }),
    "Platform commercial model configuration (must be confirmed by Super Admin)",
    ts
  );
  insertSetting.run(
    "brand_contact",
    "brand",
    JSON.stringify({
      email: "fly@aestrajets.com",
      website: "https://www.aestrajets.com",
      phone: "",
      officeAddress: "",
      tagline: "Redefining Aviation Workforce.",
      supportingTagline: "Verified pilots. Verified crew. Global standards.",
    }),
    "Verified public brand contact details (leave blank to hide unverified fields)",
    ts
  );
  insertSetting.run(
    "expiry_reminder_days",
    "verification",
    JSON.stringify([90, 60, 30, 14, 7]),
    "Days prior to document expiry to generate automatic renewal reminders",
    ts
  );
  insertSetting.run(
    "compliance_jurisdictions",
    "compliance",
    JSON.stringify(["DGCA (India)", "EASA (Europe)", "FAA (United States)", "ICAO Global"]),
    "Configurable aviation regulatory frameworks supported on requirements and licences",
    ts
  );
  insertSetting.run(
    "ai_features",
    "ai",
    JSON.stringify({
      enabled: false,
      matchingAssist: false,
      documentOcrAssist: false,
      requirementBuilderAssist: false,
      disclaimer: "AI outputs remain unverified drafts until confirmed by authorised personnel.",
    }),
    "Optional AI assistance feature flags (platform operates fully without AI)",
    ts
  );
}
