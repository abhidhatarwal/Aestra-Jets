"use client";

import { useState, useEffect, useCallback } from "react";
import { StatusBadge } from "@/components/ui/brand-primitives";
import { formatDate } from "@/lib/utils";
import { Trash2 } from "lucide-react";

export default function ProfessionalCalendarPage() {
  const [blocks, setBlocks] = useState<Array<Record<string, unknown>>>([]);
  const [bookings, setBookings] = useState<Array<Record<string, unknown>>>([]);
  const [form, setForm] = useState({ startDate: "", endDate: "", status: "unavailable", note: "" });
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    const res = await fetch("/api/professional/availability");
    const d = await res.json();
    setBlocks(d.blocks || []);
    setBookings(d.bookings || []);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function addBlock(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    const res = await fetch("/api/professional/availability", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const out = await res.json();
    if (!res.ok) setError(out.error);
    else {
      setForm({ startDate: "", endDate: "", status: "unavailable", note: "" });
      load();
    }
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-serif text-3xl text-ivory">Availability Calendar</h1>
        <p className="text-xs text-ivory-muted mt-1">
          Block dates with automatic conflict detection against confirmed assignments.
        </p>
      </div>

      <form onSubmit={addBlock} className="aestra-card p-6 grid grid-cols-1 md:grid-cols-5 gap-4 items-end">
        <div>
          <label className="aestra-label">Start Date</label>
          <input type="date" required className="aestra-input" value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} />
        </div>
        <div>
          <label className="aestra-label">End Date</label>
          <input type="date" required className="aestra-input" value={form.endDate} onChange={(e) => setForm({ ...form, endDate: e.target.value })} />
        </div>
        <div>
          <label className="aestra-label">Status</label>
          <select className="aestra-input" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
            <option value="unavailable">Unavailable</option>
            <option value="available">Available</option>
            <option value="tentative">Tentative Hold</option>
          </select>
        </div>
        <div>
          <label className="aestra-label">Note</label>
          <input className="aestra-input" placeholder="Recurrent sim, leave..." value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })} />
        </div>
        <button type="submit" className="aestra-btn-primary">Add Block</button>
        {error && <p className="md:col-span-5 text-xs text-red-300">{error}</p>}
      </form>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="aestra-card p-6 space-y-3">
          <h2 className="font-serif text-2xl text-ivory">Availability Blocks</h2>
          {blocks.length === 0 ? <p className="text-xs text-ivory-muted">No custom date blocks added.</p> : blocks.map((b) => (
            <div key={String(b.id)} className="border border-border-subtle bg-forest-deep p-4 flex items-center justify-between gap-3 rounded-[2px]">
              <div>
                <p className="text-sm text-ivory tabular-nums">{formatDate(String(b.start_date))} to {formatDate(String(b.end_date))}</p>
                <p className="text-xs text-ivory-muted mt-1">{String(b.note || "No note")}</p>
              </div>
              <div className="flex items-center gap-3">
                <StatusBadge status={String(b.status)} />
                <button
                  type="button"
                  onClick={async () => {
                    await fetch(`/api/professional/availability?id=${String(b.id)}`, { method: "DELETE" });
                    load();
                  }}
                  className="text-ivory-subtle hover:text-red-300"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className="aestra-card p-6 space-y-3">
          <h2 className="font-serif text-2xl text-ivory">Locked Assignments</h2>
          {bookings.length === 0 ? <p className="text-xs text-ivory-muted">No confirmed booking blocks.</p> : bookings.map((b) => (
            <div key={String(b.id)} className="border border-gold-antique/30 bg-forest-deep p-4 flex items-center justify-between gap-3 rounded-[2px]">
              <div>
                <p className="text-sm text-ivory">{String(b.booking_reference)} · {String(b.reporting_location)}</p>
                <p className="text-xs text-ivory-muted tabular-nums mt-1">{formatDate(String(b.start_date))} to {formatDate(String(b.end_date))}</p>
              </div>
              <StatusBadge status={String(b.status)} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
