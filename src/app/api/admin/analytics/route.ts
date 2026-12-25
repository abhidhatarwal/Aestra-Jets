import { NextResponse } from "next/server";
import { requirePermission } from "@/lib/auth/session";
import { getSupabaseAdmin, isSupabaseMode } from "@/lib/supabase/admin";
import { handleApiError } from "@/lib/api/errors";
import type { DailyAnalyticsBucket } from "@/lib/analytics/types";

function classifyInterest(pages: string[], clicks: string[]): string {
  const joined = `${pages.join(" ")} ${clicks.join(" ")}`.toLowerCase();
  const hasOp = /\/operators|register organisation|operator|hire crew|request /.test(joined);
  const hasCrew = /\/register\?role=professional|create crew|join as crew|cabin|pilot/.test(joined);
  const hasAircraft = /\/aircraft/.test(joined);
  const hasSafety = /\/services#safety|\/how-it-works|#safety|verification/.test(joined);
  const hasBrochure = /brochure|\/contact|enquir/.test(joined);

  if (hasBrochure) return "Enquiry / Brochure";
  if (hasAircraft) return "Aircraft & Ratings";
  if (hasOp && !hasCrew) return "Operator / Hiring";
  if (hasCrew && !hasOp) return "Pilot / Crew Network";
  if (hasSafety) return "Process & Safety";
  if (/\/services/.test(joined)) return "Services";
  if (/\/about/.test(joined)) return "Company / About";
  if (/\/careers/.test(joined)) return "Careers";
  if (/\/faq/.test(joined)) return "FAQ / Research";
  return "General Browsing";
}

function cutoffDateStr(range: string): string | null {
  const days = range === "7d" ? 7 : range === "30d" ? 30 : range === "90d" ? 90 : null;
  if (!days) return null;
  return new Date(Date.now() - (days - 1) * 86_400_000).toISOString().slice(0, 10);
}

