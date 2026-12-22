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
