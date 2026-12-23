"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { StatusBadge } from "@/components/ui/brand-primitives";
import { formatDate } from "@/lib/utils";
import { Award, Mail } from "lucide-react";
import {
  EmailComposerModal,
  type EmailComposerTarget,
} from "@/components/admin/email-composer-modal";
import { MemberProfileModal } from "@/components/admin/member-profile-modal";

export default function AdminUsersPage() {
  const [users, setUsers] = useState<Array<Record<string, unknown>>>([]);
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

  const load = useCallback(async () => {
    const [res, meRes] = await Promise.all([
      fetch("/api/admin/users"),
      fetch("/api/auth/me", { cache: "no-store" }),
    ]);
    const d = await res.json();
    const meData = await meRes.json();
    const u = meData?.user;
    setUsers(d.users || []);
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

  const filtered = users.filter((u) => {
    const slugs = String(u.role_slugs || "").toLowerCase();
    const status = String(u.status || "").toLowerCase();
    if (filter === "executive" && !slugs.includes("super_admin") && !slugs.includes("admin_staff")) return false;
    if (filter === "operator" && !slugs.includes("operator")) return false;
    if (filter === "professional" && !slugs.includes("professional")) return false;
    if (filter === "suspended" && status === "active") return false;
    return `${u.full_name} ${u.email} ${u.role_slugs}`.toLowerCase().includes(query.toLowerCase());
  });

  const FILTER_PILLS: Array<{ key: typeof filter; label: string }> = [
    { key: "all", label: "All Users" },
    { key: "executive", label: "Executive Team" },
    { key: "operator", label: "Operators" },
    { key: "professional", label: "Crew" },
    { key: "suspended", label: "Suspended / Inactive" },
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
            className={`px-3 py-1.5 text-[11px] uppercase tracking-[0.12em] rounded-[2px] border transition-colors ${
              filter === p.key
                ? "border-gold-antique bg-gold-antique/15 text-gold-champagne"
                : "border-border-subtle text-ivory-muted hover:text-ivory"
            }`}
          >
            {p.label}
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
                  {String(u.role_slugs || "—")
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
