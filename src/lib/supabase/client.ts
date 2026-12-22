"use client";

import { createBrowserClient } from "@supabase/ssr";

/**
 * Browser Supabase client — uses publishable key ONLY.
 * Never pass SUPABASE_SECRET_KEY to browser code.
 */
export function createSupabaseBrowserClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) {
    throw new Error("Supabase public environment variables are not configured.");
  }
  return createBrowserClient(url, key);
}
