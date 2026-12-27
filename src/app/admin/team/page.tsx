"use client";

import { useState, useEffect, useCallback } from "react";
import { Eyebrow, GoldDivider } from "@/components/ui/brand-primitives";
import { formatPermissionLabel } from "@/lib/utils";
import {
  ShieldCheck,
  Users,
  Building2,
  ChevronDown,
  Award,
} from "lucide-react";
import { MemberProfileModal } from "@/components/admin/member-profile-modal";

interface Member {
  userId?: string | null;
  fullName: string;
  roleKey: string;
  title: string;
  level: number;
  department: string;
  reportsTo: string | null;
  permissions: string[];
}

interface AdvisorCard {
  userId: string;
  fullName: string;
  title: string;
  specialty: string;
  permissions: string[];
}

export default function AdminTeamPage() {
  const [members, setMembers] = useState<Member[]>([]);
  const [advisors, setAdvisors] = useState<AdvisorCard[]>([]);
  const [counts, setCounts] = useState({ professionals: 0, operators: 0 });
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [profileUserId, setProfileUserId] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const r = await fetch("/api/admin/team", { cache: "no-store" });
      const d = await r.json();
      if (!r.ok) {
        setError(d.error || "Access denied.");
      } else {
        setMembers(d.members || []);
        setAdvisors(d.advisors || []);
        setCounts(d.level5Counts || { professionals: 0, operators: 0 });
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const toggleExpand = (roleKey: string) => {
    setExpanded((prev) => ({ ...prev, [roleKey]: !prev[roleKey] }));
  };

  const ceo = members.find((m) => m.level === 1);
  const coo = members.find((m) => m.level === 2);
  const vpOps = members.find((m) => m.roleKey === "vp_ops");
  const vpCompliance = members.find((m) => m.roleKey === "vp_compliance");
  const vpDirectReports = members.filter(
    (m) => m.level === 4 && m.roleKey !== "vp_compliance"
  );

  const renderCard = (m: Member | undefined, accent = false, badge?: string) => {
    if (!m) return null;
    const isOpen = Boolean(expanded[m.roleKey]);
    return (
      <div
        className={`w-full min-w-0 rounded-[6px] border p-5 flex flex-col transition-all ${
          accent
            ? "luxury-frame bg-emerald-dark border-gold-antique/55"
            : "aestra-card border-gold-antique/30"
        }`}
      >
        <div className="min-w-0">
          <span className="inline-block text-[10px] uppercase tracking-[0.2em] text-gold-metallic font-semibold mb-2">
            Level {m.level}
          </span>
          {m.userId ? (
            <button
              type="button"
              onClick={() => setProfileUserId(m.userId || null)}
              className="block text-left group"
              title={`View ${m.title}'s profile`}
            >
              <h3 className="font-serif text-2xl text-ivory group-hover:text-gold-champagne transition-colors leading-snug">
                {m.title}
              </h3>
            </button>
          ) : (
            <h3 className="font-serif text-2xl text-ivory leading-snug">{m.title}</h3>
          )}
          <p className="text-xs text-ivory-muted mt-0.5">{m.department}</p>
          {m.reportsTo && (
            <p className="text-[10px] text-ivory-subtle mt-2">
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

        <div className="mt-4 pt-3 border-t border-border-subtle/70">
          <button
            type="button"
            onClick={() => toggleExpand(m.roleKey)}
            className="w-full flex items-center justify-between gap-2 text-[10px] uppercase tracking-[0.16em] text-gold-champagne hover:text-ivory transition-colors"
            aria-expanded={isOpen}
          >
            <span>Roles &amp; Permissions ({m.permissions.length})</span>
            <ChevronDown
              className={`w-3.5 h-3.5 shrink-0 transition-transform duration-200 ${
                isOpen ? "rotate-180" : ""
              }`}
            />
          </button>

          {isOpen && (
            <div className="flex flex-wrap gap-1.5 mt-3">
              {m.permissions.map((p) => (
                <span
                  key={p}
                  className="px-2 py-1 text-[10px] uppercase tracking-[0.08em] bg-forest-deep border border-gold-antique/30 text-ivory rounded-[2px]"
                >
                  {formatPermissionLabel(p)}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-8">
      <div>
        <Eyebrow>Governance &amp; Reporting Lines</Eyebrow>
        <h1 className="font-serif text-3xl sm:text-4xl text-ivory font-light mt-1">
          Organisation Structure
        </h1>
      </div>

      <GoldDivider />

      {error ? (
        <div className="aestra-card p-8 text-sm text-red-200 border-red-800/50">{error}</div>
      ) : loading ? (
        <div className="aestra-card p-10 text-sm text-ivory-muted">Loading organisation chart...</div>
      ) : (
        <div className="bg-forest-surface/40 border border-border-subtle rounded-[6px] p-5 sm:p-8">
          {/* LEVEL 1: CEO + Dashed Advisory Board line */}
          <div className="flex flex-col items-center">
            <div className="w-full max-w-4xl grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
              <div className="hidden lg:block lg:col-span-3" />
              <div className="lg:col-span-6 w-full">{renderCard(ceo, true)}</div>
              <div className="lg:col-span-3 flex items-center gap-0">
                {advisors.length > 0 && (
                  <>
                    <div className="hidden lg:block w-6 border-t border-dashed border-gold-antique/55 shrink-0" />
                    <div className="w-full border border-dashed border-gold-antique/45 bg-forest-deep/65 rounded-[2px] p-4 space-y-2.5">
                      <p className="text-[10px] uppercase tracking-[0.18em] text-gold-metallic flex items-center gap-1.5">
                        <Award className="w-3.5 h-3.5 shrink-0" />
                        Advisory Board
                      </p>
                      <div className="space-y-2">
                        {advisors.map((a) => (
                          <button
                            key={a.userId}
                            type="button"
                            onClick={() => setProfileUserId(a.userId)}
                            className="w-full text-left border border-border-subtle/80 bg-emerald-dark/70 hover:border-gold-antique/50 p-2.5 rounded-[2px] transition-colors"
                          >
                            <p className="text-xs font-medium text-ivory truncate">{a.fullName}</p>
                            <p className="text-[10px] text-gold-champagne truncate">{a.title}</p>
                            <p className="text-[10px] text-ivory-subtle truncate">{a.specialty}</p>
                          </button>
                        ))}
                      </div>
                      <p className="text-[9px] uppercase tracking-[0.12em] text-ivory-subtle">
                        Non-Executive · Dotted Line → CEO
                      </p>
                    </div>
                  </>
                )}
              </div>
            </div>
            <div className="w-px h-7 bg-gold-antique/50" />
          </div>

          {/* LEVEL 2: COO */}
          <div className="flex flex-col items-center">
            <div className="w-full max-w-md">{renderCard(coo)}</div>
            <div className="w-px h-7 bg-gold-antique/50" />
          </div>

          {/* Connector bar splitting COO -> VP Ops (left) & VP Compliance (right) */}
          <div className="hidden md:block max-w-3xl mx-auto px-[25%]">
            <div className="h-px w-full bg-gold-antique/50" />
            <div className="flex justify-between">
              <div className="w-px h-6 bg-gold-antique/50" />
              <div className="w-px h-6 bg-gold-antique/50" />
            </div>
          </div>

          {/* LEVEL 3: VP Ops + Independent VP Compliance */}
          <div className="max-w-3xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
            <div>{renderCard(vpOps)}</div>
            <div>{renderCard(vpCompliance, false, "Independent Safety Line → COO")}</div>
          </div>

          {/* Stem down from VP Ops to Level 4 departments */}
          <div className="flex flex-col items-center">
            <div className="hidden md:grid max-w-3xl w-full grid-cols-2 gap-6">
              <div className="flex justify-center">
                <div className="w-px h-7 bg-gold-antique/50" />
              </div>
              <div />
            </div>
            <div className="md:hidden w-px h-7 bg-gold-antique/50" />
          </div>

          {/* Level 4 departments under VP Ops */}
          <div className="border-t border-gold-antique/45 pt-6">
            <p className="text-[10px] uppercase tracking-[0.22em] text-ivory-subtle text-center mb-5">
              Departments Reporting to VP Ops
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5 items-start">
              {vpDirectReports.map((m) => (
                <div key={m.roleKey} className="min-w-0">
                  {renderCard(m)}
                </div>
              ))}
            </div>
          </div>

          {/* Level 5: External Marketplace Sign-Ups */}
          <div className="mt-10 pt-8 border-t border-border-subtle">
            <p className="text-[10px] uppercase tracking-[0.22em] text-gold-metallic text-center mb-5">
              Level 5: External Marketplace Accounts
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div className="aestra-card p-6 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3 min-w-0">
                  <Building2 className="w-5 h-5 text-gold-metallic shrink-0" />
                  <div className="min-w-0">
                    <h3 className="font-serif text-xl text-ivory">Aviation Operators</h3>
                    <p className="text-xs text-ivory-muted">Owners, charter, corporate &amp; VIP depts</p>
                  </div>
                </div>
                <span className="text-3xl font-light text-ivory tabular-nums shrink-0">{counts.operators}</span>
              </div>
              <div className="aestra-card p-6 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3 min-w-0">
                  <Users className="w-5 h-5 text-gold-metallic shrink-0" />
                  <div className="min-w-0">
                    <h3 className="font-serif text-xl text-ivory">Aviation Professionals</h3>
                    <p className="text-xs text-ivory-muted">Pilots, cabin crew &amp; specialists</p>
                  </div>
                </div>
                <span className="text-3xl font-light text-ivory tabular-nums shrink-0">{counts.professionals}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      <MemberProfileModal
        userId={profileUserId}
        onClose={() => setProfileUserId(null)}
      />
    </div>
  );
}
