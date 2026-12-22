import { DatabaseSync } from "node:sqlite";
import bcrypt from "bcryptjs";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";

if (process.env.NODE_ENV === "production" && process.env.ENABLE_DEV_SEED !== "true") {
  console.error("Refusing to run development seed in production environment.");
  process.exit(1);
}

const newId = () => crypto.randomUUID();
const nowIso = () => new Date().toISOString();

const dbPath = path.isAbsolute(process.env.SQLITE_DB_PATH || "")
  ? process.env.SQLITE_DB_PATH
  : path.join(process.cwd(), process.env.SQLITE_DB_PATH || "data/aestra-jets.sqlite");

fs.mkdirSync(path.dirname(dbPath), { recursive: true });
const db = new DatabaseSync(dbPath);
db.exec("PRAGMA journal_mode = WAL;");
db.exec("PRAGMA foreign_keys = ON;");

// Ensure minimal schema exists (matches src/lib/db/sqlite.ts)
db.exec(`
  CREATE TABLE IF NOT EXISTS users (id TEXT PRIMARY KEY, email TEXT UNIQUE NOT NULL, password_hash TEXT NOT NULL, full_name TEXT NOT NULL, phone TEXT, avatar_url TEXT, status TEXT NOT NULL DEFAULT 'active', email_verified INTEGER NOT NULL DEFAULT 0, email_verification_token TEXT, password_reset_token TEXT, password_reset_expires_at TEXT, timezone TEXT NOT NULL DEFAULT 'UTC', preferred_language TEXT NOT NULL DEFAULT 'en', notification_preferences_json TEXT NOT NULL DEFAULT '{"email":true,"in_app":true,"sms":false,"expiry_reminders":true}', last_login_at TEXT, created_at TEXT NOT NULL, updated_at TEXT NOT NULL, deleted_at TEXT);
  CREATE TABLE IF NOT EXISTS roles (id TEXT PRIMARY KEY, slug TEXT UNIQUE NOT NULL, name TEXT NOT NULL, description TEXT, is_system INTEGER NOT NULL DEFAULT 1, created_at TEXT NOT NULL);
  CREATE TABLE IF NOT EXISTS permissions (id TEXT PRIMARY KEY, code TEXT UNIQUE NOT NULL, module TEXT NOT NULL, description TEXT NOT NULL, created_at TEXT NOT NULL);
  CREATE TABLE IF NOT EXISTS role_permissions (role_id TEXT NOT NULL, permission_id TEXT NOT NULL, PRIMARY KEY (role_id, permission_id));
  CREATE TABLE IF NOT EXISTS user_roles (id TEXT PRIMARY KEY, user_id TEXT NOT NULL, role_id TEXT NOT NULL, assigned_by TEXT, created_at TEXT NOT NULL, UNIQUE (user_id, role_id));
  CREATE TABLE IF NOT EXISTS professional_profiles (id TEXT PRIMARY KEY, user_id TEXT UNIQUE NOT NULL, category TEXT NOT NULL DEFAULT 'captain', headline TEXT, bio TEXT, date_of_birth TEXT, nationality TEXT, country_of_residence TEXT, current_location TEXT, preferred_contact_method TEXT DEFAULT 'email', availability_status TEXT NOT NULL DEFAULT 'available', available_from_date TEXT, short_term_available INTEGER NOT NULL DEFAULT 1, long_term_available INTEGER NOT NULL DEFAULT 0, preferred_countries_json TEXT NOT NULL DEFAULT '[]', preferred_regions_json TEXT NOT NULL DEFAULT '[]', preferred_aircraft_categories_json TEXT NOT NULL DEFAULT '[]', expected_daily_rate REAL, expected_currency TEXT NOT NULL DEFAULT 'USD', total_flight_hours REAL NOT NULL DEFAULT 0, pic_hours REAL NOT NULL DEFAULT 0, sic_hours REAL NOT NULL DEFAULT 0, multi_engine_hours REAL NOT NULL DEFAULT 0, instrument_hours REAL NOT NULL DEFAULT 0, total_experience_years REAL NOT NULL DEFAULT 0, last_flight_date TEXT, profile_completion_pct INTEGER NOT NULL DEFAULT 15, verification_status TEXT NOT NULL DEFAULT 'draft', profile_visibility TEXT NOT NULL DEFAULT 'verified_operators', rating_avg REAL NOT NULL DEFAULT 0, rating_count INTEGER NOT NULL DEFAULT 0, verification_notes TEXT, verified_at TEXT, verified_by TEXT, created_at TEXT NOT NULL, updated_at TEXT NOT NULL, deleted_at TEXT);
  CREATE TABLE IF NOT EXISTS professional_qualifications (id TEXT PRIMARY KEY, professional_id TEXT NOT NULL, qualification_type TEXT NOT NULL, licence_type TEXT, licence_number TEXT, issuing_authority TEXT, licence_country TEXT, issue_date TEXT, expiry_date TEXT, medical_class TEXT, medical_valid_until TEXT, recurrent_training_valid_until TEXT, sim_check_valid_until TEXT, details_json TEXT NOT NULL DEFAULT '{}', verification_status TEXT NOT NULL DEFAULT 'submitted', created_at TEXT NOT NULL, updated_at TEXT NOT NULL);
  CREATE TABLE IF NOT EXISTS professional_aircraft_ratings (id TEXT PRIMARY KEY, professional_id TEXT NOT NULL, manufacturer TEXT NOT NULL, model TEXT NOT NULL, aircraft_category TEXT, type_rating_code TEXT, pic_on_type_hours REAL NOT NULL DEFAULT 0, sic_on_type_hours REAL NOT NULL DEFAULT 0, total_on_type_hours REAL NOT NULL DEFAULT 0, is_current INTEGER NOT NULL DEFAULT 1, last_flown_date TEXT, endorsement_expiry TEXT, created_at TEXT NOT NULL, updated_at TEXT NOT NULL);
  CREATE TABLE IF NOT EXISTS professional_experience (id TEXT PRIMARY KEY, professional_id TEXT NOT NULL, employer_name TEXT NOT NULL, position_title TEXT NOT NULL, aircraft_types_json TEXT NOT NULL DEFAULT '[]', start_date TEXT NOT NULL, end_date TEXT, is_current INTEGER NOT NULL DEFAULT 0, location TEXT, summary TEXT, reference_name TEXT, reference_contact TEXT, created_at TEXT NOT NULL, updated_at TEXT NOT NULL);
  CREATE TABLE IF NOT EXISTS operator_organisations (id TEXT PRIMARY KEY, owner_user_id TEXT NOT NULL, company_name TEXT NOT NULL, registration_number TEXT, organisation_type TEXT NOT NULL, country TEXT NOT NULL, office_address TEXT, website TEXT, company_email TEXT NOT NULL, authorised_representative TEXT NOT NULL, contact_number TEXT, aoc_number TEXT, tax_identifier TEXT, billing_details_json TEXT NOT NULL DEFAULT '{}', verification_status TEXT NOT NULL DEFAULT 'submitted', verification_notes TEXT, verified_at TEXT, verified_by TEXT, created_at TEXT NOT NULL, updated_at TEXT NOT NULL, deleted_at TEXT);
  CREATE TABLE IF NOT EXISTS organisation_members (id TEXT PRIMARY KEY, organisation_id TEXT NOT NULL, user_id TEXT NOT NULL, member_role TEXT NOT NULL DEFAULT 'member', permissions_json TEXT NOT NULL DEFAULT '[]', invited_by TEXT, created_at TEXT NOT NULL, UNIQUE (organisation_id, user_id));
  CREATE TABLE IF NOT EXISTS professional_documents (id TEXT PRIMARY KEY, professional_id TEXT, organisation_id TEXT, uploaded_by TEXT NOT NULL, category TEXT NOT NULL, title TEXT NOT NULL, file_name TEXT NOT NULL, storage_path TEXT NOT NULL, mime_type TEXT NOT NULL, file_size_bytes INTEGER NOT NULL, checksum_sha256 TEXT, status TEXT NOT NULL DEFAULT 'submitted', issue_date TEXT, expiry_date TEXT, rejection_reason TEXT, ai_extraction_draft_json TEXT, is_sensitive INTEGER NOT NULL DEFAULT 1, created_at TEXT NOT NULL, updated_at TEXT NOT NULL, deleted_at TEXT);
  CREATE TABLE IF NOT EXISTS crew_requirements (id TEXT PRIMARY KEY, organisation_id TEXT NOT NULL, created_by TEXT NOT NULL, title TEXT NOT NULL, professional_category TEXT NOT NULL, required_position TEXT NOT NULL, aircraft_manufacturer TEXT, aircraft_model TEXT, required_type_rating TEXT, assignment_location TEXT NOT NULL, departure_location TEXT, country TEXT, region TEXT, start_date TEXT NOT NULL, end_date TEXT NOT NULL, reporting_datetime TEXT, estimated_duration_days INTEGER, min_total_hours REAL DEFAULT 0, min_pic_hours REAL DEFAULT 0, licence_requirements TEXT, other_qualifications TEXT, jurisdiction TEXT, compensation_amount REAL, compensation_currency TEXT NOT NULL DEFAULT 'USD', compensation_unit TEXT NOT NULL DEFAULT 'per_day', accommodation_provided INTEGER NOT NULL DEFAULT 1, travel_provided INTEGER NOT NULL DEFAULT 1, additional_instructions TEXT, application_deadline TEXT, is_urgent INTEGER NOT NULL DEFAULT 0, status TEXT NOT NULL DEFAULT 'draft', created_at TEXT NOT NULL, updated_at TEXT NOT NULL, deleted_at TEXT);
  CREATE TABLE IF NOT EXISTS applications (id TEXT PRIMARY KEY, requirement_id TEXT NOT NULL, professional_id TEXT NOT NULL, cover_note TEXT, proposed_rate REAL, proposed_currency TEXT DEFAULT 'USD', match_score REAL, match_tier TEXT, match_breakdown_json TEXT DEFAULT '{}', status TEXT NOT NULL DEFAULT 'applied', rejection_reason TEXT, reviewed_by TEXT, reviewed_at TEXT, created_at TEXT NOT NULL, updated_at TEXT NOT NULL, UNIQUE (requirement_id, professional_id));
  CREATE TABLE IF NOT EXISTS notifications (id TEXT PRIMARY KEY, user_id TEXT NOT NULL, category TEXT NOT NULL, title TEXT NOT NULL, message TEXT NOT NULL, link_url TEXT, is_read INTEGER NOT NULL DEFAULT 0, read_at TEXT, metadata_json TEXT NOT NULL DEFAULT '{}', created_at TEXT NOT NULL);
  CREATE TABLE IF NOT EXISTS website_content (id TEXT PRIMARY KEY, section_key TEXT UNIQUE NOT NULL, page_slug TEXT NOT NULL DEFAULT 'home', title TEXT, subtitle TEXT, body_json TEXT NOT NULL DEFAULT '{}', image_url TEXT, seo_title TEXT, seo_description TEXT, status TEXT NOT NULL DEFAULT 'published', updated_by TEXT, published_at TEXT, created_at TEXT NOT NULL, updated_at TEXT NOT NULL);
  CREATE TABLE IF NOT EXISTS faqs (id TEXT PRIMARY KEY, category TEXT NOT NULL DEFAULT 'general', question TEXT NOT NULL, answer TEXT NOT NULL, sort_order INTEGER NOT NULL DEFAULT 0, is_published INTEGER NOT NULL DEFAULT 1, created_at TEXT NOT NULL, updated_at TEXT NOT NULL);
  CREATE TABLE IF NOT EXISTS system_settings (key TEXT PRIMARY KEY, category TEXT NOT NULL, value_json TEXT NOT NULL, description TEXT, updated_by TEXT, updated_at TEXT NOT NULL);
`);

