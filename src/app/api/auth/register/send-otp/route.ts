import { NextResponse } from "next/server";
import { registerSchema } from "@/lib/validation/schemas";
import { getSupabaseAdmin, isSupabaseMode } from "@/lib/supabase/admin";
import { getDb } from "@/lib/db/sqlite";
import { isEmailConfigured, sendRegistrationOtpEmail } from "@/lib/email/resend";
import { issueEmailOtp } from "@/lib/auth/email-otp";
import { handleApiError } from "@/lib/api/errors";
import { checkRateLimit, getRequestIp } from "@/lib/security/rate-limit";

export async function POST(req: Request) {
  try {
    const ip = getRequestIp(req);
    const rl = checkRateLimit({ key: `otp:ip:${ip}`, limit: 5, windowMs: 10 * 60_000 });
    if (!rl.allowed) {
      return NextResponse.json(
        { error: "Too many verification code requests. Please try again later." },
        { status: 429, headers: { "Retry-After": String(rl.retryAfterSec) } }
      );
    }

    const body = await req.json();
    const parsed = registerSchema.parse({ ...body, otp: undefined });
    const email = parsed.email.toLowerCase();

    if (email.endsWith(".dev")) {
      return NextResponse.json(
        { error: "This email domain is reserved and cannot be registered." },
        { status: 400 }
      );
    }

    if (
      (parsed.role === "professional" &&
        parsed.professionalCategory === "other" &&
        !parsed.customRole?.trim()) ||
      (parsed.role === "operator" &&
        parsed.organisationType === "other" &&
        !parsed.customRole?.trim())
    ) {
      return NextResponse.json(
        { error: "Please specify your role when selecting Other." },
        { status: 400 }
      );
    }

    if (isSupabaseMode()) {
      const { data: existingUser } = await getSupabaseAdmin()
        .from("users")
        .select("id")
        .eq("email", email)
        .maybeSingle();

      if (existingUser) {
        return NextResponse.json(
          { error: "An account with this email already exists." },
          { status: 409 }
        );
      }
    } else {
      const existing = getDb().prepare("SELECT id FROM users WHERE email = ? LIMIT 1").get(email);
      if (existing) {
        return NextResponse.json(
          { error: "An account with this email already exists." },
          { status: 409 }
        );
      }
    }

    // Local dev without Resend API key skips OTP gracefully
    if (!isEmailConfigured()) {
      return NextResponse.json({ ok: true, otpRequired: false });
    }

    const issued = await issueEmailOtp(email);
    if (!issued.ok) {
      return NextResponse.json(
        { error: issued.error, retryAfterSec: issued.retryAfterSec },
        { status: issued.status }
      );
    }

    const sent = await sendRegistrationOtpEmail({
      to: email,
      fullName: parsed.fullName,
      code: issued.code,
    });

    if (!sent.sent) {
      return NextResponse.json(
        { error: sent.error || "Unable to send verification email. Please try again." },
        { status: 502 }
      );
    }

    return NextResponse.json({
      ok: true,
      otpRequired: true,
      email,
      expiresInSec: issued.expiresInSec,
      resendAfterSec: issued.resendAfterSec,
    });
  } catch (err) {
    return handleApiError(err);
  }
}
