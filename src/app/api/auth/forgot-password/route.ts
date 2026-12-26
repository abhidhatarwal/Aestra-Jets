import { NextResponse } from "next/server";
import { z } from "zod";
import { getSupabaseAuthClient, isSupabaseMode } from "@/lib/supabase/admin";
import { handleApiError } from "@/lib/api/errors";
import { checkRateLimit, getRequestIp } from "@/lib/security/rate-limit";

const schema = z.object({
  email: z.string().trim().email("Please enter a valid email address."),
});

export async function POST(req: Request) {
  try {
    const ip = getRequestIp(req);
    const ipLimit = checkRateLimit({ key: `forgot:ip:${ip}`, limit: 5, windowMs: 15 * 60_000 });
    if (!ipLimit.allowed) {
      return NextResponse.json(
        { error: "Too many reset requests. Please try again later." },
        { status: 429, headers: { "Retry-After": String(ipLimit.retryAfterSec) } }
      );
    }

    const { email } = schema.parse(await req.json());
    const norm = email.toLowerCase();
    const emailLimit = checkRateLimit({
      key: `forgot:email:${norm}`,
      limit: 3,
      windowMs: 15 * 60_000,
    });
    if (!emailLimit.allowed) {
      // Return generic success to avoid email enumeration while preventing inbox bombing
      return NextResponse.json({
        ok: true,
        message: "If an account exists for that email, a password recovery link has been dispatched.",
      });
    }

    if (!isSupabaseMode()) {
      return NextResponse.json({
        ok: true,
        message: "Password reset emails require Supabase Auth configuration.",
      });
    }

    const appUrl = process.env.NEXT_PUBLIC_APP_URL || "https://www.aestrajets.com";
    await getSupabaseAuthClient().auth.resetPasswordForEmail(norm, {
      redirectTo: `${appUrl}/login`,
    });

    // Always return generic success message to prevent email enumeration
    return NextResponse.json({
      ok: true,
      message: "If an account exists for that email, a password recovery link has been dispatched.",
    });
  } catch (err) {
    return handleApiError(err);
  }
}
