"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";
import { Eyebrow, GoldDivider, StatCard } from "@/components/ui/brand-primitives";
import {
  ArrowLeft,
  RefreshCw,
  Download,
  Globe,
  Monitor,
  Smartphone,
  Tablet,
  MousePointerClick,
  Compass,
  Clock,
} from "lucide-react";

interface AnalyticsResponse {
  range: string;
  summary: {
    totalViews: number;
    totalSessions: number;
    avgSessionSec: number;
    avgScrollPct: number;
    topSource: string;
    topPage: string;
  };
  dailyTrend: Array<{ date: string; views: number; sessions: number; avgSec: number }>;
  pages: Array<{ path: string; views: number; avgSec: number; totalSec: number; avgScroll: number }>;
  sources: Array<{ name: string; count: number }>;
  devices: Array<{ name: string; count: number }>;
  clicks: Array<{ label: string; count: number }>;
  campaigns: Array<{ name: string; count: number }>;
  interests: Array<{ name: string; count: number }>;
  recentJourneys: Array<{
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
  }>;
}

const RANGES = [
  { key: "7d", label: "7D" },
  { key: "30d", label: "30D" },
  { key: "90d", label: "90D" },
  { key: "all", label: "All Time" },
] as const;

function formatDuration(sec: number): string {
  const s = Math.max(0, Math.round(sec || 0));
  if (s < 60) return `${s}s`;
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return rem > 0 ? `${m}m ${rem}s` : `${m}m`;
}

