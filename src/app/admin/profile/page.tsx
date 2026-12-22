"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { Eyebrow, GoldDivider, StatusBadge } from "@/components/ui/brand-primitives";
import { formatDate, formatPermissionLabel } from "@/lib/utils";
import {
  Mail,
  Phone,
  ShieldCheck,
  Building2,
  Globe,
  UserCheck,
  Save,
  KeyRound,
  Users,
  Cake,
} from "lucide-react";

interface AdminProfileData {
  id: string;
  email: string;
  fullName: string;
  phone: string;
  birthday: string;
  location?: string;
  preferredContactMethod?: string;
  status: string;
  emailVerified: boolean;
  timezone: string;
  preferredLanguage: string;
  notificationPreferences: {
    email: boolean;
    in_app: boolean;
    sms?: boolean;
    expiry_reminders?: boolean;
  };
  level: number;
  designation: string;
  department: string;
  reportsToEmail: string | null;
  reportsToTitle: string | null;
  directReports: Array<{ title: string; department: string; email: string | null; level: number }>;
  permissions: Array<{ code: string; module: string; description: string }>;
}

function getInitials(name: string): string {
  const parts = (name || "").trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "AJ";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export default function AdminProfilePage() {
  const [profile, setProfile] = useState<AdminProfileData | null>(null);
  const [form, setForm] = useState({
    fullName: "",
    phone: "",
    birthday: "",
    location: "",
    preferredContactMethod: "email",
    timezone: "UTC",
    preferredLanguage: "en",
    emailNotif: true,
    inAppNotif: true,
    smsNotif: false,
    expiryNotif: true,
  });
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");

  const load = useCallback(async () => {
    const res = await fetch("/api/admin/profile", { cache: "no-store" });
    const d = await res.json();
    if (!res.ok) {
      setErr(d.error || "Unable to load profile.");
      return;
    }
    const p: AdminProfileData = d.profile;
    setProfile(p);
    setForm({
      fullName: p.fullName || "",
      phone: p.phone || "",
      birthday: p.birthday || "",
      location: p.location || "",
      preferredContactMethod: p.preferredContactMethod || "email",
      timezone: p.timezone || "UTC",
      preferredLanguage: p.preferredLanguage || "en",
      emailNotif: p.notificationPreferences?.email !== false,
      inAppNotif: p.notificationPreferences?.in_app !== false,
      smsNotif: Boolean(p.notificationPreferences?.sms),
      expiryNotif: p.notificationPreferences?.expiry_reminders !== false,
    });
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setMsg("");
    setErr("");
    const res = await fetch("/api/admin/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        fullName: form.fullName,
        phone: form.phone,
        birthday: form.birthday,
        location: form.location,
        preferredContactMethod: form.preferredContactMethod,
        timezone: form.timezone,
        preferredLanguage: form.preferredLanguage,
        notificationPreferences: {
          email: form.emailNotif,
          in_app: form.inAppNotif,
          sms: form.smsNotif,
          expiry_reminders: form.expiryNotif,
        },
      }),
    });
    const out = await res.json();
    setSaving(false);
    if (!res.ok) setErr(out.error || "Unable to save profile.");
    else {
      setMsg("Profile updated.");
      load();
    }
  }

  if (!profile) {
    return <div className="aestra-card p-10 text-sm text-ivory-muted">Loading profile...</div>;
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <Eyebrow>Executive Profile</Eyebrow>
          <h1 className="font-serif text-3xl sm:text-4xl text-ivory font-light mt-1">
            Profile
          </h1>
        </div>
        <Link href="/forgot-password" className="aestra-btn-secondary !py-2.5 whitespace-nowrap">
          <KeyRound className="w-4 h-4" /> Reset Password
        </Link>
      </div>

      <GoldDivider />

      {msg && <p className="text-xs text-gold-champagne border border-gold-antique/45 bg-gold-antique/10 px-4 py-2.5 rounded-[2px]">{msg}</p>}
      {err && <p className="text-xs text-red-200 border border-red-800/60 bg-red-950/50 px-4 py-2.5 rounded-[2px]">{err}</p>}

      {/* Executive Identity Header Card — Designation only on right */}
      <div className="luxury-frame bg-emerald-dark p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-center gap-5 min-w-0">
          <div className="h-16 w-16 sm:h-20 sm:w-20 shrink-0 rounded-full border border-gold-antique bg-gold-antique/15 text-gold-champagne flex items-center justify-center font-serif text-2xl sm:text-3xl">
            {getInitials(profile.fullName)}
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2.5 mb-1">
              <span className="text-[10px] uppercase tracking-[0.2em] text-gold-metallic font-semibold">
                Level {profile.level}
              </span>
              <StatusBadge status={profile.status} />
            </div>
            <h2 className="font-serif text-2xl sm:text-3xl text-ivory truncate">{profile.fullName}</h2>
            <p className="text-xs text-ivory-muted mt-1">{profile.department}</p>
          </div>
        </div>

        <div className="border-t md:border-t-0 md:border-l border-border-subtle pt-4 md:pt-0 md:pl-8 shrink-0 md:text-right">
          <p className="text-[10px] uppercase tracking-[0.18em] text-ivory-subtle">Designation</p>
          <p className="font-serif text-2xl sm:text-3xl text-gold-champagne mt-1">
            {profile.designation}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Editable Personal Info Form */}
        <form onSubmit={handleSave} className="lg:col-span-7 aestra-card p-6 sm:p-8 space-y-5">
          <h3 className="font-serif text-2xl text-ivory border-b border-border-subtle pb-3">
            Personal &amp; Contact Information
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="aestra-label">Full Name *</label>
              <input
                required
                className="aestra-input"
                value={form.fullName}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
              />
            </div>
            <div>
              <label className="aestra-label">Phone Number</label>
              <input
                className="aestra-input"
                placeholder="+91 ..."
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
              />
            </div>
            <div>
              <label className="aestra-label">Birthday</label>
              <input
                type="date"
                className="aestra-input"
                value={form.birthday}
                onChange={(e) => setForm({ ...form, birthday: e.target.value })}
              />
            </div>
            <div>
              <label className="aestra-label">Location</label>
              <input
                type="text"
                className="aestra-input"
                placeholder="City, Country"
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
              />
            </div>
            <div>
              <label className="aestra-label">Preferred Contact Method</label>
              <select
                className="aestra-input"
                value={form.preferredContactMethod}
                onChange={(e) => setForm({ ...form, preferredContactMethod: e.target.value })}
              >
                <option value="email">Email</option>
                <option value="phone">Phone</option>
                <option value="both">Both Email &amp; Phone</option>
              </select>
            </div>
            <div>
              <label className="aestra-label">Official Email (Locked)</label>
              <input className="aestra-input opacity-70 cursor-not-allowed" value={profile.email} readOnly />
            </div>
            <div>
              <label className="aestra-label">Timezone</label>
              <select
                className="aestra-input"
                value={form.timezone}
                onChange={(e) => setForm({ ...form, timezone: e.target.value })}
              >
                <option value="UTC">UTC</option>
                <option value="Asia/Kolkata">Asia/Kolkata (IST)</option>
                <option value="Asia/Dubai">Asia/Dubai (GST)</option>
                <option value="Europe/London">Europe/London (GMT/BST)</option>
                <option value="Europe/Zurich">Europe/Zurich (CET)</option>
                <option value="America/New_York">America/New_York (EST/EDT)</option>
                <option value="Asia/Singapore">Asia/Singapore (SGT)</option>
              </select>
            </div>
            <div>
              <label className="aestra-label">Preferred Language</label>
              <select
                className="aestra-input"
                value={form.preferredLanguage}
                onChange={(e) => setForm({ ...form, preferredLanguage: e.target.value })}
              >
                <option value="en">English</option>
                <option value="ar">Arabic (Planned)</option>
              </select>
            </div>
          </div>

          <div className="pt-2 border-t border-border-subtle space-y-2.5">
            <p className="text-[11px] uppercase tracking-[0.16em] text-ivory-muted">Notification Preferences</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-ivory">
              <label className="flex items-center gap-2.5 bg-forest-deep border border-border-subtle p-3 rounded-[2px] cursor-pointer">
                <input type="checkbox" checked={form.emailNotif} onChange={(e) => setForm({ ...form, emailNotif: e.target.checked })} />
                Email notifications
              </label>
              <label className="flex items-center gap-2.5 bg-forest-deep border border-border-subtle p-3 rounded-[2px] cursor-pointer">
                <input type="checkbox" checked={form.inAppNotif} onChange={(e) => setForm({ ...form, inAppNotif: e.target.checked })} />
                In-app alerts
              </label>
              <label className="flex items-center gap-2.5 bg-forest-deep border border-border-subtle p-3 rounded-[2px] cursor-pointer">
                <input type="checkbox" checked={form.expiryNotif} onChange={(e) => setForm({ ...form, expiryNotif: e.target.checked })} />
                Document expiry alerts
              </label>
              <label className="flex items-center gap-2.5 bg-forest-deep border border-border-subtle p-3 rounded-[2px] cursor-pointer">
                <input type="checkbox" checked={form.smsNotif} onChange={(e) => setForm({ ...form, smsNotif: e.target.checked })} />
                SMS alerts (when enabled)
              </label>
            </div>
          </div>

          <button type="submit" disabled={saving} className="aestra-btn-primary">
            <Save className="w-4 h-4" /> {saving ? "Saving..." : "Save Profile"}
          </button>
        </form>

        {/* Organisation & Reporting Info */}
        <div className="lg:col-span-5 space-y-6">
          <div className="aestra-card p-6 space-y-4">
            <h3 className="font-serif text-2xl text-ivory border-b border-border-subtle pb-3">
              Position &amp; Team Details
            </h3>
            <div className="space-y-3 text-xs">
              <div className="flex items-start gap-3">
                <UserCheck className="w-4 h-4 text-gold-metallic shrink-0 mt-0.5" />
                <div><p className="text-ivory-subtle uppercase tracking-[0.12em] text-[10px]">Designation</p><p className="text-ivory mt-0.5">{profile.designation} (Level {profile.level})</p></div>
              </div>
              <div className="flex items-start gap-3">
                <Building2 className="w-4 h-4 text-gold-metallic shrink-0 mt-0.5" />
                <div><p className="text-ivory-subtle uppercase tracking-[0.12em] text-[10px]">Department / Team</p><p className="text-ivory mt-0.5">{profile.department}</p></div>
              </div>
              <div className="flex items-start gap-3">
                <Mail className="w-4 h-4 text-gold-metallic shrink-0 mt-0.5" />
                <div><p className="text-ivory-subtle uppercase tracking-[0.12em] text-[10px]">Official Email</p><p className="text-gold-champagne mt-0.5 break-all">{profile.email}</p></div>
              </div>
              <div className="flex items-start gap-3">
                <Phone className="w-4 h-4 text-gold-metallic shrink-0 mt-0.5" />
                <div><p className="text-ivory-subtle uppercase tracking-[0.12em] text-[10px]">Phone</p><p className="text-ivory mt-0.5">{profile.phone || "Not added yet"}</p></div>
              </div>
              <div className="flex items-start gap-3">
                <Cake className="w-4 h-4 text-gold-metallic shrink-0 mt-0.5" />
                <div><p className="text-ivory-subtle uppercase tracking-[0.12em] text-[10px]">Birthday</p><p className="text-ivory mt-0.5 tabular-nums">{profile.birthday ? formatDate(profile.birthday) : "Not added yet"}</p></div>
              </div>
              {profile.location && (
                <div className="flex items-start gap-3">
                  <Globe className="w-4 h-4 text-gold-metallic shrink-0 mt-0.5" />
                  <div><p className="text-ivory-subtle uppercase tracking-[0.12em] text-[10px]">Location</p><p className="text-ivory mt-0.5">{profile.location}</p></div>
                </div>
              )}
              <div className="flex items-start gap-3">
                <ShieldCheck className="w-4 h-4 text-gold-metallic shrink-0 mt-0.5" />
                <div>
                  <p className="text-ivory-subtle uppercase tracking-[0.12em] text-[10px]">Reports To</p>
                  <p className="text-ivory mt-0.5">
                    {profile.reportsToEmail ? `${profile.reportsToTitle || "Executive"} (${profile.reportsToEmail})` : "Executive Owner / Board"}
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Globe className="w-4 h-4 text-gold-metallic shrink-0 mt-0.5" />
                <div><p className="text-ivory-subtle uppercase tracking-[0.12em] text-[10px]">Email Verified</p><p className="text-ivory mt-0.5">{profile.emailVerified ? "Verified" : "Pending Verification"}</p></div>
              </div>
            </div>
          </div>

          {profile.directReports.length > 0 && (
            <div className="aestra-card p-6 space-y-3">
              <div className="flex items-center gap-2 border-b border-border-subtle pb-3">
                <Users className="w-4 h-4 text-gold-metallic" />
                <h3 className="font-serif text-xl text-ivory">Direct Reports ({profile.directReports.length})</h3>
              </div>
              <div className="space-y-2.5">
                {profile.directReports.map((dr) => (
                  <div key={dr.title} className="border border-border-subtle bg-forest-deep p-3 rounded-[2px] text-xs">
                    <p className="text-ivory font-medium">L{dr.level} · {dr.title}</p>
                    <p className="text-ivory-muted">{dr.department} · {dr.email || "Vacant"}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Assigned Permissions List — dot-free human labels */}
      <div className="aestra-card p-6 sm:p-8 space-y-4">
        <h3 className="font-serif text-2xl text-ivory border-b border-border-subtle pb-3">
          Assigned Roles &amp; Permissions ({profile.permissions.length})
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {profile.permissions.map((perm) => (
            <div key={perm.code} className="border border-border-subtle bg-forest-deep p-4 rounded-[2px]">
              <p className="text-[11px] uppercase tracking-[0.12em] text-gold-champagne font-medium">
                {formatPermissionLabel(perm.code)}
              </p>
              <p className="text-xs text-ivory-muted mt-1 leading-relaxed">{perm.description}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
