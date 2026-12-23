"use client";

import { useState, useEffect, useCallback } from "react";
import { Eyebrow, GoldDivider } from "@/components/ui/brand-primitives";
import { formatPermissionLabel } from "@/lib/utils";
import {
  ShieldCheck,
  Users,
  Building2,
  User,
  ChevronDown,
  KeyRound,
  Copy,
  Check,
  X,
  Mail,
  Award,
} from "lucide-react";
import {
  EmailComposerModal,
  type EmailComposerTarget,
} from "@/components/admin/email-composer-modal";
import { MemberProfileModal } from "@/components/admin/member-profile-modal";

interface Member {
  userId?: string | null;
  email: string | null;
  fullName: string;
  roleKey: string;
  title: string;
  level: number;
  department: string;
  reportsTo: string | null;
  permissions: string[];
  hasAccount?: boolean;
  mustChangePassword?: boolean;
  onboardingCompleted?: boolean;
}

interface IssuedCredentials {
  title: string;
  email: string;
  tempPassword: string;
}

interface AdvisorCard {
  userId: string;
  email: string;
  fullName: string;
  title: string;
  specialty: string;
  permissions: string[];
}

export default function AdminTeamPage() {
  const [members, setMembers] = useState<Member[]>([]);
  const [advisors, setAdvisors] = useState<AdvisorCard[]>([]);
  const [counts, setCounts] = useState({ professionals: 0, operators: 0 });
  const [canManageTeam, setCanManageTeam] = useState(false);
  const [canSendEmail, setCanSendEmail] = useState(false);
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Provision / reset onboarding modal state
  const [activeSeat, setActiveSeat] = useState<Member | null>(null);
  const [formEmail, setFormEmail] = useState("");
  const [formName, setFormName] = useState("");
  const [formTempPwd, setFormTempPwd] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [modalErr, setModalErr] = useState("");
  const [issued, setIssued] = useState<IssuedCredentials | null>(null);
  const [copied, setCopied] = useState(false);
  const [emailOpen, setEmailOpen] = useState(false);
  const [emailTarget, setEmailTarget] = useState<EmailComposerTarget | null>(null);
  const [mailMsg, setMailMsg] = useState("");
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
        setCanManageTeam(Boolean(d.canManageTeam));
        setCanSendEmail(Boolean(d.canSendEmail));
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

  function openProvisionModal(m: Member) {
    setActiveSeat(m);
    setFormEmail(m.email || "");
    setFormName(m.fullName && m.fullName !== m.title ? m.fullName : "");
    setFormTempPwd("");
    setModalErr("");
    setIssued(null);
    setCopied(false);
  }

  async function handleProvision(e: React.FormEvent) {
    e.preventDefault();
    if (!activeSeat) return;
    setSubmitting(true);
    setModalErr("");
    try {
      const res = await fetch("/api/admin/team", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          roleKey: activeSeat.roleKey,
          email: formEmail,
          fullName: formName || undefined,
          tempPassword: formTempPwd.trim() || undefined,
        }),
      });
      const out = await res.json();
      if (!res.ok) throw new Error(out.error || "Unable to issue temporary credentials.");
      setIssued(out.credentials);
      await load();
    } catch (err) {
      setModalErr(err instanceof Error ? err.message : "Operation failed.");
    } finally {
      setSubmitting(false);
    }
  }

  async function copyCredentials() {
    if (!issued) return;
    const text = `Aestra Jets (${issued.title})\nEmail: ${issued.email}\nTemporary Password: ${issued.tempPassword}\nLogin: https://www.aestrajets.com/login\n(You will be asked to create your own password and complete your profile on first login.)`;
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  }

  const ceo = members.find((m) => m.level === 1);
  const coo = members.find((m) => m.level === 2);
  const vpOps = members.find((m) => m.roleKey === "vp_ops");
  const vpCompliance = members.find((m) => m.roleKey === "vp_compliance");
  const vpDirectReports = members.filter(
    (m) => m.level === 4 && m.roleKey !== "vp_compliance"
  );

  const renderCard = (m: Member | undefined, accent = false, badge?: string) => {
    if (!m) return null;
    const vacant = !m.email;
    const isOpen = Boolean(expanded[m.roleKey]);
    return (
      <div
        className={`w-full min-w-0 rounded-[2px] border p-5 flex flex-col transition-all ${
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
                vacant
                  ? "text-ivory-subtle"
                  : m.mustChangePassword
                    ? "text-amber-300"
                    : "text-gold-champagne/90"
              }`}
            >
              {vacant ? "Vacant" : m.mustChangePassword ? "Setup Pending" : "Active"}
            </span>
          </div>
          {m.userId ? (
            <button
              type="button"
              onClick={() => setProfileUserId(m.userId || null)}
              className="text-left group"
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
          <div className="flex flex-wrap gap-2 mt-3">
            {canManageTeam && (
              <button
                type="button"
                onClick={() => openProvisionModal(m)}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[10px] uppercase tracking-[0.12em] border border-gold-antique/40 text-gold-champagne hover:bg-gold-antique/15 rounded-[2px] transition-colors"
              >
                <KeyRound className="w-3 h-3 shrink-0" />
                {vacant ? "Assign & Set Temp Password" : "Reset Onboarding"}
              </button>
            )}
            {canSendEmail && m.email && (
              <button
                type="button"
                onClick={() => {
                  setEmailTarget({
                    to: m.email || "",
                    recipientLabel: m.title,
                  });
                  setEmailOpen(true);
                }}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[10px] uppercase tracking-[0.12em] border border-border-subtle text-ivory-muted hover:text-gold-champagne hover:border-gold-antique/45 rounded-[2px] transition-colors"
              >
                <Mail className="w-3 h-3 shrink-0" />
                Email
              </button>
            )}
          </div>
        </div>

        {/* Interactive Dropdown revealing ALL roles/permissions */}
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
        <Eyebrow>Governance & Access Control</Eyebrow>
        <h1 className="font-serif text-3xl sm:text-4xl text-ivory font-light mt-1">
          Organisation Structure
        </h1>
      </div>

      <GoldDivider />

      {mailMsg && (
        <p className="text-xs text-gold-champagne border border-gold-antique/40 bg-gold-antique/10 px-4 py-2 rounded-[2px]">
          {mailMsg}
        </p>
      )}

      {error ? (
        <div className="aestra-card p-8 text-sm text-red-200 border-red-800/50">{error}</div>
      ) : loading ? (
        <div className="aestra-card p-10 text-sm text-ivory-muted">Loading organisation chart...</div>
      ) : (
        <div className="space-y-10">
          <div className="bg-forest-surface/40 border border-border-subtle rounded-[2px] p-5 sm:p-8">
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

          {/* Executive Accounts Directory Table */}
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
                  <th className="p-4">Status</th>
                  <th className="p-4">Reports To</th>
                  {canSendEmail && <th className="p-4 text-right">Mail</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-border-subtle">
                {members.map((m) => (
                  <tr key={m.roleKey}>
                    <td className="p-4 text-gold-champagne tabular-nums">L{m.level}</td>
                    <td className="p-4 text-ivory font-medium">
                      {m.userId ? (
                        <button
                          type="button"
                          onClick={() => setProfileUserId(m.userId || null)}
                          className="hover:text-gold-champagne hover:underline text-left transition-colors"
                        >
                          {m.title}
                        </button>
                      ) : (
                        m.title
                      )}
                    </td>
                    <td className="p-4 text-ivory-muted">{m.department}</td>
                    <td className="p-4 text-ivory">{m.email || "— Vacant —"}</td>
                    <td className="p-4">
                      {!m.email ? (
                        <span className="text-ivory-subtle">Vacant</span>
                      ) : m.mustChangePassword ? (
                        <span className="text-amber-300">Setup Pending</span>
                      ) : (
                        <span className="text-gold-champagne">Onboarded</span>
                      )}
                    </td>
                    <td className="p-4 text-ivory-subtle">{m.reportsTo || "Executive Owner"}</td>
                    {canSendEmail && (
                      <td className="p-4 text-right">
                        {m.email ? (
                          <button
                            type="button"
                            onClick={() => {
                              setEmailTarget({ to: m.email || "", recipientLabel: m.title });
                              setEmailOpen(true);
                            }}
                            title={`Email ${m.title}`}
                            className="p-1.5 border border-border-subtle rounded-[2px] text-ivory-muted hover:text-gold-champagne hover:border-gold-antique/50 transition-colors"
                          >
                            <Mail className="w-3.5 h-3.5" />
                          </button>
                        ) : (
                          <span className="text-ivory-subtle">—</span>
                        )}
                      </td>
                    )}
                  </tr>
                ))}
                {advisors.map((a) => (
                  <tr key={a.userId}>
                    <td className="p-4 text-gold-metallic">ADV</td>
                    <td className="p-4 text-ivory font-medium">
                      <button
                        type="button"
                        onClick={() => setProfileUserId(a.userId)}
                        className="hover:text-gold-champagne hover:underline text-left transition-colors"
                      >
                        {a.title} ({a.fullName})
                      </button>
                    </td>
                    <td className="p-4 text-ivory-muted">Advisory Board · {a.specialty}</td>
                    <td className="p-4 text-ivory">{a.email}</td>
                    <td className="p-4"><span className="text-gold-champagne">Advisory</span></td>
                    <td className="p-4 text-ivory-subtle">ceo@aestrajets.com (dotted)</td>
                    {canSendEmail && (
                      <td className="p-4 text-right">
                        <button
                          type="button"
                          onClick={() => {
                            setEmailTarget({ to: a.email, recipientLabel: a.fullName });
                            setEmailOpen(true);
                          }}
                          title={`Email ${a.fullName}`}
                          className="p-1.5 border border-border-subtle rounded-[2px] text-ivory-muted hover:text-gold-champagne hover:border-gold-antique/50 transition-colors"
                        >
                          <Mail className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeSeat && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75">
          <div className="w-full max-w-md luxury-frame bg-emerald-dark p-6 sm:p-8 relative space-y-5">
            <button
              type="button"
              onClick={() => setActiveSeat(null)}
              aria-label="Close"
              className="absolute top-4 right-4 h-8 w-8 flex items-center justify-center rounded-full border border-border-subtle text-ivory-muted hover:text-gold-champagne"
            >
              <X className="w-4 h-4" />
            </button>

            <div>
              <p className="text-[10px] uppercase tracking-[0.2em] text-gold-metallic">
                Level {activeSeat.level} · {activeSeat.department}
              </p>
              <h2 className="font-serif text-2xl text-ivory mt-1">{activeSeat.title}</h2>
            </div>

            {issued ? (
              <div className="space-y-4">
                <div className="border border-gold-antique/50 bg-forest-deep p-4 rounded-[2px] space-y-2 text-xs">
                  <p className="text-[10px] uppercase tracking-[0.16em] text-gold-metallic">
                    One-Time Onboarding Credentials
                  </p>
                  <p className="text-ivory">
                    <span className="text-ivory-subtle">Email:</span>{" "}
                    <span className="text-gold-champagne">{issued.email}</span>
                  </p>
                  <p className="text-ivory">
                    <span className="text-ivory-subtle">Temporary Password:</span>{" "}
                    <code className="text-gold-champagne font-mono bg-forest-rich px-1.5 py-0.5 rounded-[2px]">
                      {issued.tempPassword}
                    </code>
                  </p>
                  <p className="text-[11px] text-ivory-muted pt-1 leading-relaxed">
                    Share these securely. On first login, they will be forced to create their own password and complete their profile.
                  </p>
                </div>
                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={copyCredentials}
                    className="aestra-btn-primary flex-1 inline-flex items-center justify-center gap-2"
                  >
                    {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                    {copied ? "Copied" : "Copy Credentials"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveSeat(null)}
                    className="aestra-btn-secondary"
                  >
                    Done
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleProvision} className="space-y-4">
                <div>
                  <label className="aestra-label">Executive Email *</label>
                  <input
                    type="email"
                    required
                    className="aestra-input"
                    value={formEmail}
                    onChange={(e) => setFormEmail(e.target.value)}
                    placeholder="name@aestrajets.com"
                  />
                </div>
                <div>
                  <label className="aestra-label">Display Name (optional)</label>
                  <input
                    type="text"
                    className="aestra-input"
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    placeholder="Updated by member on first login"
                  />
                </div>
                <div>
                  <label className="aestra-label">Preset Temporary Password (optional)</label>
                  <input
                    type="text"
                    minLength={10}
                    className="aestra-input font-mono text-xs"
                    value={formTempPwd}
                    onChange={(e) => setFormTempPwd(e.target.value)}
                    placeholder="Leave blank to auto-generate securely"
                  />
                </div>

                {modalErr && (
                  <p className="text-xs text-red-200 border border-red-800/60 bg-red-950/50 px-3 py-2 rounded-[2px]">
                    {modalErr}
                  </p>
                )}

                <button type="submit" disabled={submitting} className="aestra-btn-primary w-full">
                  {submitting ? "Issuing Credentials..." : "Issue Temporary Password"}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
      <EmailComposerModal
        open={emailOpen}
        target={emailTarget}
        onClose={() => setEmailOpen(false)}
        onSent={(summary) => setMailMsg(summary)}
      />

      <MemberProfileModal
        userId={profileUserId}
        onClose={() => setProfileUserId(null)}
        onEmail={(email, fullName) => {
          setEmailTarget({ to: email, recipientLabel: fullName });
          setEmailOpen(true);
        }}
      />
    </div>
  );
}