const ts = nowIso();

// Roles & permissions
if (db.prepare("SELECT COUNT(*) as c FROM roles").get().c === 0) {
  const rIds = {
    super_admin: newId(),
    admin_staff: newId(),
    operator: newId(),
    professional: newId(),
  };
  const insR = db.prepare("INSERT OR IGNORE INTO roles (id, slug, name, description, is_system, created_at) VALUES (?, ?, ?, ?, 1, ?)");
  insR.run(rIds.super_admin, "super_admin", "Super Administrator", "Full platform control", ts);
  insR.run(rIds.admin_staff, "admin_staff", "Administrator / Operations Staff", "Verification and operations", ts);
  insR.run(rIds.operator, "operator", "Aviation Operator", "Charter & corporate operators", ts);
  insR.run(rIds.professional, "professional", "Aviation Professional", "Pilots & cabin crew", ts);

  const perms = [
    ["users.manage", "users", "Manage user accounts"],
    ["roles.manage", "users", "Manage roles and permissions"],
    ["verifications.review", "verification", "Review and verify documents"],
    ["operators.verify", "verification", "Verify operator organisations"],
    ["marketplace.moderate", "marketplace", "Moderate listings and bookings"],
    ["finance.view", "finance", "View financial records"],
    ["finance.manage", "finance", "Manage fees, refunds and payouts"],
    ["cms.manage", "cms", "Edit and publish website CMS"],
    ["settings.manage", "settings", "Modify system settings"],
    ["audit.view", "audit", "Inspect audit logs"],
  ];
  const insP = db.prepare("INSERT OR IGNORE INTO permissions (id, code, module, description, created_at) VALUES (?, ?, ?, ?, ?)");
  const insRP = db.prepare("INSERT OR IGNORE INTO role_permissions (role_id, permission_id) VALUES (?, ?)");
  for (const [code, mod, desc] of perms) {
    const pid = newId();
    insP.run(pid, code, mod, desc, ts);
    insRP.run(rIds.super_admin, pid);
    if (["verifications.review", "operators.verify", "marketplace.moderate", "cms.manage", "audit.view"].includes(code)) {
      insRP.run(rIds.admin_staff, pid);
    }
  }
}

