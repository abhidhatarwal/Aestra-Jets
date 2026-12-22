"use client";

import { useState, useEffect } from "react";
import { Eyebrow, GoldDivider } from "@/components/ui/brand-primitives";
import { ShieldCheck, Users, Building2, User } from "lucide-react";

interface Member {
  email: string | null;
  fullName: string;
  roleKey: string;
  title: string;
  level: number;
  department: string;
  reportsTo: string | null;
  permissions: string[];
}

export default function AdminTeamPage() {
  const [members, setMembers] = useState<Member[]>([]);
  const [counts, setCounts] = useState({ professionals: 0, operators: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/admin/team")
      .then((r) => r.json())
      .then((d) => {
        setMembers(d.members || []);
        setCounts(d.level5Counts || { professionals: 0, operators: 0 });
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const ceo = members.find((m) => m.level === 1);
  const coo = members.find((m) => m.level === 2);
  const vpOps = members.find((m) => m.level === 3);
  const avpCompliance = members.find((m) => m.roleKey === "avp_compliance");
  const vpDirectReports = members.filter(
    (m) => m.level === 4 && m.roleKey !== "avp_compliance"
  );

  const renderCard = (m: Member | undefined, accent = false, badge?: string) => {
    if (!m) return null;
    const vacant = !m.email;
    return (
      <div
        className={`w-full min-w-0 h-full rounded-[2px] border p-5 flex flex-col justify-between ${
          accent
            ? "luxury-frame bg-emerald-dark border-gold-antique/60"
            : vacant
              ? "border-dashed border-border-subtle bg-forest-surface/60"
              : "aestra-card border-gold-antique/35"
        }`}
      >
        <div className="min-w-0">
          <div className="flex items-center justify-between gap-2 mb-2">
            <span className="text-[10px] uppercase tracking-[0.2em] text-gold-metallic font-semibold whitespace-nowrap">
              Level {m.level}
            </span>
            <span
              className={`text-[10px] uppercase tracking-[0.14em] whitespace-nowrap ${
                vacant ? "text-ivory-subtle" : "text-gold-champagne/90"
              }`}
            >
              {vacant ? "Vacant" : "Active"}
            </span>
          </div>
          <h3 className="font-serif text-2xl text-ivory leading-snug">{m.title}</h3>
          <p className="text-xs text-ivory-muted mt-0.5">{m.department}</p>
          <p className="text-xs text-gold-champagne mt-2.5 break-all">
            {m.email || "No email assigned yet"}
          </p>
          {m.reportsTo && (
            <p className="text-[10px] text-ivory-subtle mt-1.5 break-all">
              Reports to: {m.reportsTo}
            </p>
          )}
          {badge && (
            <p className="mt-2 inline-flex items-center gap-1.5 text-[10px] uppercase tracking-[0.14em] text-gold-metallic">
              <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
              {badge}
            </p>
          )}
        </div>

        <div className="flex flex-wrap gap-1.5 mt-4 pt-3 border-t border-border-subtle/70">
          {m.permissions.slice(0, 4).map((p) => (
            <span
              key={p}
              className="px-2 py-0.5 text-[9px] uppercase tracking-[0.08em] bg-forest-deep border border-border-subtle text-ivory-muted rounded-[2px] whitespace-nowrap"
            >
              {p}
            </span>
          ))}
          {m.permissions.length > 4 && (
            <span className="px-1.5 py-0.5 text-[9px] text-gold-metallic">
              +{m.permissions.length - 4} more
            </span>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-8">
      <div>
        <Eyebrow>Governance & Access Control</Eyebrow>
        <h1 className="font-serif text-3xl sm:text-4xl text-ivory font-light mt-1">
          Organisation Structure
        </h1>
      </div>

      <GoldDivider />

      {loading ? (
        <div className="aestra-card p-10 text-sm text-ivory-muted">Loading organisation chart...</div>
      ) : (
        <div className="space-y-10">
          {/* Clean, non-overlapping responsive tree chart */}
          <div className="bg-forest-surface/40 border border-border-subtle rounded-[2px] p-5 sm:p-8">
            {/* LEVEL 1: CEO */}
            <div className="flex flex-col items-center">
              <div className="w-full max-w-md">{renderCard(ceo, true)}</div>
              <div className="w-px h-7 bg-gold-antique/50" />
            </div>

            {/* LEVEL 2: COO */}
            <div className="flex flex-col items-center">
              <div className="w-full max-w-md">{renderCard(coo)}</div>
              <div className="w-px h-7 bg-gold-antique/50" />
            </div>

            {/* Connector bar splitting COO -> VP Ops (left) and AVP Compliance (right) */}
            <div className="hidden md:block max-w-3xl mx-auto px-[25%]">
              <div className="h-px w-full bg-gold-antique/50" />
              <div className="flex justify-between">
                <div className="w-px h-6 bg-gold-antique/50" />
                <div className="w-px h-6 bg-gold-antique/50" />
              </div>
            </div>

            {/* LEVEL 3 + Independent Compliance Line (balanced 2-column row — zero overlap) */}
            <div className="max-w-3xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
              <div className="flex flex-col items-center">
                {renderCard(vpOps)}
              </div>
              <div className="flex flex-col items-center">
                {renderCard(avpCompliance, false, "Independent Safety Line → COO")}
              </div>
            </div>

            {/* Stem down from VP Ops to Level 4 departments */}
            <div className="flex flex-col items-center mt-0">
              <div className="hidden md:grid max-w-3xl w-full grid-cols-2 gap-6">
                <div className="flex justify-center">
                  <div className="w-px h-7 bg-gold-antique/50" />
                </div>
                <div />
              </div>
              <div className="md:hidden w-px h-7 bg-gold-antique/50" />
            </div>

            {/* Horizontal distribution bar for the 3 Level-4 departments under VP Ops */}
            <div className="border-t border-gold-antique/45 pt-6">
              <p className="text-[10px] uppercase tracking-[0.22em] text-ivory-subtle text-center mb-5">
                Departments Reporting to VP Ops
              </p>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5 items-stretch">
                {vpDirectReports.map((m) => (
                  <div key={m.roleKey} className="min-w-0 flex">
                    {renderCard(m)}
                  </div>
                ))}
              </div>
            </div>

            {/* Level 5: External Marketplace Sign-Ups */}
            <div className="mt-10 pt-8 border-t border-border-subtle">
              <p className="text-[10px] uppercase tracking-[0.22em] text-gold-metallic text-center mb-5">
                Level 5 — External Marketplace Accounts
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div className="aestra-card p-6 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3 min-w-0">
                    <Building2 className="w-5 h-5 text-gold-metallic shrink-0" />
                    <div className="min-w-0">
                      <h3 className="font-serif text-xl text-ivory">Aviation Operators</h3>
                      <p className="text-xs text-ivory-muted">Owners, charter, corporate & VIP depts</p>
                    </div>
                  </div>
                  <span className="text-3xl font-light text-ivory tabular-nums shrink-0">{counts.operators}</span>
                </div>
                <div className="aestra-card p-6 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3 min-w-0">
                    <Users className="w-5 h-5 text-gold-metallic shrink-0" />
                    <div className="min-w-0">
                      <h3 className="font-serif text-xl text-ivory">Aviation Professionals</h3>
                      <p className="text-xs text-ivory-muted">Pilots, cabin crew & specialists</p>
                    </div>
                  </div>
                  <span className="text-3xl font-light text-ivory tabular-nums shrink-0">{counts.professionals}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Clean Executive Accounts Directory Table */}
          <div className="aestra-card overflow-x-auto">
            <div className="p-5 border-b border-border-subtle flex items-center gap-2 font-serif text-xl text-ivory">
              <User className="w-4 h-4 text-gold-metallic" /> Executive Accounts Directory
            </div>
            <table className="w-full text-left text-xs min-w-[680px]">
              <thead className="border-b border-border-subtle uppercase tracking-[0.16em] text-ivory-muted">
                <tr>
                  <th className="p-4">Level</th>
                  <th className="p-4">Title</th>
                  <th className="p-4">Department</th>
                  <th className="p-4">Email</th>
                  <th className="p-4">Reports To</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-subtle">
                {members.map((m) => (
                  <tr key={m.roleKey}>
                    <td className="p-4 text-gold-champagne tabular-nums">L{m.level}</td>
                    <td className="p-4 text-ivory font-medium">{m.title}</td>
                    <td className="p-4 text-ivory-muted">{m.department}</td>
                    <td className="p-4 text-ivory">{m.email || "— Vacant —"}</td>
                    <td className="p-4 text-ivory-subtle">{m.reportsTo || "Executive Owner"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
