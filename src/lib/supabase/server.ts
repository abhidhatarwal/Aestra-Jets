import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

/**
 * Production Supabase SSR client.
 * Activated when DATA_MODE=supabase and valid Supabase environment variables are supplied.
 * Uses publishable key only — NEVER expose SUPABASE_SECRET_KEY to client code.
 */
export async function createSupabaseServerClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) {
    throw new Error("Supabase environment variables are not configured.");
  }

  const cookieStore = await cookies();
  return createServerClient(url, key, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet: Array<{ name: string; value: string; options?: Record<string, unknown> }>) {
        try {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options)
          );
        } catch {
          // Server Component read-only context
        }
      },
    },
  });
}