// Default system settings
const insSet = db.prepare("INSERT OR IGNORE INTO system_settings (key, category, value_json, description, updated_at) VALUES (?, ?, ?, ?, ?)");
insSet.run("matching_weights", "marketplace", JSON.stringify({ aircraftQualification: 30, availability: 25, experience: 20, location: 10, otherRequirements: 15 }), "Transparent matching factor weights", ts);
insSet.run("commercial_model", "payments", JSON.stringify({ modelType: "percentage", percentageFee: 0, fixedFee: 0, defaultCurrency: "USD", taxRatePct: 0, note: "Configure commercial fee structure before live gateway settlements." }), "Commercial model config", ts);
insSet.run("brand_contact", "brand", JSON.stringify({ email: "fly@aestrajets.com", website: "https://www.aestrajets.com", phone: "", officeAddress: "", tagline: "Redefining Aviation Workforce.", supportingTagline: "Verified pilots. Verified crew. Global standards." }), "Verified public brand contact details", ts);
insSet.run("expiry_reminder_days", "verification", JSON.stringify([90, 60, 30, 14, 7]), "Days before expiry to remind", ts);
insSet.run("ai_features", "ai", JSON.stringify({ enabled: false, matchingAssist: false, documentOcrAssist: false, requirementBuilderAssist: false }), "Optional AI assist flags", ts);