export async function GET(req: Request) {
  try {
    // Strictly CEO & COO (same permission as Website CMS)
    await requirePermission("cms.manage");

    const { searchParams } = new URL(req.url);
    const rawRange = searchParams.get("range") || "30d";
    const range = ["7d", "30d", "90d", "all"].includes(rawRange) ? rawRange : "30d";
    const cutoff = cutoffDateStr(range);

    let buckets: DailyAnalyticsBucket[] = [];

    if (isSupabaseMode()) {
      const sb = getSupabaseAdmin();
      let q = sb
        .from("system_settings")
        .select("key, value_json")
        .eq("category", "analytics")
        .like("key", "analytics_daily_%")
        .order("key", { ascending: true });
      if (cutoff) {
        q = q.gte("key", `analytics_daily_${cutoff}`);
      }
      const { data } = await q;
      buckets = (data || [])
        .map((r) => r.value_json as DailyAnalyticsBucket | null)
        .filter((b): b is DailyAnalyticsBucket => Boolean(b && b.date));
    }

    let totalViews = 0;
    let totalSessions = 0;
    let totalTimeSec = 0;
    let totalScrollSum = 0;
    let totalScrollCount = 0;

    const pageMap: Record<
      string,
      { views: number; totalSec: number; engagements: number; scrollSum: number; scrollCount: number }
    > = {};
    const sourceMap: Record<string, number> = {};
    const deviceMap: Record<string, number> = {};
    const clickMap: Record<string, number> = {};
    const campaignMap: Record<string, number> = {};
    const interestMap: Record<string, number> = {};

    const dailyTrend: Array<{ date: string; views: number; sessions: number; avgSec: number }> = [];
    const recentJourneys: Array<{
      id: string;
      source: string;
      device: string;
      campaign: string;
      entryPath: string;
      pages: string[];
      clicks: string[];
      totalSec: number;
      maxScroll: number;
      interest: string;
      lastSeen: string;
    }> = [];

    for (const b of buckets) {
      totalViews += Number(b.pageviews || 0);
      const sessEntries = Object.entries(b.sessions || {});
      totalSessions += sessEntries.length;

      let daySec = 0;
      for (const [sid, s] of sessEntries) {
        const sec = Number(s.totalSec || 0);
        daySec += sec;
        totalTimeSec += sec;
        const interest = classifyInterest(s.pages || [], s.clicks || []);
        interestMap[interest] = (interestMap[interest] || 0) + 1;
        recentJourneys.push({
          id: `${b.date}-${sid.slice(0, 6)}`,
          source: s.source || "Direct",
          device: s.device || "desktop",
          campaign: s.campaign || "",
          entryPath: s.entryPath || "/",
          pages: s.pages || [],
          clicks: s.clicks || [],
          totalSec: sec,
          maxScroll: Number(s.maxScroll || 0),
          interest,
          lastSeen: s.lastSeen || b.date,
        });
      }

      dailyTrend.push({
        date: b.date.slice(5), // MM-DD
        views: Number(b.pageviews || 0),
        sessions: sessEntries.length,
        avgSec: sessEntries.length > 0 ? Math.round(daySec / sessEntries.length) : 0,
      });

      for (const [path, p] of Object.entries(b.pages || {})) {
        if (!pageMap[path]) {
          pageMap[path] = { views: 0, totalSec: 0, engagements: 0, scrollSum: 0, scrollCount: 0 };
        }
        pageMap[path].views += Number(p.views || 0);
        pageMap[path].totalSec += Number(p.totalSec || 0);
        pageMap[path].engagements += Number(p.engagements || 0);
        pageMap[path].scrollSum += Number(p.scrollSum || 0);
        pageMap[path].scrollCount += Number(p.scrollCount || 0);
        totalScrollSum += Number(p.scrollSum || 0);
        totalScrollCount += Number(p.scrollCount || 0);
      }

      for (const [k, v] of Object.entries(b.sources || {})) {
        sourceMap[k] = (sourceMap[k] || 0) + Number(v || 0);
      }
      for (const [k, v] of Object.entries(b.devices || {})) {
        deviceMap[k] = (deviceMap[k] || 0) + Number(v || 0);
      }
      for (const [k, v] of Object.entries(b.clicks || {})) {
        clickMap[k] = (clickMap[k] || 0) + Number(v || 0);
      }
      for (const [k, v] of Object.entries(b.campaigns || {})) {
        campaignMap[k] = (campaignMap[k] || 0) + Number(v || 0);
      }
    }

    const pages = Object.entries(pageMap)
      .map(([path, p]) => ({
        path,
        views: p.views,
        avgSec: p.engagements > 0 ? Math.round(p.totalSec / p.engagements) : 0,
        totalSec: p.totalSec,
        avgScroll: p.scrollCount > 0 ? Math.round(p.scrollSum / p.scrollCount) : 0,
      }))
      .sort((a, b) => b.views - a.views);

    const sources = Object.entries(sourceMap)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count);

    const devices = Object.entries(deviceMap)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count);

    const clicks = Object.entries(clickMap)
      .map(([label, count]) => ({ label, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 20);

    const campaigns = Object.entries(campaignMap)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count);

    const interests = Object.entries(interestMap)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count);

    recentJourneys.sort((a, b) => (a.lastSeen < b.lastSeen ? 1 : -1));

    return NextResponse.json({
      range,
      summary: {
        totalViews,
        totalSessions,
        avgSessionSec: totalSessions > 0 ? Math.round(totalTimeSec / totalSessions) : 0,
        avgScrollPct: totalScrollCount > 0 ? Math.round(totalScrollSum / totalScrollCount) : 0,
        topSource: sources[0]?.name || "—",
        topPage: pages[0]?.path || "—",
      },
      dailyTrend,
      pages,
      sources,
      devices,
      clicks,
      campaigns,
      interests,
      recentJourneys: recentJourneys.slice(0, 40),
    });
  } catch (err) {
    return handleApiError(err);
  }
}
