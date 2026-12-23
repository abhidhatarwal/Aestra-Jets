"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { Eyebrow, GoldDivider, StatusBadge } from "@/components/ui/brand-primitives";
import { formatDate } from "@/lib/utils";
import {
  ArrowLeft,
  Plus,
  Pencil,
  KeyRound,
  Trash2,
  Copy,
  Check,
  X,
  Award,
  ShieldCheck,
  Mail,
} from "lucide-react";
import {
  EmailComposerModal,
  type EmailComposerTarget,
} from "@/components/admin/email-composer-modal";
import { MemberProfileModal } from "@/components/admin/member-profile-modal";

interface AdvisorRow {
  userId: string;
  email: string;
  fullName: string;
  title: string;
  specialty: string;
  termEndDate: string | null;
  notes: string | null;
  status: "active" | "suspended";
  permissions: string[];
  mustChangePassword?: boolean;
  onboardingCompleted?: boolean;
  createdAt: string;
}

interface IssuedCredentials {
  title: string;
  email: string;
  tempPassword: string;
}

const EMPTY_CREATE = {
  fullName: "",
  email: "",
  title: "Strategic Advisor",
  specialty: "",
  termEndDate: "",
  notes: "",
  allowFinanceView: false,
  tempPassword: "",
};

export default function AdvisoryBoardPage() {
  const [advisors, setAdvisors] = useState<AdvisorRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");
  const [msg, setMsg] = useState("");

  // Add modal
  const [showAdd, setShowAdd] = useState(false);
  const [createForm, setCreateForm] = useState(EMPTY_CREATE);

  // Edit modal
  const [editing, setEditing] = useState<AdvisorRow | null>(null);
  const [editForm, setEditForm] = useState({
    fullName: "",
    title: "",
    specialty: "",
    termEndDate: "",
    notes: "",
    status: "active" as "active" | "suspended",
    allowFinanceView: false,
  });

  // Reset credentials modal
  const [resetting, setResetting] = useState<AdvisorRow | null>(null);
  const [resetTempPwd, setResetTempPwd] = useState("");

  // Delete confirm modal
  const [deleting, setDeleting] = useState<AdvisorRow | null>(null);

  // One-time credentials popup
  const [issued, setIssued] = useState<IssuedCredentials | null>(null);
  const [copied, setCopied] = useState(false);
  const [emailOpen, setEmailOpen] = useState(false);
  const [emailTarget, setEmailTarget] = useState<EmailComposerTarget | null>(null);
  const [profileUserId, setProfileUserId] = useState<string | null>(null);

  const [submitting, setSubmitting] = useState(false);
  const [modalErr, setModalErr] = useState("");

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/advisors", { cache: "no-store" });
      const d = await res.json();
      if (!res.ok) {
        setErr(d.error || "Unable to load Advisory Board.");
      } else {
        setAdvisors(d.advisors || []);
        setErr("");
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  function openEdit(a: AdvisorRow) {
    setEditing(a);
    setModalErr("");
    setEditForm({
      fullName: a.fullName,
      title: a.title,
      specialty: a.specialty,
      termEndDate: a.termEndDate || "",
      notes: a.notes || "",
      status: a.status,
      allowFinanceView: a.permissions.includes("finance.view"),
    });
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setModalErr("");
    setMsg("");
    try {
      const res = await fetch("/api/admin/advisors", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...createForm,
          termEndDate: createForm.termEndDate || null,
          notes: createForm.notes || null,
          tempPassword: createForm.tempPassword.trim() || undefined,
        }),
      });
      const out = await res.json();
      if (!res.ok) throw new Error(out.error || "Failed to add advisor.");
      setShowAdd(false);
      setCreateForm(EMPTY_CREATE);
      setIssued(out.credentials);
      setCopied(false);
      setMsg("Advisor added and onboarding credentials generated.");
      await load();
    } catch (e) {
      setModalErr(e instanceof Error ? e.message : "Failed to add advisor.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleEdit(e: React.FormEvent) {
    e.preventDefault();
    if (!editing) return;
    setSubmitting(true);
    setModalErr("");
    setMsg("");
    try {
      const res = await fetch("/api/admin/advisors", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "edit",
          userId: editing.userId,
          ...editForm,
          termEndDate: editForm.termEndDate || null,
          notes: editForm.notes || null,
        }),
      });
      const out = await res.json();
      if (!res.ok) throw new Error(out.error || "Failed to update advisor.");
      setEditing(null);
      setMsg("Advisor profile updated.");
      await load();
    } catch (e) {
      setModalErr(e instanceof Error ? e.message : "Failed to update advisor.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleReset(e: React.FormEvent) {
    e.preventDefault();
    if (!resetting) return;
    setSubmitting(true);
    setModalErr("");
    setMsg("");
    try {
      const res = await fetch("/api/admin/advisors", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "reset_credentials",
          userId: resetting.userId,
          tempPassword: resetTempPwd.trim() || undefined,
        }),
      });
      const out = await res.json();
      if (!res.ok) throw new Error(out.error || "Failed to reset credentials.");
      setResetting(null);
      setResetTempPwd("");
      setIssued(out.credentials);
      setCopied(false);
      setMsg("Temporary credentials reset. First-login onboarding required on next sign-in.");
      await load();
    } catch (e) {
      setModalErr(e instanceof Error ? e.message : "Failed to reset credentials.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete() {
    if (!deleting) return;
    setSubmitting(true);
    setModalErr("");
    setMsg("");
    try {
      const res = await fetch(
        `/api/admin/advisors?userId=${encodeURIComponent(deleting.userId)}`,
        { method: "DELETE" }
      );
      const out = await res.json();
      if (!res.ok) throw new Error(out.error || "Failed to delete advisor.");
      setDeleting(null);
      setMsg("Advisor removed and login access revoked.");
      await load();
    } catch (e) {
      setModalErr(e instanceof Error ? e.message : "Failed to delete advisor.");
    } finally {
      setSubmitting(false);
    }
  }

  async function copyCredentials() {
    if (!issued) return;
    const text = `Aestra Jets — Advisory Board (${issued.title})\nEmail: ${issued.email}\nTemporary Password: ${issued.tempPassword}\nLogin: https://www.aestrajets.com/login\n(On first login you will create your own password and complete your profile.)`;
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <Link
            href="/admin/users"
            className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.16em] text-ivory-muted hover:text-gold-champagne mb-3"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to User Management
          </Link>
          <Eyebrow>CEO Governance · Read-Only Seats</Eyebrow>
          <h1 className="font-serif text-3xl sm:text-4xl text-ivory font-light mt-1">
            Advisory Board
          </h1>
        </div>
        <button
          type="button"
          onClick={() => {
            setCreateForm(EMPTY_CREATE);
            setModalErr("");
            setShowAdd(true);
          }}
          className="aestra-btn-primary whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          Add Advisor
        </button>
      </div>

      <GoldDivider />

      {msg && (
        <p className="text-xs text-gold-champagne border border-gold-antique/40 bg-gold-antique/10 px-4 py-2.5 rounded-[2px]">
          {msg}
        </p>
      )}
      {err && (
        <p className="text-xs text-red-200 border border-red-800/60 bg-red-950/50 px-4 py-2.5 rounded-[2px]">
          {err}
        </p>
      )}

      <div className="aestra-card overflow-x-auto">
        {loading ? (
          <p className="p-8 text-sm text-ivory-muted">Loading Advisory Board...</p>
        ) : advisors.length === 0 ? (
          <div className="p-10 text-center space-y-3">
            <Award className="w-7 h-7 text-gold-metallic mx-auto opacity-80" />
            <h2 className="font-serif text-2xl text-ivory">No Advisors Added Yet</h2>
            <p className="text-xs text-ivory-muted max-w-md mx-auto leading-relaxed">
              Add external strategic advisors with strictly read-only access (Overview, Profile, and optional Finance View) reporting directly to the CEO.
            </p>
          </div>
        ) : (
          <table className="w-full text-left text-xs min-w-[780px]">
            <thead className="border-b border-border-subtle uppercase tracking-[0.16em] text-ivory-muted">
              <tr>
                <th className="p-4">Advisor</th>
                <th className="p-4">Title &amp; Specialty</th>
                <th className="p-4">Access Scope</th>
                <th className="p-4">Term End</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-subtle">
              {advisors.map((a) => (
                <tr key={a.userId}>
                  <td className="p-4">
                    <button
                      type="button"
                      onClick={() => setProfileUserId(a.userId)}
                      className="text-left group"
                    >
                      <p className="text-sm text-ivory font-medium group-hover:text-gold-champagne group-hover:underline transition-colors">
                        {a.fullName}
                      </p>
                      <p className="text-xs text-gold-champagne mt-0.5">{a.email}</p>
                    </button>
                  </td>
                  <td className="p-4">
                    <p className="text-ivory">{a.title}</p>
                    <p className="text-ivory-subtle mt-0.5">{a.specialty}</p>
                  </td>
                  <td className="p-4">
                    <div className="flex flex-wrap gap-1.5">
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-forest-deep border border-gold-antique/30 text-[10px] uppercase tracking-[0.08em] text-ivory rounded-[2px]">
                        <ShieldCheck className="w-3 h-3 text-gold-metallic" />
                        Read-Only Overview
                      </span>
                      {a.permissions.includes("finance.view") && (
                        <span className="px-2 py-0.5 bg-forest-deep border border-gold-antique/30 text-[10px] uppercase tracking-[0.08em] text-gold-champagne rounded-[2px]">
                          Finance View
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="p-4 text-ivory-muted tabular-nums">
                    {a.termEndDate ? formatDate(a.termEndDate) : "Open-ended"}
                  </td>
                  <td className="p-4">
                    {a.status === "suspended" ? (
                      <StatusBadge status="suspended" />
                    ) : a.mustChangePassword ? (
                      <span className="inline-flex items-center px-2.5 py-1 border border-amber-500/40 bg-amber-950/40 text-amber-200 text-[10px] uppercase tracking-[0.14em] rounded-[2px]">
                        Setup Pending
                      </span>
                    ) : (
                      <StatusBadge status="active" />
                    )}
                  </td>
                  <td className="p-4">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          setEmailTarget({
                            to: a.email,
                            recipientLabel: a.fullName,
                            defaultFrom: "ceo@aestrajets.com",
                          });
                          setEmailOpen(true);
                        }}
                        title="Email Advisor"
                        className="p-2 border border-border-subtle rounded-[2px] text-ivory-muted hover:text-gold-champagne hover:border-gold-antique/50 transition-colors"
                      >
                        <Mail className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => openEdit(a)}
                        title="Edit Advisor"
                        className="p-2 border border-border-subtle rounded-[2px] text-ivory-muted hover:text-gold-champagne hover:border-gold-antique/50 transition-colors"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setResetting(a);
                          setResetTempPwd("");
                          setModalErr("");
                        }}
                        title="Reset Credentials"
                        className="p-2 border border-border-subtle rounded-[2px] text-ivory-muted hover:text-gold-champagne hover:border-gold-antique/50 transition-colors"
                      >
                        <KeyRound className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setDeleting(a);
                          setModalErr("");
                        }}
                        title="Delete Advisor"
                        className="p-2 border border-border-subtle rounded-[2px] text-ivory-muted hover:text-red-300 hover:border-red-700/60 transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Add Advisor Modal */}
      {showAdd && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75">
          <div className="w-full max-w-lg luxury-frame bg-emerald-dark p-6 sm:p-8 relative space-y-5 max-h-[90vh] overflow-y-auto">
            <button
              type="button"
              onClick={() => setShowAdd(false)}
              className="absolute top-4 right-4 h-8 w-8 flex items-center justify-center rounded-full border border-border-subtle text-ivory-muted hover:text-gold-champagne"
            >
              <X className="w-4 h-4" />
            </button>
            <div>
              <Eyebrow>Advisory Board</Eyebrow>
              <h2 className="font-serif text-2xl text-ivory mt-1">Add New Advisor</h2>
            </div>

            <form onSubmit={handleCreate} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="aestra-label">Full Name *</label>
                  <input
                    required
                    className="aestra-input"
                    value={createForm.fullName}
                    onChange={(e) => setCreateForm({ ...createForm, fullName: e.target.value })}
                    placeholder="Dr. / Capt. Full Name"
                  />
                </div>
                <div>
                  <label className="aestra-label">Email Address *</label>
                  <input
                    type="email"
                    required
                    className="aestra-input"
                    value={createForm.email}
                    onChange={(e) => setCreateForm({ ...createForm, email: e.target.value })}
                    placeholder="advisor@domain.com"
                  />
                </div>
                <div>
                  <label className="aestra-label">Title</label>
                  <input
                    required
                    className="aestra-input"
                    value={createForm.title}
                    onChange={(e) => setCreateForm({ ...createForm, title: e.target.value })}
                    placeholder="Strategic Advisor"
                  />
                </div>
                <div>
                  <label className="aestra-label">Specialty / Focus Area *</label>
                  <input
                    required
                    className="aestra-input"
                    value={createForm.specialty}
                    onChange={(e) => setCreateForm({ ...createForm, specialty: e.target.value })}
                    placeholder="e.g., Aviation Strategy"
                  />
                </div>
                <div>
                  <label className="aestra-label">Term End Date (Optional)</label>
                  <input
                    type="date"
                    className="aestra-input"
                    value={createForm.termEndDate}
                    onChange={(e) => setCreateForm({ ...createForm, termEndDate: e.target.value })}
                  />
                </div>
                <div>
                  <label className="aestra-label">Temp Password (Optional)</label>
                  <input
                    type="text"
                    minLength={10}
                    className="aestra-input font-mono text-xs"
                    value={createForm.tempPassword}
                    onChange={(e) => setCreateForm({ ...createForm, tempPassword: e.target.value })}
                    placeholder="Blank to auto-generate"
                  />
                </div>
              </div>

              <div>
                <label className="aestra-label">Notes (Internal CEO Only)</label>
                <textarea
                  rows={2}
                  className="aestra-input"
                  value={createForm.notes}
                  onChange={(e) => setCreateForm({ ...createForm, notes: e.target.value })}
                  placeholder="NDA signed, advisory scope, review date..."
                />
              </div>

              <label className="flex items-start gap-2.5 bg-forest-deep border border-border-subtle p-3.5 rounded-[2px] cursor-pointer text-xs text-ivory">
                <input
                  type="checkbox"
                  checked={createForm.allowFinanceView}
                  onChange={(e) =>
                    setCreateForm({ ...createForm, allowFinanceView: e.target.checked })
                  }
                  className="mt-0.5 accent-gold-antique"
                />
                <span>
                  <span className="font-medium text-gold-champagne">Allow Finance View (Read-Only)</span>
                  <span className="block text-ivory-muted mt-0.5">
                    Never grants user management, verification docs, CMS, settings, or audit logs.
                  </span>
                </span>
              </label>

              {modalErr && (
                <p className="text-xs text-red-200 border border-red-800/60 bg-red-950/50 px-3 py-2 rounded-[2px]">
                  {modalErr}
                </p>
              )}

              <button type="submit" disabled={submitting} className="aestra-btn-primary w-full">
                {submitting ? "Creating Advisor..." : "Create Advisor & Generate Credentials"}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Edit Advisor Modal */}
      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75">
          <div className="w-full max-w-lg luxury-frame bg-emerald-dark p-6 sm:p-8 relative space-y-5 max-h-[90vh] overflow-y-auto">
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="absolute top-4 right-4 h-8 w-8 flex items-center justify-center rounded-full border border-border-subtle text-ivory-muted hover:text-gold-champagne"
            >
              <X className="w-4 h-4" />
            </button>
            <div>
              <Eyebrow>{editing.email}</Eyebrow>
              <h2 className="font-serif text-2xl text-ivory mt-1">Edit Advisor</h2>
            </div>

            <form onSubmit={handleEdit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="aestra-label">Full Name *</label>
                  <input
                    required
                    className="aestra-input"
                    value={editForm.fullName}
                    onChange={(e) => setEditForm({ ...editForm, fullName: e.target.value })}
                  />
                </div>
                <div>
                  <label className="aestra-label">Title *</label>
                  <input
                    required
                    className="aestra-input"
                    value={editForm.title}
                    onChange={(e) => setEditForm({ ...editForm, title: e.target.value })}
                  />
                </div>
                <div>
                  <label className="aestra-label">Specialty *</label>
                  <input
                    required
                    className="aestra-input"
                    value={editForm.specialty}
                    onChange={(e) => setEditForm({ ...editForm, specialty: e.target.value })}
                  />
                </div>
                <div>
                  <label className="aestra-label">Term End Date</label>
                  <input
                    type="date"
                    className="aestra-input"
                    value={editForm.termEndDate}
                    onChange={(e) => setEditForm({ ...editForm, termEndDate: e.target.value })}
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="aestra-label">Account Status</label>
                  <select
                    className="aestra-input"
                    value={editForm.status}
                    onChange={(e) =>
                      setEditForm({ ...editForm, status: e.target.value as "active" | "suspended" })
                    }
                  >
                    <option value="active">Active</option>
                    <option value="suspended">Suspended (Blocks Login)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="aestra-label">Notes</label>
                <textarea
                  rows={2}
                  className="aestra-input"
                  value={editForm.notes}
                  onChange={(e) => setEditForm({ ...editForm, notes: e.target.value })}
                />
              </div>

              <label className="flex items-start gap-2.5 bg-forest-deep border border-border-subtle p-3.5 rounded-[2px] cursor-pointer text-xs text-ivory">
                <input
                  type="checkbox"
                  checked={editForm.allowFinanceView}
                  onChange={(e) =>
                    setEditForm({ ...editForm, allowFinanceView: e.target.checked })
                  }
                  className="mt-0.5 accent-gold-antique"
                />
                <span>Allow Finance View (Read-Only)</span>
              </label>

              {modalErr && (
                <p className="text-xs text-red-200 border border-red-800/60 bg-red-950/50 px-3 py-2 rounded-[2px]">
                  {modalErr}
                </p>
              )}

              <button type="submit" disabled={submitting} className="aestra-btn-primary w-full">
                {submitting ? "Saving Changes..." : "Save Advisor Changes"}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Reset Credentials Modal */}
      {resetting && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75">
          <div className="w-full max-w-md luxury-frame bg-emerald-dark p-6 sm:p-8 relative space-y-5">
            <button
              type="button"
              onClick={() => setResetting(null)}
              className="absolute top-4 right-4 h-8 w-8 flex items-center justify-center rounded-full border border-border-subtle text-ivory-muted hover:text-gold-champagne"
            >
              <X className="w-4 h-4" />
            </button>
            <div>
              <Eyebrow>{resetting.email}</Eyebrow>
              <h2 className="font-serif text-2xl text-ivory mt-1">Reset Credentials</h2>
            </div>

            <form onSubmit={handleReset} className="space-y-4">
              <div>
                <label className="aestra-label">New Temporary Password (Optional)</label>
                <input
                  type="text"
                  minLength={10}
                  className="aestra-input font-mono text-xs"
                  value={resetTempPwd}
                  onChange={(e) => setResetTempPwd(e.target.value)}
                  placeholder="Leave blank to auto-generate securely"
                />
              </div>
              <p className="text-xs text-ivory-muted leading-relaxed">
                On next sign-in, <span className="text-ivory">{resetting.fullName}</span> will be asked to create a new password and confirm their profile before accessing the portal.
              </p>

              {modalErr && (
                <p className="text-xs text-red-200 border border-red-800/60 bg-red-950/50 px-3 py-2 rounded-[2px]">
                  {modalErr}
                </p>
              )}

              <button type="submit" disabled={submitting} className="aestra-btn-primary w-full">
                {submitting ? "Resetting..." : "Issue New Temporary Password"}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleting && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75">
          <div className="w-full max-w-md luxury-frame bg-emerald-dark p-6 sm:p-8 relative space-y-5">
            <button
              type="button"
              onClick={() => setDeleting(null)}
              className="absolute top-4 right-4 h-8 w-8 flex items-center justify-center rounded-full border border-border-subtle text-ivory-muted hover:text-gold-champagne"
            >
              <X className="w-4 h-4" />
            </button>
            <div>
              <Eyebrow>Revoke Access</Eyebrow>
              <h2 className="font-serif text-2xl text-ivory mt-1">Remove Advisor?</h2>
            </div>
            <p className="text-xs text-ivory-muted leading-relaxed">
              This will permanently remove <span className="text-ivory font-medium">{deleting.fullName}</span> ({deleting.email}) from the Advisory Board and delete their portal login credentials.
            </p>
            {modalErr && (
              <p className="text-xs text-red-200 border border-red-800/60 bg-red-950/50 px-3 py-2 rounded-[2px]">
                {modalErr}
              </p>
            )}
            <div className="flex gap-3">
              <button
                type="button"
                onClick={handleDelete}
                disabled={submitting}
                className="flex-1 px-4 py-2.5 bg-red-900/70 hover:bg-red-800 border border-red-600/60 text-red-100 text-xs uppercase tracking-[0.14em] rounded-[2px] disabled:opacity-50"
              >
                {submitting ? "Removing..." : "Delete Advisor"}
              </button>
              <button
                type="button"
                onClick={() => setDeleting(null)}
                className="aestra-btn-secondary"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* One-Time Issued Credentials Modal */}
      {issued && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80">
          <div className="w-full max-w-md luxury-frame bg-emerald-dark p-6 sm:p-8 relative space-y-5">
            <div>
              <Eyebrow>One-Time Credentials</Eyebrow>
              <h2 className="font-serif text-2xl text-ivory mt-1">{issued.title}</h2>
            </div>
            <div className="border border-gold-antique/50 bg-forest-deep p-4 rounded-[2px] space-y-2 text-xs">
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
                Share securely. On first login they will set their own password and complete their profile.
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
                onClick={() => setIssued(null)}
                className="aestra-btn-secondary"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
      <EmailComposerModal
        open={emailOpen}
        target={emailTarget}
        onClose={() => setEmailOpen(false)}
        onSent={(summary) => setMsg(summary)}
      />

      <MemberProfileModal
        userId={profileUserId}
        onClose={() => setProfileUserId(null)}
        onEmail={(email, fullName) => {
          setEmailTarget({ to: email, recipientLabel: fullName, defaultFrom: "ceo@aestrajets.com" });
          setEmailOpen(true);
        }}
      />
    </div>
  );
}