// Default CMS & FAQs
const cmsSeed = [
  { key: "hero", slug: "home", title: "Redefining Aviation Workforce.", subtitle: "Connecting exceptional aviation professionals with the world's most discerning aviation operators.", image: "/images/hero-jet.jpg", body: { eyebrow: "PRIVATE AVIATION WORKFORCE SOLUTIONS", tagline: "Verified pilots. Verified crew. Global standards.", quote: "We do not sell flights. We supply the people who make them possible." } },
  { key: "intro", slug: "home", title: "Aviation Workforce, On Demand.", subtitle: "Aestra Jets connects verified pilots, cabin crew and aviation professionals with aviation operators through a flexible, technology-enabled workforce platform.", image: null, body: {} },
  { key: "vision", slug: "home", title: "Our Vision", subtitle: "To become the world's most trusted aviation workforce platform — connecting exceptional aviation professionals with operators across the globe, while redefining how business aviation manages its workforce.", image: null, body: { attribution: "Every professional, verified. Every flight, assured." } },
  { key: "cta_final", slug: "home", title: "Every Mission Deserves the Right Crew.", subtitle: "Whether you are sourcing qualified crew for an upcoming sector or seeking flexible assignments tailored to your qualifications, begin with the Aestra Jets standard.", image: null, body: {} },
];
for (const c of cmsSeed) {
  db.prepare("INSERT OR IGNORE INTO website_content (id, section_key, page_slug, title, subtitle, body_json, image_url, status, published_at, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, 'published', ?, ?, ?)").run(newId(), c.key, c.slug, c.title, c.subtitle, JSON.stringify(c.body), c.image, ts, ts, ts);
}

