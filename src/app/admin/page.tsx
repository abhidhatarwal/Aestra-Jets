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
import { StatCard, Eyebrow, GoldDivider } from "@/components/ui/brand-primitives";
import { formatCurrency, formatDateTime, humanizeStatus } from "@/lib/utils";
import { Activity, ShieldCheck, Plane, Users, Clock, CreditCard } from "lucide-react";

export default function AdminOverviewPage() {
  const [data, setData] = useState<{
    metrics: Record<string, number>;
    byCategory: Array<{ category: string; count: number }>;
    inquiries: Array<Record<string, unknown>>;
  } | null>(null);

  useEffect(() => {
    fetch("/api/admin/overview")
      .then((r) => r.json())
      .then(setData);
  }, []);

  if (!data) {
    return <div className="aestra-card p-10 text-sm text-ivory-muted">Loading dashboard...</div>;
  }

  const m = data.metrics;
  const chartData = (data.byCategory || []).map((c) => ({
    name: humanizeStatus(c.category),
    count: Number(c.count),
  }));

  const opsItems = [
    { icon: Plane, label: "Open Crew Requirements", value: m.activeRequirements, status: m.activeRequirements > 0 ? "Active" : "Standby" },
    { icon: Activity, label: "Active Bookings / Missions", value: m.activeBookings, status: m.activeBookings > 0 ? "Live" : "Idle" },
    { icon: ShieldCheck, label: "Pending Verifications", value: m.pendingDocuments + m.pendingProfessionals + m.pendingOperators, status: m.pendingDocuments + m.pendingProfessionals + m.pendingOperators > 0 ? "Action Needed" : "Clear" },
    { icon: Users, label: "Ready Approved Crew", value: m.approvedProfessionals, status: `${m.totalProfessionals} Total` },
    { icon: CreditCard, label: "Pending Payments", value: m.pendingPayments, status: formatCurrency(m.confirmedRevenue, "USD") },
    { icon: Clock, label: "Completed Missions", value: m.completedAssignments, status: "All Time" },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <Eyebrow>Enterprise Governance</Eyebrow>
          <h1 className="font-serif text-3xl sm:text-4xl text-ivory font-light mt-1">
            Admin Control Dashboard
          </h1>
        </div>
        <Link href="/admin/verifications" className="aestra-btn-primary whitespace-nowrap">
          Open Verification Queue ({m.pendingProfessionals + m.pendingOperators})
        </Link>
      </div>

      <GoldDivider />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total Registered Users" value={m.totalUsers} accent />
        <StatCard label="Approved Crew" value={m.approvedProfessionals} hint={`of ${m.totalProfessionals} professional profiles`} />
        <StatCard label="Operator Organisations" value={m.totalOperators} hint={`${m.pendingOperators} awaiting verification`} />
        <StatCard label="Pending Doc Reviews" value={m.pendingDocuments} hint={`${m.pendingProfessionals} crew awaiting approval`} />
        <StatCard label="Active Requirements" value={m.activeRequirements} />
        <StatCard label="Active Bookings" value={m.activeBookings} hint={`${m.completedAssignments} completed`} />
        <StatCard label="Confirmed Revenue" value={formatCurrency(m.confirmedRevenue, "USD")} />
        <StatCard label="Pending Payments" value={m.pendingPayments} hint={`${m.openInquiries} new contact enquiries`} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 aestra-card p-6">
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

        {/* Live Operations Dashboard (replaces Recent Audit Trail) */}
        <div className="lg:col-span-6 aestra-card p-6 flex flex-col justify-between gap-5">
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

      {data.inquiries.length > 0 && (
        <div className="aestra-card p-6 space-y-3">
          <h2 className="font-serif text-2xl text-ivory">Recent Contact Enquiries</h2>
          <div className="divide-y divide-border-subtle">
            {data.inquiries.map((inq) => (
              <div key={String(inq.id)} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                <div>
                  <span className="text-ivory font-medium">{String(inq.name)}</span>{" "}
                  <span className="text-gold-metallic">({String(inq.email)})</span> — {String(inq.inquiry_type)}
                  <p className="text-ivory-muted mt-1">{String(inq.message)}</p>
                </div>
                <span className="text-ivory-subtle whitespace-nowrap tabular-nums">{formatDateTime(String(inq.created_at))}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
