import { createClient, type SupabaseClient } from "@supabase/supabase-js";

let adminClient: SupabaseClient | null = null;
let anonClient: SupabaseClient | null = null;

export function isSupabaseMode(): boolean {
  if (process.env.DATA_MODE === "local") return false;
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.SUPABASE_SECRET_KEY
  );
}

/**
 * Server-only privileged Supabase client.
 * NEVER import this module into any Client Component or expose SUPABASE_SECRET_KEY.
 */
export function getSupabaseAdmin(): SupabaseClient {
  if (adminClient) return adminClient;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!url || !key) {
    throw new Error("Supabase server credentials are not configured.");
  }
  adminClient = createClient(url, key, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
  return adminClient;
}

/**
 * Server-side anon/publishable client (used for signInWithPassword / signUp / password reset).
 */
export function getSupabaseAuthClient(): SupabaseClient {
  if (anonClient) return anonClient;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) {
    throw new Error("Supabase publishable credentials are not configured.");
  }
  anonClient = createClient(url, key, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
  return anonClient;
}

/**
 * Helper to translate missing-table PostgREST errors into clear actionable guidance.
 */
export function formatSupabaseError(err: { message?: string; code?: string } | null): string {
  if (!err) return "Database operation failed.";
  if (err.code === "PGRST205" || err.message?.includes("Could not find the table")) {
    return "Database schema not initialized yet. Run supabase/full_setup.sql in your Supabase SQL Editor.";
  }
  return err.message || "Database operation failed.";
}