if (db.prepare("SELECT COUNT(*) as c FROM faqs").get().c === 0) {
  const faqList = [
    ["general", "Does Aestra Jets operate aircraft or sell charter flights?", "No. Aestra Jets is strictly a technology-enabled aviation workforce platform. We do not operate aircraft, hold an Air Operator Certificate, act as an aviation authority, or sell flights."],
    ["verification", "How does credential verification work?", "Uploaded documents — licences, medicals, type ratings, training records, and identity documents — are never automatically verified. Authorised internal verification staff review every file with full audit history and expiry tracking."],
    ["verification", "Does verification replace operator regulatory checks?", "No. Final regulatory compliance, operational suitability, licence currency, and duty-time confirmation must always be verified by authorised operator personnel."],
    ["operators", "Who can register as an operator?", "Private aircraft owners, charter operators, aircraft management companies, corporate flight departments, fractional ownership companies, air ambulance operators, and government/VIP units may apply."],
    ["payments", "How are payments processed?", "Payments are architected for Stripe (international) and Razorpay (India) with webhook-only confirmation. No raw card details are ever stored on our servers."],
  ];
  faqList.forEach(([cat, q, a], i) => {
    db.prepare("INSERT INTO faqs (id, category, question, answer, sort_order, is_published, created_at, updated_at) VALUES (?, ?, ?, ?, ?, 1, ?, ?)").run(newId(), cat, q, a, i + 1, ts, ts);
  });
}

function getRoleId(slug) {
  return db.prepare("SELECT id FROM roles WHERE slug = ? LIMIT 1").get(slug).id;
}

function ensureUser(email, password, fullName, roleSlug) {
  const ex = db.prepare("SELECT id FROM users WHERE email = ? LIMIT 1").get(email);
  if (ex) return ex.id;
  const id = newId();
  const hash = bcrypt.hashSync(password, 10);
  db.prepare("INSERT INTO users (id, email, password_hash, full_name, status, email_verified, created_at, updated_at) VALUES (?, ?, ?, ?, 'active', 1, ?, ?)").run(id, email, hash, fullName, ts, ts);
  db.prepare("INSERT OR IGNORE INTO user_roles (id, user_id, role_id, created_at) VALUES (?, ?, ?, ?)").run(newId(), id, getRoleId(roleSlug), ts);
  return id;
}

const adminId = ensureUser("admin@aestrajets.dev", "AestraAdmin!2026", "Platform Super Admin", "super_admin");
const verifyId = ensureUser("verify@aestrajets.dev", "AestraVerify!2026", "Elena Vance (Verification)", "admin_staff");
const ops1 = ensureUser("ops@meridian-aviation.dev", "AestraOps!2026", "Marcus Sterling", "operator");
const ops2 = ensureUser("fleet@aurumjets.dev", "AestraOps!2026", "Priya Mehta", "operator");

