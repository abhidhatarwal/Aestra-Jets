/**
 * Lightweight in-memory sliding-window rate limiter.
 * Best-effort protection per serverless instance against brute force,
 * OTP/email flooding, and contact form spam.
 * (For multi-region global strictness later, back with Upstash Redis.)
 */

interface Bucket {
  timestamps: number[];
}

const buckets = new Map<string, Bucket>();
const MAX_BUCKETS = 5000;

function pruneOld(now: number, maxAgeMs: number) {
  if (buckets.size < MAX_BUCKETS) return;
  for (const [k, b] of buckets.entries()) {
    const recent = b.timestamps.filter((t) => now - t < maxAgeMs);
    if (recent.length === 0) buckets.delete(k);
    else b.timestamps = recent;
  }
}

export function checkRateLimit(params: {
  key: string;
  limit: number;
  windowMs: number;
}): { allowed: boolean; retryAfterSec: number; remaining: number } {
  const now = Date.now();
  pruneOld(now, params.windowMs);

  const existing = buckets.get(params.key);
  const recent = (existing?.timestamps || []).filter((t) => now - t < params.windowMs);

  if (recent.length >= params.limit) {
    const oldest = recent[0] || now;
    const retryAfterSec = Math.max(1, Math.ceil((params.windowMs - (now - oldest)) / 1000));
    buckets.set(params.key, { timestamps: recent });
    return { allowed: false, retryAfterSec, remaining: 0 };
  }

  recent.push(now);
  buckets.set(params.key, { timestamps: recent });
  return {
    allowed: true,
    retryAfterSec: 0,
    remaining: Math.max(0, params.limit - recent.length),
  };
}

export function getRequestIp(req: Request): string {
  const fwd = req.headers.get("x-forwarded-for");
  if (fwd) return fwd.split(",")[0]?.trim() || "unknown";
  return req.headers.get("x-real-ip")?.trim() || "unknown";
}
