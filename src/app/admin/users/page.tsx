"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { StatusBadge } from "@/components/ui/brand-primitives";
import { formatDate } from "@/lib/utils";
import {
  Award,
  Mail,
  KeyRound,
  User,
  Copy,
  Check,
  X,
} from "lucide-react";
import {
  EmailComposerModal,
  type EmailComposerTarget,
} from "@/components/admin/email-composer-modal";
import { MemberProfileModal } from "@/components/admin/member-profile-modal";

interface TeamMember {
  userId?: string | null;
  email: string | null;
  fullName: string;
  roleKey: string;
  title: string;
  level: number;
  department: string;
  reportsTo: string | null;
  permissions: string[];
  mustChangePassword?: boolean;
  onboardingCompleted?: boolean;
}

interface AdvisorEntry {
  userId: string;
  email: string;
  fullName: string;
  title: string;
  specialty: string;
}

interface IssuedCredentials {
  title: string;
  email: string;
  tempPassword: string;
}

export default function AdminUsersPage() {
  const [users, setUsers] = useState<Array<Record<string, unknown>>>([]);
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([]);
  const [advisors, setAdvisors] = useState<AdvisorEntry[]>([]);
  const [canManageTeam, setCanManageTeam] = useState(false);
  const [isCeo, setIsCeo] = useState(false);
  const [canManageUsers, setCanManageUsers] = useState(false);
  const [canSendEmail, setCanSendEmail] = useState(false);
  const [myEmail, setMyEmail] = useState("fly@aestrajets.com");
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<"all" | "executive" | "operator" | "professional" | "suspended">("all");
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const [emailTarget, setEmailTarget] = useState<EmailComposerTarget | null>(null);
  const [emailOpen, setEmailOpen] = useState(false);
  const [profileUserId, setProfileUserId] = useState<string | null>(null);

  // Onboarding / temporary credentials modal (moved from Org Chart)
  const [activeSeat, setActiveSeat] = useState<TeamMember | null>(null);
  const [formEmail, setFormEmail] = useState("");
  const [formName, setFormName] = useState("");
  const [formTempPwd, setFormTempPwd] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [modalErr, setModalErr] = useState("");
  const [issued, setIssued] = useState<IssuedCredentials | null>(null);
  const [copied, setCopied] = useState(false);

  const load = useCallback(async () => {
    const [res, meRes, teamRes] = await Promise.all([
      fetch("/api/admin/users"),
      fetch("/api/auth/me", { cache: "no-store" }),
      fetch("/api/admin/team", { cache: "no-store" }),
    ]);
    const d = await res.json();
    const meData = await meRes.json();
    const teamData = await teamRes.json().catch(() => ({}));
    const u = meData?.user;
    setUsers(d.users || []);
    setTeamMembers(teamData.members || []);
    setAdvisors(teamData.advisors || []);
    setCanManageTeam(Boolean(teamData.canManageTeam));
    const ceo = Boolean(u?.roles?.includes("super_admin") || u?.hierarchyLevel === 1);
    const manage = ceo || Boolean(u?.permissions?.includes("users.manage"));
    const sendMail =
      Boolean(u) &&
      !u.isAdvisor &&
      (ceo || u.hierarchyLevel === 2 || u.hierarchyLevel === 3);
    setIsCeo(ceo);
    setCanManageUsers(manage);
    setCanSendEmail(sendMail);
    if (u?.email && String(u.email).endsWith("@aestrajets.com")) {
      setMyEmail(String(u.email));
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function setStatus(userId: string, status: string) {
    setMsg("");
    setErr("");
    const res = await fetch("/api/admin/users", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId, status }),
    });
    const out = await res.json();
    if (!res.ok) setErr(out.error);
    else {
      setMsg(`User status updated to ${status}.`);
      load();
    }
  }

  function openEmail(target?: EmailComposerTarget) {
    setEmailTarget({ defaultFrom: myEmail, ...(target || {}) });
    setEmailOpen(true);
  }

  function openProvisionModal(m: TeamMember) {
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
    } catch (error) {
      setModalErr(error instanceof Error ? error.message : "Operation failed.");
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

  const filtered = users.filter((u) => {
    const slugs = String(u.role_slugs || "").toLowerCase();
    const status = String(u.status || "").toLowerCase();
    if (filter === "executive" && !slugs.includes("super_admin") && !slugs.includes("admin_staff")) return false;
    if (filter === "operator" && !slugs.includes("operator")) return false;
    if (filter === "professional" && !slugs.includes("professional")) return false;
    if (filter === "suspended" && status === "active") return false;
    return `${u.full_name} ${u.email} ${u.role_slugs}`.toLowerCase().includes(query.toLowerCase());
  });

  const filteredExecs = teamMembers.filter((m) =>
    `${m.title} ${m.department} ${m.email || ""} ${m.fullName}`
      .toLowerCase()
      .includes(query.toLowerCase())
  );
  const filteredAdvisors = advisors.filter((a) =>
    `${a.title} ${a.fullName} ${a.email} ${a.specialty}`
      .toLowerCase()
      .includes(query.toLowerCase())
  );

  const execCount = users.filter((u) => {
    const s = String(u.role_slugs || "").toLowerCase();
    return s.includes("super_admin") || s.includes("admin_staff");
  }).length;
  const opCount = users.filter((u) => String(u.role_slugs || "").toLowerCase().includes("operator")).length;
  const crewCount = users.filter((u) => String(u.role_slugs || "").toLowerCase().includes("professional")).length;
  const suspendedCount = users.filter((u) => String(u.status || "").toLowerCase() !== "active").length;

  const FILTER_PILLS: Array<{ key: typeof filter; label: string; count: number }> = [
    { key: "all", label: "All Users", count: users.length },
    { key: "executive", label: "Executive Team", count: execCount },
    { key: "operator", label: "Operators", count: opCount },
    { key: "professional", label: "Crew", count: crewCount },
    { key: "suspended", label: "Suspended / Inactive", count: suspendedCount },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <h1 className="font-serif text-3xl text-ivory whitespace-nowrap">User Management</h1>
        <div className="flex flex-wrap sm:flex-nowrap items-center gap-2.5 w-full lg:w-auto">
          <input
            className="aestra-input !w-full sm:!w-60 h-10 !py-0 text-sm"
            placeholder="Search users or roles..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          {canSendEmail && (
            <button
              type="button"
              onClick={() => openEmail()}
              className="aestra-btn-secondary h-10 !py-0 !px-4 shrink-0 whitespace-nowrap"
            >
              <Mail className="w-4 h-4 shrink-0" />
              Send Email
            </button>
          )}
          {isCeo && (
            <Link
              href="/admin/users/advisors"
              className="aestra-btn-primary h-10 !py-0 !px-4 shrink-0 whitespace-nowrap"
            >
              <Award className="w-4 h-4 shrink-0" />
              Advisory Board
            </Link>
          )}
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {FILTER_PILLS.map((p) => (
          <button
            key={p.key}
            type="button"
            onClick={() => setFilter(p.key)}
            className={`px-3 py-1.5 text-xs font-medium rounded-[4px] border transition-colors inline-flex items-center gap-1.5 ${
              filter === p.key
                ? "border-gold-antique/60 bg-gold-antique/12 text-gold-champagne"
                : "border-ivory/[0.09] text-ivory-muted hover:text-ivory"
            }`}
          >
            <span>{p.label}</span>
            <span className="text-[11px] tabular-nums opacity-70">{p.count}</span>
          </button>
        ))}
      </div>

      {msg && (
        <p className="text-xs text-gold-champagne border border-gold-antique/40 bg-gold-antique/10 px-4 py-2 rounded-[2px]">
          {msg}
        </p>
      )}
      {err && (
        <p className="text-xs text-red-200 border border-red-800/60 bg-red-950/50 px-4 py-2 rounded-[2px]">
          {err}
        </p>
      )}

      {/* Executive & Advisory Accounts Directory (emails, onboarding credentials, account status) */}
      {(filter === "all" || filter === "executive") && (filteredExecs.length > 0 || filteredAdvisors.length > 0) && (
        <div className="aestra-card overflow-x-auto">
          <div className="p-5 border-b border-border-subtle flex items-center gap-2 font-serif text-xl text-ivory">
            <User className="w-4 h-4 text-gold-metallic" /> Executive Accounts Directory
          </div>
          <table className="w-full text-left text-xs min-w-[780px]">
            <thead className="border-b border-border-subtle uppercase tracking-[0.16em] text-ivory-muted">
              <tr>
                <th className="p-4">Level</th>
                <th className="p-4">Title</th>
                <th className="p-4">Department</th>
                <th className="p-4">Email</th>
                <th className="p-4">Status</th>
                <th className="p-4">Reports To</th>
                {(canManageTeam || canSendEmail) && <th className="p-4 text-right">Actions</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-border-subtle">
              {filteredExecs.map((m) => (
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
                  <td className="p-4 text-ivory break-all">{m.email || "Vacant"}</td>
                  <td className="p-4 whitespace-nowrap">
                    {!m.email ? (
                      <span className="text-ivory-subtle">Vacant</span>
                    ) : m.mustChangePassword ? (
                      <span className="text-amber-300">Setup Pending</span>
                    ) : (
                      <span className="text-gold-champagne">Onboarded</span>
                    )}
                  </td>
                  <td className="p-4 text-ivory-subtle">{m.reportsTo || "Executive Owner"}</td>
                  {(canManageTeam || canSendEmail) && (
                    <td className="p-4">
                      <div className="flex items-center justify-end gap-2">
                        {canManageTeam && (
                          <button
                            type="button"
                            onClick={() => openProvisionModal(m)}
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[10px] uppercase tracking-[0.12em] border border-gold-antique/40 text-gold-champagne hover:bg-gold-antique/15 rounded-[2px] whitespace-nowrap transition-colors"
                          >
                            <KeyRound className="w-3 h-3 shrink-0" />
                            {!m.email ? "Assign & Onboard" : "Reset Onboarding"}
                          </button>
                        )}
                        {canSendEmail && m.email && (
                          <button
                            type="button"
                            onClick={() => openEmail({ to: m.email || "", recipientLabel: m.title })}
                            title={`Email ${m.title}`}
                            className="p-1.5 border border-border-subtle rounded-[2px] text-ivory-muted hover:text-gold-champagne hover:border-gold-antique/50 transition-colors"
                          >
                            <Mail className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </td>
                  )}
                </tr>
              ))}
              {filteredAdvisors.map((a) => (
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
                  <td className="p-4 text-ivory break-all">{a.email}</td>
                  <td className="p-4 whitespace-nowrap"><span className="text-gold-champagne">Advisory</span></td>
                  <td className="p-4 text-ivory-subtle">CEO (dotted)</td>
                  {(canManageTeam || canSendEmail) && (
                    <td className="p-4">
                      <div className="flex items-center justify-end gap-2">
                        {canSendEmail && (
                          <button
                            type="button"
                            onClick={() => openEmail({ to: a.email, recipientLabel: a.fullName })}
                            title={`Email ${a.fullName}`}
                            className="p-1.5 border border-border-subtle rounded-[2px] text-ivory-muted hover:text-gold-champagne hover:border-gold-antique/50 transition-colors"
                          >
                            <Mail className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Registered Platform Accounts Table */}
      <div className="aestra-card overflow-x-auto">
        <table className="w-full text-left text-sm min-w-[720px]">
          <thead className="border-b border-border-subtle text-[10px] uppercase tracking-[0.18em] text-ivory-muted">
            <tr>
              <th className="p-4">User</th>
              <th className="p-4">Role(s)</th>
              <th className="p-4">Joined</th>
              <th className="p-4">Status</th>
              <th className="p-4 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border-subtle">
            {filtered.map((u) => (
              <tr key={String(u.id)}>
                <td className="p-4">
                  <button
                    type="button"
                    onClick={() => setProfileUserId(String(u.id))}
                    className="text-left group"
                  >
                    <p className="text-ivory font-medium group-hover:text-gold-champagne group-hover:underline transition-colors">
                      {String(u.full_name)}
                    </p>
                    <p className="text-xs text-ivory-subtle">{String(u.email)}</p>
                  </button>
                </td>
                <td className="p-4 text-xs text-gold-metallic uppercase tracking-[0.1em]">
                  {String(u.role_slugs || "-")
                    .replace(/super_admin/g, "CEO")
                    .replace(/admin_staff/g, "Executive Staff")}
                </td>
                <td className="p-4 text-xs text-ivory-muted tabular-nums">
                  {formatDate(String(u.created_at))}
                </td>
                <td className="p-4">
                  <StatusBadge status={String(u.status)} />
                </td>
                <td className="p-4">
                  <div className="flex items-center justify-end gap-2">
                    {canSendEmail && (
                      <button
                        type="button"
                        onClick={() =>
                          openEmail({
                            to: String(u.email),
                            recipientLabel: String(u.full_name),
                          })
                        }
                        title={`Email ${String(u.full_name)}`}
                        className="p-2 border border-border-subtle rounded-[2px] text-ivory-muted hover:text-gold-champagne hover:border-gold-antique/50 transition-colors"
                      >
                        <Mail className="w-3.5 h-3.5" />
                      </button>
                    )}
                    {canManageUsers &&
                      (u.status === "active" ? (
                        <button
                          type="button"
                          onClick={() => setStatus(String(u.id), "suspended")}
                          className="aestra-btn-secondary !py-1 !px-3 !text-[10px]"
                        >
                          Suspend
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setStatus(String(u.id), "active")}
                          className="aestra-btn-primary !py-1 !px-3 !text-[10px]"
                        >
                          Reactivate
                        </button>
                      ))}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Onboarding / Reset Credentials Modal */}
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
        onSent={(summary) => {
          setErr("");
          setMsg(summary);
        }}
      />

      <MemberProfileModal
        userId={profileUserId}
        onClose={() => setProfileUserId(null)}
        onEmail={(email, fullName) => openEmail({ to: email, recipientLabel: fullName })}
      />
    </div>
  );
}