function ensureOrg(owner, companyName, type, country, email, rep, status, aoc) {
  const ex = db.prepare("SELECT id FROM operator_organisations WHERE company_email = ? LIMIT 1").get(email);
  if (ex) return ex.id;
  const id = newId();
  db.prepare("INSERT INTO operator_organisations (id, owner_user_id, company_name, organisation_type, country, company_email, authorised_representative, aoc_number, verification_status, verified_at, verified_by, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)").run(id, owner, companyName, type, country, email, rep, aoc, status, status === "approved" ? ts : null, status === "approved" ? verifyId : null, ts, ts);
  db.prepare("INSERT OR IGNORE INTO organisation_members (id, organisation_id, user_id, member_role, created_at) VALUES (?, ?, ?, 'owner', ?)").run(newId(), id, owner, ts);
  return id;
}

const meridianId = ensureOrg(ops1, "Meridian Business Aviation (Dev Sample)", "charter_operator", "United Arab Emirates", "ops@meridian-aviation.dev", "Marcus Sterling", "approved", "DEV-AOC-001");
ensureOrg(ops2, "Aurum Corporate Flight Dept (Dev Sample)", "corporate_flight_dept", "India", "fleet@aurumjets.dev", "Priya Mehta", "submitted", "DEV-AOC-PENDING");

const expFar = new Date(Date.now() + 240 * 86400000).toISOString().slice(0, 10);
const expSoon = new Date(Date.now() + 22 * 86400000).toISOString().slice(0, 10);

const crews = [
  { email: "capt.arjun@aestrajets.dev", name: "Capt. Arjun Kapoor", cat: "captain", headline: "Ultra-Long-Range Captain | Gulfstream G650 / G550", bio: "Experienced business aviation commander specialising in intercontinental VVIP operations across Europe, Middle East, and Asia-Pacific.", loc: "Dubai, UAE", country: "United Arab Emirates", nat: "India", hrs: 7850, pic: 4920, sic: 2930, yrs: 16, rate: 1650, cur: "USD", status: "approved", mfg: "Gulfstream", model: "G650", code: "G650ER", lic: "ATPL (Aeroplanes)", auth: "DGCA / GCAA" },
  { email: "fo.claire@aestrajets.dev", name: "Claire Beaumont", cat: "first_officer", headline: "Senior First Officer | Bombardier Global 7500 / 6000", bio: "EASA-licensed First Officer with extensive North Atlantic, Mediterranean, and Middle East corporate flight department experience.", loc: "Geneva, Switzerland", country: "Switzerland", nat: "France", hrs: 4120, pic: 980, sic: 3140, yrs: 9, rate: 950, cur: "EUR", status: "approved", mfg: "Bombardier", model: "Global 7500", code: "BD-700-2A12", lic: "ATPL (Frozen/Full)", auth: "EASA / FOCA" },
  { email: "scc.amira@aestrajets.dev", name: "Amira Al-Mansoor", cat: "senior_cabin_crew", headline: "Lead Corporate Flight Attendant | VVIP Heavy Jets", bio: "Culinary-trained senior cabin crew specialist experienced on head-of-state and ultra-high-net-worth private aircraft programs.", loc: "London, UK", country: "United Kingdom", nat: "United Kingdom", hrs: 0, pic: 0, sic: 0, yrs: 11, rate: 720, cur: "GBP", status: "approved", mfg: "Gulfstream", model: "G650", code: "CABIN-VVIP", lic: "VIP Cabin Attendant Attestation", auth: "UK CAA" },
  { email: "capt.vikram@aestrajets.dev", name: "Capt. Vikram Rao", cat: "captain", headline: "Challenger 350 Commander | Pending Verification", bio: "Super-midsize corporate captain based in Mumbai awaiting final verification review of updated recurrent check records.", loc: "Mumbai, India", country: "India", nat: "India", hrs: 5200, pic: 3100, sic: 2100, yrs: 12, rate: 1200, cur: "USD", status: "under_review", mfg: "Bombardier", model: "Challenger 350", code: "CL-30", lic: "ATPL (Aeroplanes)", auth: "DGCA" },
];

