"use client";

import { useState, useEffect, useCallback } from "react";
import { formatDateTime } from "@/lib/utils";
import { Bell, CheckCheck } from "lucide-react";

interface Notif {
  id: string;
  category: string;
  title: string;
  message: string;
  link_url: string | null;
  is_read: number;
  created_at: string;
}

export function NotificationsView() {
  const [items, setItems] = useState<Notif[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    const res = await fetch("/api/notifications");
    const data = await res.json();
    setItems(data.notifications || []);
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function markAllRead() {
    await fetch("/api/notifications", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ markAllRead: true }),
    });
    load();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl text-ivory">Notifications</h1>
          <p className="text-xs text-ivory-muted mt-1">
            Verification updates, booking alerts, expiry reminders, and communications.
          </p>
        </div>
        <button type="button" onClick={markAllRead} className="aestra-btn-secondary !py-2">
          <CheckCheck className="w-4 h-4" /> Mark All Read
        </button>
      </div>

      {loading ? (
        <div className="aestra-card p-8 text-sm text-ivory-muted">Loading notifications...</div>
      ) : items.length === 0 ? (
        <div className="aestra-card p-10 text-center space-y-2">
          <Bell className="w-6 h-6 text-gold-metallic mx-auto opacity-70" />
          <p className="font-serif text-2xl text-ivory">All Caught Up</p>
          <p className="text-xs text-ivory-muted">No notifications have been recorded yet.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {items.map((n) => (
            <div
              key={n.id}
              className={`aestra-card p-5 flex items-start justify-between gap-4 ${
                n.is_read ? "opacity-75" : "border-gold-antique/50"
              }`}
            >
              <div>
                <p className="text-[10px] uppercase tracking-[0.18em] text-gold-metallic">
                  {n.category} {!n.is_read && "• UNREAD"}
                </p>
                <h3 className="font-serif text-xl text-ivory mt-1">{n.title}</h3>
                <p className="text-sm text-ivory-muted mt-1">{n.message}</p>
              </div>
              <span className="text-[11px] text-ivory-subtle whitespace-nowrap tabular-nums">
                {formatDateTime(n.created_at)}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
