"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { StatusBadge } from "@/components/ui/brand-primitives";
import { formatDate } from "@/lib/utils";
import { Award } from "lucide-react";

export default function AdminUsersPage() {
  const [users, setUsers] = useState<Array<Record<string, unknown>>>([]);
  const [isCeo, setIsCeo] = useState(false);
  const [query, setQuery] = useState("");
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");

  const load = useCallback(async () => {
    const [res, meRes] = await Promise.all([
      fetch("/api/admin/users"),
      fetch("/api/auth/me", { cache: "no-store" }),
    ]);
    const d = await res.json();
    const me = await meRes.json();
    setUsers(d.users || []);
    setIsCeo(
      Boolean(me?.user?.roles?.includes("super_admin") || me?.user?.hierarchyLevel === 1)
    );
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

  const filtered = users.filter((u) =>
    `${u.full_name} ${u.email} ${u.role_slugs}`.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h1 className="font-serif text-3xl text-ivory whitespace-nowrap">User Management</h1>
        <div className="flex items-center gap-3 w-full sm:w-auto shrink-0">
          <input
            className="aestra-input !w-full sm:!w-64 h-10 !py-0 text-sm"
            placeholder="Search users or roles..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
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

      {msg && <p className="text-xs text-gold-champagne border border-gold-antique/40 bg-gold-antique/10 px-4 py-2 rounded-[2px]">{msg}</p>}
      {err && <p className="text-xs text-red-200 border border-red-800/60 bg-red-950/50 px-4 py-2 rounded-[2px]">{err}</p>}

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
                  <p className="text-ivory font-medium">{String(u.full_name)}</p>
                  <p className="text-xs text-ivory-subtle">{String(u.email)}</p>
                </td>
                <td className="p-4 text-xs text-gold-metallic uppercase tracking-[0.1em]">
                  {String(u.role_slugs || "—")
                    .replace(/super_admin/g, "CEO")
                    .replace(/admin_staff/g, "Executive Staff")}
                </td>
                <td className="p-4 text-xs text-ivory-muted tabular-nums">{formatDate(String(u.created_at))}</td>
                <td className="p-4"><StatusBadge status={String(u.status)} /></td>
                <td className="p-4 text-right space-x-2">
                  {u.status === "active" ? (
                    <button type="button" onClick={() => setStatus(String(u.id), "suspended")} className="aestra-btn-secondary !py-1 !px-3 !text-[10px]">
                      Suspend
                    </button>
                  ) : (
                    <button type="button" onClick={() => setStatus(String(u.id), "active")} className="aestra-btn-primary !py-1 !px-3 !text-[10px]">
                      Reactivate
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
