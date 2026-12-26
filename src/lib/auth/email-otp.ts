import crypto from "node:crypto";
import { getSupabaseAdmin, isSupabaseMode } from "@/lib/supabase/admin";

export interface OtpRecord {
  email: string;
  otpHash: string;
  expiresAt: string;
  lastSentAt: string;
  attempts: number;
}

const OTP_TTL_MS = 10 * 60 * 1000; // 10 minutes
const RESEND_COOLDOWN_MS = 60 * 1000; // 60 seconds
const MAX_ATTEMPTS = 5;

const devOtpStore = new Map<string, OtpRecord>();

function getOtpSecret(): string {
  const secret = process.env.SESSION_SECRET || process.env.SUPABASE_SECRET_KEY;
  if (secret && secret.length >= 16) return secret;
  if (process.env.NODE_ENV === "production") {
    throw new Error("SESSION_SECRET must be configured in production.");
  }
  return "aestra-otp-dev-only-secret-change-in-production";
}

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

function otpKey(email: string): string {
  const hash = crypto.createHash("sha256").update(normalizeEmail(email)).digest("hex").slice(0, 32);
  return `auth_otp_${hash}`;
}

function hashCode(email: string, code: string): string {
  return crypto
    .createHmac("sha256", getOtpSecret())
    .update(`${normalizeEmail(email)}:${code.trim()}`)
    .digest("hex");
}

function safeEqualHex(a: string, b: string): boolean {
  const bufA = Buffer.from(a, "hex");
  const bufB = Buffer.from(b, "hex");
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

async function readRecord(email: string): Promise<OtpRecord | null> {
  const key = otpKey(email);
  if (isSupabaseMode()) {
    const { data } = await getSupabaseAdmin()
      .from("system_settings")
      .select("value_json")
      .eq("key", key)
      .maybeSingle();
    const val = data?.value_json as OtpRecord | null | undefined;
    return val && val.otpHash ? val : null;
  }
  return devOtpStore.get(key) || null;
}

async function writeRecord(email: string, record: OtpRecord): Promise<void> {
  const key = otpKey(email);
  if (isSupabaseMode()) {
    const { error } = await getSupabaseAdmin()
      .from("system_settings")
      .upsert({
        key,
        category: "auth_otp",
        value_json: record,
        description: "Temporary hashed email verification OTP",
        updated_at: new Date().toISOString(),
      });
    if (error) throw new Error(error.message || "Unable to save verification code.");
    return;
  }
  devOtpStore.set(key, record);
}

async function deleteRecord(email: string): Promise<void> {
  const key = otpKey(email);
  if (isSupabaseMode()) {
    await getSupabaseAdmin().from("system_settings").delete().eq("key", key);
    return;
  }
  devOtpStore.delete(key);
}

export async function issueEmailOtp(email: string): Promise<
  | { ok: true; code: string; expiresInSec: number; resendAfterSec: number }
  | { ok: false; status: number; error: string; retryAfterSec?: number }
> {
  const norm = normalizeEmail(email);
  const existing = await readRecord(norm);
  const now = Date.now();

  if (existing?.lastSentAt) {
    const elapsed = now - new Date(existing.lastSentAt).getTime();
    if (elapsed < RESEND_COOLDOWN_MS) {
      const retryAfterSec = Math.ceil((RESEND_COOLDOWN_MS - elapsed) / 1000);
      return {
        ok: false,
        status: 429,
        retryAfterSec,
        error: `Please wait ${retryAfterSec}s before requesting another code.`,
      };
    }
  }

  const code = String(crypto.randomInt(100000, 1000000));
  const record: OtpRecord = {
    email: norm,
    otpHash: hashCode(norm, code),
    expiresAt: new Date(now + OTP_TTL_MS).toISOString(),
    lastSentAt: new Date(now).toISOString(),
    attempts: 0,
  };

  await writeRecord(norm, record);
  return {
    ok: true,
    code,
    expiresInSec: Math.round(OTP_TTL_MS / 1000),
    resendAfterSec: Math.round(RESEND_COOLDOWN_MS / 1000),
  };
}

export async function verifyAndConsumeEmailOtp(
  email: string,
  code: string
): Promise<{ ok: true } | { ok: false; status: number; error: string }> {
  const norm = normalizeEmail(email);
  const record = await readRecord(norm);

  if (!record) {
    return {
      ok: false,
      status: 400,
      error: "No active verification code found. Please request a new code.",
    };
  }

  if (Date.now() > new Date(record.expiresAt).getTime()) {
    await deleteRecord(norm);
    return {
      ok: false,
      status: 400,
      error: "This verification code has expired. Please request a new code.",
    };
  }

  if (record.attempts >= MAX_ATTEMPTS) {
    await deleteRecord(norm);
    return {
      ok: false,
      status: 429,
      error: "Too many incorrect attempts. Please request a new code.",
    };
  }

  const expected = hashCode(norm, code);
  if (!safeEqualHex(expected, record.otpHash)) {
    const nextAttempts = record.attempts + 1;
    const remaining = MAX_ATTEMPTS - nextAttempts;
    if (remaining <= 0) {
      await deleteRecord(norm);
      return {
        ok: false,
        status: 429,
        error: "Too many incorrect attempts. Please request a new code.",
      };
    }
    await writeRecord(norm, { ...record, attempts: nextAttempts });
    return {
      ok: false,
      status: 400,
      error: `Incorrect code. ${remaining} attempt${remaining === 1 ? "" : "s"} remaining.`,
    };
  }

  await deleteRecord(norm);
  return { ok: true };
}
