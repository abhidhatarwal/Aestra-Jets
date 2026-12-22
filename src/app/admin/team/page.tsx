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

  const byLevel = (lvl: number) => members.filter((m) => m.level === lvl);
  const ceo = byLevel(1)[0];
  const coo = byLevel(2)[0];
  const vpOps = byLevel(3)[0];
  const avpCompliance = members.find((m) => m.roleKey === "avp_compliance");
  const vpDirectReports = members.filter(
    (m) => m.level === 4 && m.roleKey !== "avp_compliance"
  );

  const renderNode = (m: Member | undefined, accent = false) => {
    if (!m) return null;
    const vacant = !m.email;
    return (
      <div
        className={`rounded-[2px] border p-5 min-w-[230px] ${
          accent
            ? "luxury-frame bg-emerald-dark border-gold-antique/60"
            : vacant
              ? "border-dashed border-border-subtle bg-forest-surface/60"
              : "aestra-card border-gold-antique/35"
        }`}
      >
        <div className="flex items-center justify-between gap-2 mb-2">
          <span className="text-[10px] uppercase tracking-[0.2em] text-gold-metallic font-semibold">
            Level {m.level}
          </span>
          <span className="text-[10px] uppercase tracking-[0.14em] text-ivory-subtle">
            {vacant ? "Vacant" : "Active"}
          </span>
        </div>
        <h3 className="font-serif text-2xl text-ivory">{m.title}</h3>
        <p className="text-xs text-ivory-muted mt-0.5">{m.department}</p>
        <p className="text-xs text-gold-champagne mt-2 truncate">
          {m.email || "No email assigned yet"}
        </p>
        {m.reportsTo && (
          <p className="text-[10px] text-ivory-subtle mt-2">Reports to: {m.reportsTo}</p>
        )}
        <div className="flex flex-wrap gap-1 mt-3">
          {m.permissions.slice(0, 4).map((p) => (
            <span
              key={p}
              className="px-1.5 py-0.5 text-[9px] uppercase tracking-[0.08em] bg-forest-deep border border-border-subtle text-ivory-muted rounded-[2px]"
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
          5-Level Organisation Structure
        </h1>
        <p className="text-xs text-ivory-muted mt-1">
          CEO → COO (max 1 active) → VP Ops & independent AVP Compliance → Department Heads → Public Marketplace Users.
        </p>
      </div>

      <GoldDivider />

      {loading ? (
        <div className="aestra-card p-10 text-sm text-ivory-muted">Loading organisation chart...</div>
      ) : (
        <div className="space-y-6">
          {/* Level 1: CEO */}
          <div className="flex flex-col items-center">
            <div className="w-full max-w-sm">{renderNode(ceo, true)}</div>
            <div className="w-px h-8 bg-gold-antique/45" />
          </div>

          {/* Level 2: COO */}
          <div className="flex flex-col items-center">
            <div className="w-full max-w-sm">{renderNode(coo)}</div>
            <div className="w-px h-8 bg-gold-antique/45" />
          </div>

          {/* Level 3: VP Ops + Independent AVP Compliance */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-8 space-y-5">
              <div className="flex flex-col items-center">
                <div className="w-full max-w-sm">{renderNode(vpOps)}</div>
                <div className="w-px h-8 bg-gold-antique/45" />
              </div>

              {/* Level 4 under VP Ops */}
              <div className="border-t border-gold-antique/35 pt-6">
                <p className="text-[10px] uppercase tracking-[0.2em] text-ivory-subtle text-center mb-4">
                  Departments Reporting to VP Ops
                </p>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {vpDirectReports.map((m) => (
                    <div key={m.roleKey}>{renderNode(m)}</div>
                  ))}
                </div>
              </div>
            </div>

            {/* Independent Compliance & Safety reporting directly to COO */}
            <div className="lg:col-span-4 border border-gold-antique/30 bg-forest-surface/50 p-5 rounded-[2px] space-y-3">
              <div className="flex items-center gap-2 text-gold-metallic text-[10px] uppercase tracking-[0.2em]">
                <ShieldCheck className="w-4 h-4" />
                Independent Safety Line → COO
              </div>
              {renderNode(avpCompliance)}
              <p className="text-[11px] text-ivory-subtle leading-relaxed">
                Reports directly to the COO to preserve independent oversight of licences, medicals, and operator AOC verification.
              </p>
            </div>
          </div>

          {/* Level 5: External Public Sign-Ups */}
          <div className="border-t border-border-subtle pt-8">
            <p className="text-[10px] uppercase tracking-[0.22em] text-gold-metallic mb-4">
              Level 5 — External Marketplace Accounts (Public Sign-Ups via /register)
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="aestra-card p-6 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <Building2 className="w-5 h-5 text-gold-metallic" />
                  <div>
                    <h3 className="font-serif text-xl text-ivory">Aviation Operators</h3>
                    <p className="text-xs text-ivory-muted">Owners, charter, corporate & VIP depts</p>
                  </div>
                </div>
                <span className="text-3xl font-light text-ivory tabular-nums">{counts.operators}</span>
              </div>
              <div className="aestra-card p-6 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <Users className="w-5 h-5 text-gold-metallic" />
                  <div>
                    <h3 className="font-serif text-xl text-ivory">Aviation Professionals</h3>
                    <p className="text-xs text-ivory-muted">Pilots, cabin crew & specialists</p>
                  </div>
                </div>
                <span className="text-3xl font-light text-ivory tabular-nums">{counts.professionals}</span>
              </div>
            </div>
          </div>

          {/* Permissions Matrix Table */}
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
                    <td className="p-4 text-ivory-subtle">{m.reportsTo || "Board / Owner"}</td>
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
