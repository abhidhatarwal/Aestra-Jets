-- =============================================================================
-- AESTRA JETS — 5-Level Executive Organisation Hierarchy Migration
-- Level 1: CEO (super_admin)
-- Level 2: COO (strictly max 1 active account)
-- Level 3: VP Ops
-- Level 3: VP Ops & VP Compliance (independent safety line reporting to COO)
-- Level 4: AVP Aviation / AVP Ops / AVP Finance (report to VP Ops)
-- Level 5: Public sign-ups (operator & professional)
-- =============================================================================

ALTER TABLE public.roles DROP CONSTRAINT IF EXISTS roles_slug_check;
ALTER TABLE public.roles ADD CONSTRAINT roles_slug_check
  CHECK (slug IN (
    'super_admin',
    'coo',
    'vp_ops',
    'vp_compliance',
    'avp_aviation',
    'avp_ops',
    'avp_finance',
    'admin_staff',
    'operator',
    'professional'
  ));

INSERT INTO public.roles (slug, name, description, is_system) VALUES
  ('coo', 'Chief Operating Officer (COO)', 'Level 2 — Single executive head overseeing all operations, new joinees & departments', true),
  ('vp_ops', 'Vice President of Operations (VP Ops)', 'Level 3 — Manages AVP Aviation, AVP Ops & AVP Finance departments', true),
  ('vp_compliance', 'VP Compliance', 'Level 3 — Independent safety, licence, medical & AOC verification (reports to COO)', true),
  ('avp_aviation', 'AVP Aviation', 'Level 4 — Heads aviation pilots, cabin crew & specialist network (reports to VP Ops)', true),
  ('avp_ops', 'AVP Operations', 'Level 4 — Operator accounts, day-to-day marketplace operations & CMS (reports to VP Ops)', true),
  ('avp_finance', 'AVP Finance', 'Level 4 — Invoices, payments, refunds & crew payouts (reports to VP Ops)', true)
ON CONFLICT (slug) DO NOTHING;

ALTER TABLE public.users
  ADD COLUMN IF NOT EXISTS hierarchy_level integer NOT NULL DEFAULT 5 CHECK (hierarchy_level BETWEEN 1 AND 5),
  ADD COLUMN IF NOT EXISTS executive_title text,
  ADD COLUMN IF NOT EXISTS department text,
  ADD COLUMN IF NOT EXISTS reports_to_user_id uuid REFERENCES public.users(id) ON DELETE SET NULL;

-- Enforce strictly at most ONE active Level 2 COO account in PostgreSQL
CREATE UNIQUE INDEX IF NOT EXISTS idx_single_active_coo
  ON public.users (hierarchy_level)
  WHERE hierarchy_level = 2 AND status = 'active' AND deleted_at IS NULL;