const profIds = [];
for (const c of crews) {
  const uid = ensureUser(c.email, "AestraCrew!2026", c.name, "professional");
  let ex = db.prepare("SELECT id FROM professional_profiles WHERE user_id = ? LIMIT 1").get(uid);
  if (!ex) {
    const pid = newId();
    db.prepare("INSERT INTO professional_profiles (id, user_id, category, headline, bio, nationality, country_of_residence, current_location, availability_status, short_term_available, long_term_available, preferred_countries_json, preferred_regions_json, expected_daily_rate, expected_currency, total_flight_hours, pic_hours, sic_hours, multi_engine_hours, instrument_hours, total_experience_years, profile_completion_pct, verification_status, verified_at, verified_by, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'available', 1, 1, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 92, ?, ?, ?, ?, ?)").run(
      pid, uid, c.cat, c.headline, c.bio, c.nat, c.country, c.loc,
      JSON.stringify([c.country, "United Kingdom", "UAE"]),
      JSON.stringify(["Middle East", "Europe", "South Asia", "Global"]),
      c.rate, c.cur, c.hrs, c.pic, c.sic, Math.round(c.hrs * 0.72), Math.round(c.hrs * 0.45),
      c.yrs, c.status, c.status === "approved" ? ts : null, c.status === "approved" ? verifyId : null, ts, ts
    );
    db.prepare("INSERT INTO professional_qualifications (id, professional_id, qualification_type, licence_type, licence_number, issuing_authority, licence_country, expiry_date, medical_class, medical_valid_until, recurrent_training_valid_until, sim_check_valid_until, verification_status, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)").run(
      newId(), pid, c.cat.includes("cabin") ? "cabin_qualification" : "pilot_licence", c.lic, `DEV-LIC-${Math.floor(10000 + Math.random() * 89999)}`, c.auth, c.country, expFar, c.cat.includes("cabin") ? "Cabin Medical" : "Class 1", c.status === "under_review" ? expSoon : expFar, expFar, expFar, c.status === "approved" ? "verified" : "under_review", ts, ts
    );
    db.prepare("INSERT INTO professional_aircraft_ratings (id, professional_id, manufacturer, model, type_rating_code, pic_on_type_hours, total_on_type_hours, is_current, endorsement_expiry, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, 1, ?, ?, ?)").run(
      newId(), pid, c.mfg, c.model, c.code, c.pic, c.hrs, expFar, ts, ts
    );
    db.prepare("INSERT INTO professional_experience (id, professional_id, employer_name, position_title, aircraft_types_json, start_date, is_current, location, summary, created_at, updated_at) VALUES (?, ?, 'Confidential Private Operator', ?, ?, '2021-03-01', 1, ?, 'Contract and rotational business aviation operations.', ?, ?)").run(
      newId(), pid, c.cat.replace(/_/g, " ").toUpperCase(), JSON.stringify([`${c.mfg} ${c.model}`]), c.loc, ts, ts
    );
    db.prepare("INSERT INTO professional_documents (id, professional_id, uploaded_by, category, title, file_name, storage_path, mime_type, file_size_bytes, status, expiry_date, is_sensitive, created_at, updated_at) VALUES (?, ?, ?, ?, ?, 'dev-sample-licence.pdf', ?, 'application/pdf', 245120, ?, ?, 1, ?, ?)").run(
      newId(), pid, uid, c.cat.includes("cabin") ? "cabin_safety_training" : "licence", c.cat.includes("cabin") ? "Safety & Emergency Training Certificate" : "Primary Aviation Licence", `dev-placeholder/${pid}/licence.pdf`, c.status === "approved" ? "verified" : "under_review", expFar, ts, ts
    );
    db.prepare("INSERT INTO professional_documents (id, professional_id, uploaded_by, category, title, file_name, storage_path, mime_type, file_size_bytes, status, expiry_date, is_sensitive, created_at, updated_at) VALUES (?, ?, ?, 'medical_certificate', 'Aviation Medical Certificate', 'dev-sample-medical.pdf', ?, 'application/pdf', 180200, ?, ?, 1, ?, ?)").run(
      newId(), pid, uid, `dev-placeholder/${pid}/medical.pdf`, c.status === "approved" ? "verified" : "submitted", c.status === "under_review" ? expSoon : expFar, ts, ts
    );
    ex = { id: pid };
  }
  profIds.push(ex.id);
}

