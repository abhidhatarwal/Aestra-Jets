"use client";

import { useState, useEffect } from "react";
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
import { StatCard, Eyebrow, GoldDivider, StatusBadge } from "@/components/ui/brand-primitives";
import { formatCurrency, formatDateTime, humanizeStatus } from "@/lib/utils";
import { Activity, ShieldCheck, Plane, Users, Clock, CreditCard } from "lucide-react";

interface MeInfo {
  fullName: string;
  executiveTitle?: string | null;
  hierarchyLevel?: number;
  isAdvisor?: boolean;
  roles: string[];
  permissions: string[];
}

const RANGES = [
  { key: "7d", label: "7D" },
  { key: "30d", label: "30D" },
  { key: "90d", label: "90D" },
  { key: "all", label: "All Time" },
] as const;

export default function AdminOverviewPage() {
  const [range, setRange] = useState<(typeof RANGES)[number]["key"]>("all");
  const [data, setData] = useState<{
    currency?: string;
    metrics: Record<string, number>;
    byCategory: Array<{ category: string; count: number }>;
    inquiries: Array<Record<string, unknown>>;
  } | null>(null);
  const [me, setMe] = useState<MeInfo | null>(null);

  useEffect(() => {
    fetch(`/api/admin/overview?range=${range}`)
      .then((r) => r.json())
      .then((ov) => {
        setData(ov);
        setMe(ov.me || null);
      });
  }, [range]);

  if (!data || !me) {
    return <div className="aestra-card p-10 text-sm text-ivory-muted">Loading dashboard...</div>;
  }

  const currency = data.currency || "USD";
  const isCeo = me.roles.includes("super_admin") || me.hierarchyLevel === 1;
  const isAdvisor = Boolean(me.isAdvisor);
  const has = (perm: string) => isCeo || me.permissions.includes(perm);
  const isTopExec = !isAdvisor && (isCeo || me.hierarchyLevel === 2 || me.hierarchyLevel === 3);

  const canVerify = !isAdvisor && (has("verifications.review") || has("operators.verify"));
  const canFinance = has("finance.view") || has("finance.manage");
  const canUsers = !isAdvisor && has("users.manage");
  const canOps = isAdvisor || has("marketplace.moderate") || isTopExec;

  const m = data.metrics;
  const chartData = (data.byCategory || []).map((c) => ({
    name: humanizeStatus(c.category),
    count: Number(c.count),
  }));

  const opsItems = [
    canOps && { icon: Plane, label: "Open Crew Requirements", value: m.activeRequirements, status: m.activeRequirements > 0 ? "Active" : "Standby" },
    (canOps || canFinance) && { icon: Activity, label: "Active Bookings / Missions", value: m.activeBookings, status: m.activeBookings > 0 ? "Live" : "Idle" },
    canVerify && { icon: ShieldCheck, label: "Pending Verifications", value: m.pendingDocuments + m.pendingProfessionals + m.pendingOperators, status: m.pendingDocuments + m.pendingProfessionals + m.pendingOperators > 0 ? "Action Needed" : "Clear" },
    (canOps || canVerify) && { icon: Users, label: "Ready Approved Crew", value: m.approvedProfessionals, status: `${m.totalProfessionals} Total` },
    canFinance && { icon: CreditCard, label: "Pending Payments", value: m.pendingPayments, status: formatCurrency(m.confirmedRevenue, currency) },
    (canOps || canFinance) && { icon: Clock, label: "Completed Missions", value: m.completedAssignments, status: range === "all" ? "All Time" : range.toUpperCase() },
  ].filter(Boolean) as Array<{ icon: typeof Plane; label: string; value: number; status: string }>;

  const primaryAction = canVerify
    ? { href: "/admin/verifications", label: `Open Verification Queue (${m.pendingProfessionals + m.pendingOperators})` }
    : canFinance
      ? { href: "/admin/finance", label: "Open Financial Oversight" }
      : { href: "/admin/profile", label: "View Profile" };

  return (
    <div className="space-y-8">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <Eyebrow>{me.executiveTitle || "Executive Control"}</Eyebrow>
          <h1 className="font-serif text-3xl sm:text-4xl text-ivory font-light mt-1">
            {isTopExec
              ? "Executive Dashboard"
              : `${me.executiveTitle || "Department"} Dashboard`}
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-3">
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
          <Link href={primaryAction.href} className="aestra-btn-primary whitespace-nowrap">
            {primaryAction.label}
          </Link>
        </div>
      </div>

      <GoldDivider />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {canUsers && (
          <StatCard
            label={range === "all" ? "Total Registered Users" : `New Users (${range.toUpperCase()})`}
            value={m.totalUsers}
            accent
          />
        )}
        {(canOps || canVerify) && (
          <StatCard label="Approved Crew" value={m.approvedProfessionals} hint={`of ${m.totalProfessionals} professional profiles`} />
        )}
        {(canVerify || canOps) && (
          <StatCard label="Operator Organisations" value={m.totalOperators} hint={`${m.pendingOperators} awaiting verification`} />
        )}
        {canVerify && (
          <StatCard label="Pending Doc Reviews" value={m.pendingDocuments} hint={`${m.pendingProfessionals} crew awaiting approval`} accent={!canUsers} />
        )}
        {canOps && <StatCard label="Active Requirements" value={m.activeRequirements} />}
        {(canOps || canFinance) && (
          <StatCard label="Active Bookings" value={m.activeBookings} hint={`${m.completedAssignments} completed`} />
        )}
        {canFinance && (
          <StatCard label="Confirmed Revenue" value={formatCurrency(m.confirmedRevenue, currency)} accent={!canUsers && !canVerify} />
        )}
        {canFinance && (
          <StatCard label="Pending Payments" value={m.pendingPayments} />
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {(canOps || canVerify) && (
          <div className={`${opsItems.length > 0 ? "lg:col-span-6" : "lg:col-span-12"} aestra-card p-6`}>
            <h2 className="font-serif text-2xl text-ivory mb-4">Professionals by Category</h2>
            <div className="h-72 w-full">
              {chartData.length === 0 ? (
                <p className="text-xs text-ivory-muted py-24 text-center">No professional records yet.</p>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#354333" />
                    <XAxis dataKey="name" stroke="#BDB9AA" fontSize={11} />
                    <YAxis stroke="#BDB9AA" fontSize={11} allowDecimals={false} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#07140D",
                        border: "1px solid #C49A45",
                        color: "#F2EEE3",
                        fontSize: "12px",
                      }}
                    />
                    <Bar dataKey="count" fill="#C49A45" radius={[2, 2, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>
        )}

        <div className={`${canOps || canVerify ? "lg:col-span-6" : "lg:col-span-12"} aestra-card p-6 flex flex-col justify-between gap-5`}>
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-serif text-2xl text-ivory">Operations Dashboard</h2>
            <span className="inline-flex items-center gap-1.5 text-[10px] uppercase tracking-[0.16em] text-gold-champagne border border-gold-antique/40 bg-gold-antique/10 px-2.5 py-1 rounded-[2px]">
              <span className="h-1.5 w-1.5 rounded-full bg-gold-champagne" />
              {m.activeBookings > 0 || m.activeRequirements > 0 ? "Live" : "Standby"}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {opsItems.map((item) => (
              <div
                key={item.label}
                className="border border-border-subtle bg-forest-deep p-3.5 rounded-[2px] flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <item.icon className="w-4 h-4 text-gold-metallic shrink-0" />
                  <div className="min-w-0">
                    <p className="text-[11px] text-ivory-muted truncate">{item.label}</p>
                    <p className="text-[10px] uppercase tracking-[0.12em] text-ivory-subtle mt-0.5">
                      {item.status}
                    </p>
                  </div>
                </div>
                <span className="text-xl font-light text-ivory tabular-nums shrink-0">
                  {item.value}
                </span>
              </div>
            ))}
          </div>

          {m.activeBookings === 0 && m.activeRequirements === 0 && (
            <p className="text-[11px] text-ivory-subtle border-t border-border-subtle pt-3">
              Live dispatch telemetry activates automatically as operators publish crew requirements and confirm bookings.
            </p>
          )}
        </div>
      </div>

      {isTopExec && (
        <div className="aestra-card p-6 space-y-3">
          <div className="flex items-center justify-between gap-4">
            <h2 className="font-serif text-2xl text-ivory">
              Contact Enquiries {m.openInquiries > 0 && <span className="text-sm text-gold-metallic ml-2">({m.openInquiries} New)</span>}
            </h2>
            <Link href="/admin/enquiries" className="text-xs text-gold-champagne hover:underline uppercase tracking-[0.14em]">
              Open Inbox
            </Link>
          </div>
          {data.inquiries.length === 0 ? (
            <p className="text-xs text-ivory-muted py-4">No contact enquiries submitted yet.</p>
          ) : (
            <div className="divide-y divide-border-subtle">
              {data.inquiries.slice(0, 4).map((inq) => (
                <div key={String(inq.id)} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-ivory font-medium">{String(inq.name)}</span>
                      <span className="text-gold-metallic">({String(inq.email)})</span>
                      <StatusBadge status={String(inq.status || "new")} />
                    </div>
                    <p className="text-ivory-muted mt-1 line-clamp-1">{String(inq.message)}</p>
                  </div>
                  <span className="text-ivory-subtle whitespace-nowrap tabular-nums">{formatDateTime(String(inq.created_at))}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
