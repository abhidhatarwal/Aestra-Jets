import { NextResponse } from "next/server";
import { z } from "zod";
import { getSupabaseAdmin, isSupabaseMode } from "@/lib/supabase/admin";
import { checkRateLimit, getRequestIp } from "@/lib/security/rate-limit";
import type { DailyAnalyticsBucket } from "@/lib/analytics/types";

const trackEventSchema = z.object({
  type: z.enum(["pageview", "engage", "click"]),
  sid: z.string().min(6).max(64),
  path: z.string().min(1).max(160),
  source: z.string().max(120).optional().default("Direct"),
  device: z.enum(["desktop", "mobile", "tablet"]).optional().default("desktop"),
  durationSec: z.number().min(0).max(1800).optional().default(0),
  scrollPct: z.number().min(0).max(100).optional().default(0),
  label: z.string().max(120).optional().default(""),
  utmCampaign: z.string().max(100).optional().default(""),
});

const SKIP_PREFIXES = ["/admin", "/operator", "/professional", "/api", "/_next"];
const MAX_SESSIONS_PER_DAY = 300;
const MAX_KEYS = 80;

function todayKey(): { date: string; key: string } {
  const date = new Date().toISOString().slice(0, 10);
  return { date, key: `analytics_daily_${date}` };
}

function emptyBucket(date: string): DailyAnalyticsBucket {
  return {
    date,
    pageviews: 0,
    sessions: {},
    pages: {},
    sources: {},
    devices: {},
    clicks: {},
    campaigns: {},
  };
}

function cleanPath(raw: string): string {
  const base = raw.split("?")[0].split("#")[0].trim() || "/";
  if (!base.startsWith("/")) return "/";
  return base.length > 1 && base.endsWith("/") ? base.slice(0, -1) : base;
}

function isBot(ua: string): boolean {
  return /bot|crawl|spider|slurp|bingpreview|lighthouse|headless|pingdom|uptime/i.test(ua);
}

// Keep memory fallback for local SQLite dev mode
const devBuckets = new Map<string, DailyAnalyticsBucket>();

export async function POST(req: Request) {
  try {
    const ip = getRequestIp(req);
    const rl = checkRateLimit({ key: `analytics:ip:${ip}`, limit: 90, windowMs: 60_000 });
    if (!rl.allowed) {
      return NextResponse.json({ ok: false }, { status: 429 });
    }

    const ua = req.headers.get("user-agent") || "";
    if (isBot(ua)) {
      return NextResponse.json({ ok: true, skipped: "bot" });
    }

    const rawBody = await req.text();
    if (rawBody.length > 4096) {
      return NextResponse.json({ error: "Payload too large." }, { status: 413 });
    }
    const parsed = trackEventSchema.safeParse(JSON.parse(rawBody));
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid event." }, { status: 400 });
    }

    const ev = parsed.data;
    const path = cleanPath(ev.path);
    if (SKIP_PREFIXES.some((prefix) => path.startsWith(prefix))) {
      return NextResponse.json({ ok: true, skipped: "internal" });
    }

    const source = (ev.source || "Direct").trim().slice(0, 80) || "Direct";
    const { date, key } = todayKey();
    const now = new Date().toISOString();

    let bucket: DailyAnalyticsBucket;

    if (isSupabaseMode()) {
      const sb = getSupabaseAdmin();
      const { data: row } = await sb
        .from("system_settings")
        .select("value_json")
        .eq("key", key)
        .maybeSingle();
      bucket =
        row?.value_json && typeof row.value_json === "object"
          ? { ...emptyBucket(date), ...(row.value_json as Partial<DailyAnalyticsBucket>) }
          : emptyBucket(date);

      applyEvent(bucket, ev, path, source, now);

      await sb.from("system_settings").upsert({
        key,
        category: "analytics",
        value_json: bucket,
        description: `Aggregated anonymous website analytics for ${date}`,
        updated_at: now,
      });
    } else {
      bucket = devBuckets.get(key) || emptyBucket(date);
      applyEvent(bucket, ev, path, source, now);
      devBuckets.set(key, bucket);
    }

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false }, { status: 200 });
  }
}

function applyEvent(
  bucket: DailyAnalyticsBucket,
  ev: z.infer<typeof trackEventSchema>,
  path: string,
  source: string,
  now: string
) {
  // Ensure session record (cap daily stored sessions to keep JSON lean)
  let sess = bucket.sessions[ev.sid];
  const isNewSession = !sess;
  if (!sess && Object.keys(bucket.sessions).length < MAX_SESSIONS_PER_DAY) {
    sess = {
      source,
      device: ev.device,
      ...(ev.utmCampaign ? { campaign: ev.utmCampaign } : {}),
      entryPath: path,
      pages: [],
      clicks: [],
      totalSec: 0,
      maxScroll: 0,
      lastSeen: now,
    };
    bucket.sessions[ev.sid] = sess;
  }

  if (isNewSession && ev.type === "pageview") {
    bucket.sources[source] = (bucket.sources[source] || 0) + 1;
    bucket.devices[ev.device] = (bucket.devices[ev.device] || 0) + 1;
    if (ev.utmCampaign) {
      bucket.campaigns[ev.utmCampaign] = (bucket.campaigns[ev.utmCampaign] || 0) + 1;
    }
  }

  if (!bucket.pages[path] && Object.keys(bucket.pages).length < MAX_KEYS) {
    bucket.pages[path] = { views: 0, totalSec: 0, engagements: 0, scrollSum: 0, scrollCount: 0 };
  }
  const pg = bucket.pages[path];

  if (ev.type === "pageview") {
    bucket.pageviews += 1;
    if (pg) pg.views += 1;
    if (sess) {
      if (sess.pages.length < 20 && sess.pages[sess.pages.length - 1] !== path) {
        sess.pages.push(path);
      }
      sess.lastSeen = now;
    }
  } else if (ev.type === "engage") {
    const sec = Math.min(Math.round(ev.durationSec || 0), 1800);
    const scroll = Math.min(Math.max(Math.round(ev.scrollPct || 0), 0), 100);
    if (pg) {
      if (sec > 0) {
        pg.totalSec += sec;
        pg.engagements += 1;
      }
      if (scroll > 0) {
        pg.scrollSum += scroll;
        pg.scrollCount += 1;
      }
    }
    if (sess) {
      if (sec > 0) sess.totalSec = Math.min(sess.totalSec + sec, 7200);
      if (scroll > sess.maxScroll) sess.maxScroll = scroll;
      sess.lastSeen = now;
    }
  } else if (ev.type === "click") {
    const lbl = (ev.label || "").trim().slice(0, 80);
    if (!lbl) return;
    if (bucket.clicks[lbl] !== undefined || Object.keys(bucket.clicks).length < MAX_KEYS) {
      bucket.clicks[lbl] = (bucket.clicks[lbl] || 0) + 1;
    }
    if (sess) {
      if (sess.clicks.length < 15 && !sess.clicks.includes(lbl)) {
        sess.clicks.push(lbl);
      }
      sess.lastSeen = now;
    }
  }
}