if (db.prepare("SELECT COUNT(*) as c FROM crew_requirements").get().c === 0) {
  const s1 = new Date(Date.now() + 10 * 86400000).toISOString().slice(0, 10);
  const e1 = new Date(Date.now() + 16 * 86400000).toISOString().slice(0, 10);
  const s2 = new Date(Date.now() + 20 * 86400000).toISOString().slice(0, 10);
  const e2 = new Date(Date.now() + 25 * 86400000).toISOString().slice(0, 10);
  const req1 = newId();
  db.prepare("INSERT INTO crew_requirements (id, organisation_id, created_by, title, professional_category, required_position, aircraft_manufacturer, aircraft_model, required_type_rating, assignment_location, country, region, start_date, end_date, estimated_duration_days, min_total_hours, min_pic_hours, jurisdiction, compensation_amount, compensation_currency, compensation_unit, accommodation_provided, travel_provided, licence_requirements, is_urgent, status, created_at, updated_at) VALUES (?, ?, ?, 'G650 Captain — Dubai to London Rotation', 'captain', 'PIC Captain', 'Gulfstream', 'G650', 'G650ER', 'Dubai (OMDW)', 'United Arab Emirates', 'Middle East', ?, ?, 7, 5000, 2500, 'GCAA / EASA / ICAO', 1650, 'USD', 'per_day', 1, 1, 'Current ATPL & Class 1 Medical', 1, 'published', ?, ?)").run(req1, meridianId, ops1, s1, e1, ts, ts);
  db.prepare("INSERT INTO crew_requirements (id, organisation_id, created_by, title, professional_category, required_position, aircraft_manufacturer, aircraft_model, required_type_rating, assignment_location, country, region, start_date, end_date, estimated_duration_days, min_total_hours, min_pic_hours, jurisdiction, compensation_amount, compensation_currency, compensation_unit, accommodation_provided, travel_provided, licence_requirements, is_urgent, status, created_at, updated_at) VALUES (?, ?, ?, 'Senior Cabin Crew — Global 7500 European Tour', 'senior_cabin_crew', 'Lead Flight Attendant', 'Bombardier', 'Global 7500', 'CABIN-VVIP', 'Geneva (LSGG)', 'Switzerland', 'Europe', ?, ?, 6, 0, 0, 'EASA / UK CAA', 750, 'EUR', 'per_day', 1, 1, 'VVIP cabin safety & culinary training', 0, 'published', ?, ?)").run(newId(), meridianId, ops1, s2, e2, ts, ts);
  db.prepare("INSERT INTO applications (id, requirement_id, professional_id, cover_note, proposed_rate, proposed_currency, match_score, match_tier, status, created_at, updated_at) VALUES (?, ?, ?, 'Currently positioned in Dubai with recent G650ER sectors into Farnborough and Biggin Hill.', 1650, 'USD', 94, 'verified_match', 'shortlisted', ?, ?)").run(newId(), req1, profIds[0], ts, ts);
  db.prepare("INSERT INTO notifications (id, user_id, category, title, message, link_url, is_read, created_at) VALUES (?, ?, 'verification', 'Pending Verifications Ready for Review', '1 operator organisation and 1 captain profile are awaiting verification review.', '/admin/verifications', 0, ?)").run(newId(), adminId, ts);
}

console.log("Seeded Aestra Jets local development database successfully.");
console.log("  Super Admin : admin@aestrajets.dev / AestraAdmin!2026");
console.log("  Verify Staff: verify@aestrajets.dev / AestraVerify!2026");
console.log("  Operator    : ops@meridian-aviation.dev / AestraOps!2026");
console.log("  Captain     : capt.arjun@aestrajets.dev / AestraCrew!2026");
db.close();