function formatShortTime(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function escapeCsv(val: string | number): string {
  const s = String(val ?? "");
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

function DeviceIcon({ device }: { device: string }) {
  if (device === "mobile") return <Smartphone className="w-3.5 h-3.5 text-gold-metallic shrink-0" />;
  if (device === "tablet") return <Tablet className="w-3.5 h-3.5 text-gold-metallic shrink-0" />;
  return <Monitor className="w-3.5 h-3.5 text-gold-metallic shrink-0" />;
}

export default function AdminCmsAnalyticsPage() {
  const [range, setRange] = useState<(typeof RANGES)[number]["key"]>("30d");
  const [data, setData] = useState<AnalyticsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async (selectedRange: string) => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`/api/admin/analytics?range=${encodeURIComponent(selectedRange)}`);
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "Unable to load website analytics.");
        setData(null);
      } else {
        setData(json as AnalyticsResponse);
      }
    } catch {
      setError("Network error while loading website analytics.");
      setData(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load(range);
  }, [range, load]);

  function exportCsv() {
    if (!data) return;
    const lines: string[] = [];
    lines.push("Section,Item,Metric1,Metric2,Metric3");
    for (const p of data.pages) {
      lines.push(
        ["Page", p.path, p.views, `${p.avgSec}s`, `${p.avgScroll}%`].map(escapeCsv).join(",")
      );
    }
    for (const s of data.sources) {
      lines.push(["Source", s.name, s.count, "", ""].map(escapeCsv).join(","));
    }
    for (const d of data.devices) {
      lines.push(["Device", d.name, d.count, "", ""].map(escapeCsv).join(","));
    }
    for (const it of data.interests) {
      lines.push(["Interest", it.name, it.count, "", ""].map(escapeCsv).join(","));
    }
    for (const c of data.clicks) {
      lines.push(["Click", c.label, c.count, "", ""].map(escapeCsv).join(","));
    }
    for (const j of data.recentJourneys) {
      lines.push(
        [
          "Journey",
          `${j.source}${j.campaign ? ` (${j.campaign})` : ""}`,
          j.pages.join(" -> "),
          `${j.totalSec}s`,
          `${j.maxScroll}%`,
        ]
          .map(escapeCsv)
          .join(",")
      );
    }
    const blob = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `aestra-website-analytics-${data.range}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  const totalDeviceCount = (data?.devices || []).reduce((sum, d) => sum + d.count, 0) || 1;
  const totalSourceCount = (data?.sources || []).reduce((sum, s) => sum + s.count, 0) || 1;
  const totalInterestCount = (data?.interests || []).reduce((sum, it) => sum + it.count, 0) || 1;
  const hasData = Boolean(data && (data.summary.totalViews > 0 || data.summary.totalSessions > 0));

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <Link
            href="/admin/cms"
            className="inline-flex items-center gap-1.5 text-xs text-gold-champagne hover:underline mb-2"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Website Editor
          </Link>
          <Eyebrow>Website Insights</Eyebrow>
          <h1 className="font-serif text-3xl sm:text-4xl text-ivory font-light mt-1">
            Website Analytics
          </h1>
          <p className="text-xs text-ivory-muted mt-2 max-w-2xl">
            Anonymous, cookie-free insights across public pages covering traffic sources, reading depth,
            time spent, visitor interests, CTA clicks, and navigation journeys. No IP addresses or
            personal identifiers are stored.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex border border-border-subtle rounded-[2px] overflow-hidden">
            {RANGES.map((r) => (
              <button
                key={r.key}
                type="button"
                onClick={() => setRange(r.key)}
                className={`px-3 py-2 text-[10px] uppercase tracking-[0.14em] transition-colors ${
                  range === r.key
                    ? "bg-gold-antique text-forest-deep font-semibold"
                    : "bg-forest-deep text-ivory-muted hover:text-ivory"
                }`}
              >
                {r.label}
              </button>
            ))}
          </div>
          <button
            type="button"
            disabled={loading}
            onClick={() => load(range)}
            className="aestra-btn-secondary !py-2 !px-3"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} /> Refresh
          </button>
          <button
            type="button"
            disabled={!hasData}
            onClick={exportCsv}
            className="aestra-btn-secondary !py-2 !px-3 disabled:opacity-40"
          >
            <Download className="w-3.5 h-3.5" /> Export CSV
          </button>
        </div>
      </div>

      <GoldDivider />

      {error && (
        <p className="text-xs text-red-200 border border-red-800/60 bg-red-950/50 px-4 py-3 rounded-[2px]">
          {error}
        </p>
      )}

      {loading && !data ? (
        <div className="aestra-card p-10 text-sm text-ivory-muted">Loading website analytics...</div>
      ) : !hasData ? (
        <div className="aestra-card p-10 text-center space-y-3">
          <Globe className="w-8 h-8 text-gold-metallic mx-auto opacity-80" />
          <h2 className="font-serif text-2xl text-ivory">Tracking Is Active</h2>
          <p className="text-sm text-ivory-muted max-w-lg mx-auto leading-relaxed">
            No anonymous visits have been recorded for this period yet. As visitors browse
            www.aestrajets.com, traffic sources, time spent, scroll depth, interests, clicks, and
            journeys will appear here automatically.
          </p>
          <p className="text-[11px] text-ivory-subtle">
            Internal admin, operator, and professional portal routes are excluded from public analytics.
          </p>
        </div>
      ) : (
        data && (
          <div className="space-y-6">
            {/* KPI Row */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
              <StatCard label="Page Views" value={data.summary.totalViews} accent />
              <StatCard label="Unique Sessions" value={data.summary.totalSessions} />
              <StatCard
                label="Avg Active Time"
                value={formatDuration(data.summary.avgSessionSec)}
                hint="per visitor session"
              />
              <StatCard
                label="Avg Scroll Depth"
                value={`${data.summary.avgScrollPct}%`}
                hint="content read"
              />
              <StatCard label="Top Source" value={data.summary.topSource} />
              <StatCard label="Top Page" value={data.summary.topPage} />
            </div>

            {/* Daily Trend Chart */}
            <div className="aestra-card p-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
                <div>
                  <h2 className="font-serif text-2xl text-ivory">Daily Traffic Trend</h2>
                  <p className="text-xs text-ivory-muted mt-0.5">
                    Public page views vs unique anonymous sessions
                  </p>
                </div>
                <div className="flex items-center gap-4 text-[11px] text-ivory-muted">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-[1px] bg-[#C49A45]" /> Page Views
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-[1px] bg-[#2D6A4F]" /> Sessions
                  </span>
                </div>
              </div>
              <div className="h-72 w-full">
                {data.dailyTrend.length === 0 ? (
                  <p className="text-xs text-ivory-muted py-24 text-center">No trend data yet.</p>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={data.dailyTrend}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#354333" />
                      <XAxis dataKey="date" stroke="#BDB9AA" fontSize={11} />
                      <YAxis stroke="#BDB9AA" fontSize={11} allowDecimals={false} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "#07140D",
                          border: "1px solid #C49A45",
                          color: "#F2EEE3",
                          fontSize: "12px",
                        }}
                      />
                      <Bar dataKey="views" name="Page Views" fill="#C49A45" radius={[2, 2, 0, 0]} />
                      <Bar dataKey="sessions" name="Sessions" fill="#2D6A4F" radius={[2, 2, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </div>
            </div>

            {/* Sources, Devices & Interests */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Traffic Sources */}
              <div className="aestra-card p-6 space-y-4">
                <div className="flex items-center gap-2">
                  <Globe className="w-4 h-4 text-gold-metallic" />
                  <h2 className="font-serif text-2xl text-ivory">Traffic Sources</h2>
                </div>
                <div className="space-y-3">
                  {data.sources.map((s) => {
                    const pct = Math.round((s.count / totalSourceCount) * 100);
                    return (
                      <div key={s.name} className="space-y-1">
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-ivory truncate pr-2">{s.name}</span>
                          <span className="text-ivory-muted tabular-nums shrink-0">
                            {s.count} ({pct}%)
                          </span>
                        </div>
                        <div className="h-1.5 w-full bg-forest-deep rounded-full overflow-hidden">
                          <div
                            className="h-full bg-gold-antique rounded-full"
                            style={{ width: `${Math.max(pct, 3)}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>

                {data.campaigns.length > 0 && (
                  <div className="border-t border-border-subtle pt-4 space-y-2">
                    <p className="text-[10px] uppercase tracking-[0.16em] text-gold-metallic">
                      UTM Campaigns
                    </p>
                    <div className="space-y-1.5">
                      {data.campaigns.map((c) => (
                        <div key={c.name} className="flex items-center justify-between text-xs">
                          <span className="text-ivory-muted truncate pr-2">{c.name}</span>
                          <span className="text-ivory tabular-nums">{c.count}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Visitor Interests */}
              <div className="aestra-card p-6 space-y-4">
                <div className="flex items-center gap-2">
                  <Compass className="w-4 h-4 text-gold-metallic" />
                  <h2 className="font-serif text-2xl text-ivory">Visitor Interests</h2>
                </div>
                <div className="space-y-3">
                  {data.interests.map((it) => {
                    const pct = Math.round((it.count / totalInterestCount) * 100);
                    return (
                      <div key={it.name} className="space-y-1">
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-ivory truncate pr-2">{it.name}</span>
                          <span className="text-ivory-muted tabular-nums shrink-0">
                            {it.count} ({pct}%)
                          </span>
                        </div>
                        <div className="h-1.5 w-full bg-forest-deep rounded-full overflow-hidden">
                          <div
                            className="h-full bg-[#3A8F6B] rounded-full"
                            style={{ width: `${Math.max(pct, 3)}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Device Breakdown */}
              <div className="aestra-card p-6 space-y-4">
                <div className="flex items-center gap-2">
                  <Monitor className="w-4 h-4 text-gold-metallic" />
                  <h2 className="font-serif text-2xl text-ivory">Devices</h2>
                </div>
                <div className="space-y-3">
                  {data.devices.map((d) => {
                    const pct = Math.round((d.count / totalDeviceCount) * 100);
                    return (
                      <div
                        key={d.name}
                        className="border border-border-subtle bg-forest-deep p-3.5 rounded-[2px] flex items-center justify-between gap-3"
                      >
                        <div className="flex items-center gap-2.5 capitalize text-sm text-ivory">
                          <DeviceIcon device={d.name} />
                          <span>{d.name}</span>
                        </div>
                        <div className="text-right">
                          <p className="text-lg font-light text-ivory tabular-nums leading-none">
                            {pct}%
                          </p>
                          <p className="text-[10px] text-ivory-subtle tabular-nums mt-0.5">
                            {d.count} sessions
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Top Pages & Clicked CTAs */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Top Pages */}
              <div className="lg:col-span-8 aestra-card p-6 space-y-4 overflow-x-auto">
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-gold-metallic" />
                  <h2 className="font-serif text-2xl text-ivory">Pages Read &amp; Engagement</h2>
                </div>
                <table className="w-full text-xs text-left min-w-[520px]">
                  <thead>
                    <tr className="border-b border-border-subtle text-[10px] uppercase tracking-[0.14em] text-ivory-subtle">
                      <th className="py-2.5 pr-4 font-normal">Page Path</th>
                      <th className="py-2.5 px-3 font-normal text-right">Views</th>
                      <th className="py-2.5 px-3 font-normal text-right">Avg Time</th>
                      <th className="py-2.5 px-3 font-normal text-right">Total Time</th>
                      <th className="py-2.5 pl-3 font-normal">Avg Scroll Depth</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border-subtle">
                    {data.pages.map((p) => (
                      <tr key={p.path} className="hover:bg-forest-deep/60">
                        <td className="py-3 pr-4 text-ivory font-medium">{p.path}</td>
                        <td className="py-3 px-3 text-right tabular-nums text-ivory">{p.views}</td>
                        <td className="py-3 px-3 text-right tabular-nums text-ivory-muted">
                          {formatDuration(p.avgSec)}
                        </td>
                        <td className="py-3 px-3 text-right tabular-nums text-ivory-muted">
                          {formatDuration(p.totalSec)}
                        </td>
                        <td className="py-3 pl-3">
                          <div className="flex items-center gap-2">
                            <div className="h-1.5 w-24 bg-forest-deep rounded-full overflow-hidden">
                              <div
                                className="h-full bg-gold-antique rounded-full"
                                style={{ width: `${Math.min(100, Math.max(0, p.avgScroll))}%` }}
                              />
                            </div>
                            <span className="tabular-nums text-ivory-muted">{p.avgScroll}%</span>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Top Clicked CTAs */}
              <div className="lg:col-span-4 aestra-card p-6 space-y-4">
                <div className="flex items-center gap-2">
                  <MousePointerClick className="w-4 h-4 text-gold-metallic" />
                  <h2 className="font-serif text-2xl text-ivory">Top Actions &amp; Clicks</h2>
                </div>
                {data.clicks.length === 0 ? (
                  <p className="text-xs text-ivory-muted py-6">
                    No CTA or brochure clicks recorded in this period yet.
                  </p>
                ) : (
                  <div className="divide-y divide-border-subtle">
                    {data.clicks.map((c) => (
                      <div
                        key={c.label}
                        className="py-2.5 flex items-center justify-between gap-3 text-xs"
                      >
                        <span className="text-ivory truncate">{c.label}</span>
                        <span className="px-2 py-0.5 border border-gold-antique/40 bg-gold-antique/10 text-gold-champagne rounded-[2px] tabular-nums shrink-0">
                          {c.count}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Recent Anonymous Visitor Journeys */}
            <div className="aestra-card p-6 space-y-4 overflow-x-auto">
              <div>
                <h2 className="font-serif text-2xl text-ivory">Recent Anonymous Visitor Journeys</h2>
                <p className="text-xs text-ivory-muted mt-0.5">
                  Latest 40 sessions showing where visitors arrived, what they read, and what they clicked
                </p>
              </div>
              <table className="w-full text-xs text-left min-w-[780px]">
                <thead>
                  <tr className="border-b border-border-subtle text-[10px] uppercase tracking-[0.14em] text-ivory-subtle">
                    <th className="py-2.5 pr-3 font-normal">Time</th>
                    <th className="py-2.5 px-3 font-normal">Source</th>
                    <th className="py-2.5 px-3 font-normal">Device</th>
                    <th className="py-2.5 px-3 font-normal">Interest</th>
                    <th className="py-2.5 px-3 font-normal">Journey</th>
                    <th className="py-2.5 px-3 font-normal text-right">Time</th>
                    <th className="py-2.5 px-3 font-normal text-right">Scroll</th>
                    <th className="py-2.5 pl-3 font-normal">Clicks</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-subtle">
                  {data.recentJourneys.map((j) => (
                    <tr key={j.id} className="hover:bg-forest-deep/60 align-top">
                      <td className="py-3 pr-3 whitespace-nowrap text-ivory-subtle tabular-nums">
                        {formatShortTime(j.lastSeen)}
                      </td>
                      <td className="py-3 px-3 whitespace-nowrap">
                        <span className="text-ivory">{j.source}</span>
                        {j.campaign && (
                          <span className="block text-[10px] text-gold-metallic mt-0.5">
                            {j.campaign}
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-3 whitespace-nowrap">
                        <span className="inline-flex items-center gap-1.5 capitalize text-ivory-muted">
                          <DeviceIcon device={j.device} /> {j.device}
                        </span>
                      </td>
                      <td className="py-3 px-3 whitespace-nowrap">
                        <span className="px-2 py-0.5 text-[10px] border border-border-subtle bg-forest-deep text-gold-champagne rounded-[2px]">
                          {j.interest}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-ivory-muted max-w-[260px]">
                        {j.pages.length > 0 ? j.pages.join(" → ") : j.entryPath}
                      </td>
                      <td className="py-3 px-3 text-right whitespace-nowrap tabular-nums text-ivory">
                        {formatDuration(j.totalSec)}
                      </td>
                      <td className="py-3 px-3 text-right whitespace-nowrap tabular-nums text-ivory-muted">
                        {j.maxScroll}%
                      </td>
                      <td className="py-3 pl-3 text-ivory-muted max-w-[200px]">
                        {j.clicks.length > 0 ? j.clicks.join(", ") : "—"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )
      )}
    </div>
  );
}
