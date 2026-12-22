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

export default function AdminOverviewPage() {
  const [data, setData] = useState<{
    metrics: Record<string, number>;
    recentAudit: Array<Record<string, unknown>>;
    byCategory: Array<{ category: string; count: number }>;
    inquiries: Array<Record<string, unknown>>;
  } | null>(null);

  useEffect(() => {
    fetch("/api/admin/overview")
      .then((r) => r.json())
      .then(setData);
  }, []);

  if (!data) {
    return <div className="aestra-card p-10 text-sm text-ivory-muted">Loading live platform telemetry...</div>;
  }

  const m = data.metrics;
  const chartData = (data.byCategory || []).map((c) => ({
    name: humanizeStatus(c.category),
    count: Number(c.count),
  }));

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <Eyebrow>Enterprise Governance</Eyebrow>
          <h1 className="font-serif text-3xl sm:text-4xl text-ivory font-light mt-1">
            Admin Control Dashboard
          </h1>
          <p className="text-xs text-ivory-muted mt-1">
            All metrics reflect live relational database records. Confirmed revenue counts webhook-verified payments only.
          </p>
        </div>
        <Link href="/admin/verifications" className="aestra-btn-primary">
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
        <StatCard label="Confirmed Revenue" value={formatCurrency(m.confirmedRevenue, "USD")} hint="Webhook-verified only" />
        <StatCard label="Pending Payments" value={m.pendingPayments} hint={`${m.openInquiries} new contact enquiries`} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 aestra-card p-6">
          <h2 className="font-serif text-2xl text-ivory mb-4">Professionals by Category</h2>
          <div className="h-72 w-full">
            {chartData.length === 0 ? (
              <p className="text-xs text-ivory-muted py-20 text-center">No professional records yet.</p>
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

        <div className="lg:col-span-5 aestra-card p-6 space-y-4">
          <h2 className="font-serif text-2xl text-ivory">Recent Audit Trail</h2>
          <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
            {data.recentAudit.length === 0 ? (
              <p className="text-xs text-ivory-muted">No audit events recorded yet.</p>
            ) : (
              data.recentAudit.map((log) => (
                <div key={String(log.id)} className="border-b border-border-subtle pb-2.5 text-xs">
                  <div className="flex justify-between gap-2">
                    <span className="text-gold-champagne font-medium">{String(log.action)}</span>
                    <span className="text-ivory-subtle tabular-nums">{formatDateTime(String(log.created_at))}</span>
                  </div>
                  <p className="text-ivory-muted mt-0.5">{String(log.actor_name || log.actor_email || "System")} · {String(log.entity_type)}</p>
                </div>
              ))
            )}
          </div>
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
