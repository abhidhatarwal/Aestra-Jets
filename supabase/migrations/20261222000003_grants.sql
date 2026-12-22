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
