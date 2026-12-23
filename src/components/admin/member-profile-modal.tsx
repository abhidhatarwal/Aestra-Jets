"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Eyebrow, StatusBadge } from "@/components/ui/brand-primitives";
import { formatDate, formatPermissionLabel } from "@/lib/utils";
import {
  X,
  Mail,
  Phone,
  Building2,
  MapPin,
  Cake,
  Globe,
  ShieldCheck,
  MessageSquare,
  UserCheck,
  Users,
  Award,
  Calendar,
} from "lucide-react";

interface MemberProfile {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  birthday: string;
  location: string;
  preferredContactMethod: string;
  timezone: string;
  preferredLanguage: string;
  status: string;
  emailVerified: boolean;
  isInternal: boolean;
  isAdvisor: boolean;
  isSelf: boolean;
  level: number | null;
  designation: string;
  department: string;
  specialty: string | null;
  termEndDate: string | null;
  reportsToEmail: string | null;
  reportsToTitle: string | null;
  reportsToUserId: string | null;
  directReports: Array<{
    userId: string | null;
    title: string;
    department: string;
    email: string | null;
    level: number;
  }>;
  permissions: Array<{ code: string; description: string }>;
  canMessage: boolean;
  canEmail: boolean;
}

function getInitials(name: string): string {
  const parts = (name || "").trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "AJ";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function MemberProfileModal({
  userId,
  onClose,
  onEmail,
  onMessage,
}: {
  userId: string | null;
  onClose: () => void;
  onEmail?: (email: string, fullName: string) => void;
  onMessage?: (userId: string) => void;
}) {
  const router = useRouter();
  const [activeId, setActiveId] = useState<string | null>(userId);
  const [profile, setProfile] = useState<MemberProfile | null>(null);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");

  useEffect(() => {
    setActiveId(userId);
  }, [userId]);

  useEffect(() => {
    if (!activeId) {
      setProfile(null);
      return;
    }
    let alive = true;
    setLoading(true);
    setErr("");
    fetch(`/api/admin/members/${encodeURIComponent(activeId)}`, { cache: "no-store" })
      .then(async (r) => {
        const d = await r.json();
        if (!r.ok) throw new Error(d.error || "Unable to load profile.");
        if (alive) setProfile(d.profile);
      })
      .catch((e) => {
        if (alive) setErr(e instanceof Error ? e.message : "Unable to load profile.");
      })
      .finally(() => {
        if (alive) setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, [activeId]);

  if (!userId) return null;

  async function handleMessageClick() {
    if (!profile) return;
    if (onMessage) {
      onMessage(profile.id);
      onClose();
      return;
    }
    const res = await fetch("/api/admin/messages", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "start_dm", targetUserId: profile.id }),
    });
    const out = await res.json();
    onClose();
    if (res.ok && out.conversationId) {
      router.push(`/admin/messages?c=${out.conversationId}`);
    } else {
      router.push("/admin/messages");
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl luxury-frame bg-emerald-dark p-6 sm:p-8 relative max-h-[90vh] overflow-y-auto space-y-6"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close profile"
          className="absolute top-4 right-4 h-8 w-8 flex items-center justify-center rounded-full border border-border-subtle text-ivory-muted hover:text-gold-champagne"
        >
          <X className="w-4 h-4" />
        </button>

        {loading ? (
          <div className="py-12 text-center text-sm text-ivory-muted">Loading profile...</div>
        ) : err ? (
          <div className="py-8 text-center text-xs text-red-200">{err}</div>
        ) : profile ? (
          <>
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center gap-4 border-b border-border-subtle pb-5 pr-8">
              <div className="h-16 w-16 rounded-full border border-gold-antique/60 bg-gold-antique/15 flex items-center justify-center text-lg font-serif text-gold-champagne shrink-0">
                {getInitials(profile.fullName)}
              </div>
              <div className="min-w-0 flex-1">
                <Eyebrow>
                  {profile.isAdvisor
                    ? "Advisory Board"
                    : profile.level && profile.level <= 4
                      ? `Level ${profile.level} · ${profile.department}`
                      : profile.department}
                </Eyebrow>
                <h2 className="font-serif text-2xl sm:text-3xl text-ivory mt-0.5 truncate">
                  {profile.fullName}
                </h2>
                <div className="flex flex-wrap items-center gap-2 mt-2">
                  <span className="text-xs text-gold-champagne font-medium">
                    {profile.designation}
                  </span>
                  <StatusBadge status={profile.status} />
                </div>
              </div>
            </div>

            {/* Quick Action Buttons */}
            {(profile.canMessage || profile.canEmail) && (
              <div className="flex flex-wrap gap-2.5">
                {profile.canMessage && (
                  <button
                    type="button"
                    onClick={handleMessageClick}
                    className="aestra-btn-primary !py-2 !px-4"
                  >
                    <MessageSquare className="w-4 h-4" />
                    Message
                  </button>
                )}
                {profile.canEmail && (
                  <button
                    type="button"
                    onClick={() => {
                      const e = profile.email;
                      const n = profile.fullName;
                      onClose();
                      if (onEmail) onEmail(e, n);
                    }}
                    className="aestra-btn-secondary !py-2 !px-4"
                  >
                    <Mail className="w-4 h-4" />
                    Send Email
                  </button>
                )}
              </div>
            )}

            {/* Profile Details Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="flex items-start gap-3 bg-forest-deep border border-border-subtle p-3.5 rounded-[2px]">
                <Mail className="w-4 h-4 text-gold-metallic shrink-0 mt-0.5" />
                <div className="min-w-0">
                  <p className="text-[10px] uppercase tracking-[0.12em] text-ivory-subtle">Email</p>
                  <p className="text-gold-champagne mt-0.5 break-all">{profile.email}</p>
                </div>
              </div>

              <div className="flex items-start gap-3 bg-forest-deep border border-border-subtle p-3.5 rounded-[2px]">
                <Phone className="w-4 h-4 text-gold-metallic shrink-0 mt-0.5" />
                <div>
                  <p className="text-[10px] uppercase tracking-[0.12em] text-ivory-subtle">Phone</p>
                  <p className="text-ivory mt-0.5">{profile.phone || "Not added yet"}</p>
                </div>
              </div>

              <div className="flex items-start gap-3 bg-forest-deep border border-border-subtle p-3.5 rounded-[2px]">
                <UserCheck className="w-4 h-4 text-gold-metallic shrink-0 mt-0.5" />
                <div>
                  <p className="text-[10px] uppercase tracking-[0.12em] text-ivory-subtle">Designation</p>
                  <p className="text-ivory mt-0.5">{profile.designation}</p>
                </div>
              </div>

              <div className="flex items-start gap-3 bg-forest-deep border border-border-subtle p-3.5 rounded-[2px]">
                <Building2 className="w-4 h-4 text-gold-metallic shrink-0 mt-0.5" />
                <div>
                  <p className="text-[10px] uppercase tracking-[0.12em] text-ivory-subtle">Department / Team</p>
                  <p className="text-ivory mt-0.5">{profile.department}</p>
                </div>
              </div>

              {profile.location && (
                <div className="flex items-start gap-3 bg-forest-deep border border-border-subtle p-3.5 rounded-[2px]">
                  <MapPin className="w-4 h-4 text-gold-metallic shrink-0 mt-0.5" />
                  <div>
                    <p className="text-[10px] uppercase tracking-[0.12em] text-ivory-subtle">Location</p>
                    <p className="text-ivory mt-0.5">{profile.location}</p>
                  </div>
                </div>
              )}

              {profile.birthday && (
                <div className="flex items-start gap-3 bg-forest-deep border border-border-subtle p-3.5 rounded-[2px]">
                  <Cake className="w-4 h-4 text-gold-metallic shrink-0 mt-0.5" />
                  <div>
                    <p className="text-[10px] uppercase tracking-[0.12em] text-ivory-subtle">Birthday</p>
                    <p className="text-ivory mt-0.5 tabular-nums">{formatDate(profile.birthday)}</p>
                  </div>
                </div>
              )}

              <div className="flex items-start gap-3 bg-forest-deep border border-border-subtle p-3.5 rounded-[2px]">
                <Globe className="w-4 h-4 text-gold-metallic shrink-0 mt-0.5" />
                <div>
                  <p className="text-[10px] uppercase tracking-[0.12em] text-ivory-subtle">Timezone</p>
                  <p className="text-ivory mt-0.5">{profile.timezone}</p>
                </div>
              </div>

              {profile.reportsToEmail && (
                <div className="flex items-start gap-3 bg-forest-deep border border-border-subtle p-3.5 rounded-[2px]">
                  <ShieldCheck className="w-4 h-4 text-gold-metallic shrink-0 mt-0.5" />
                  <div className="min-w-0">
                    <p className="text-[10px] uppercase tracking-[0.12em] text-ivory-subtle">Reports To</p>
                    {profile.reportsToUserId ? (
                      <button
                        type="button"
                        onClick={() => setActiveId(profile.reportsToUserId)}
                        className="text-gold-champagne hover:underline mt-0.5 text-left break-all"
                      >
                        {profile.reportsToTitle || "Executive"} ({profile.reportsToEmail})
                      </button>
                    ) : (
                      <p className="text-ivory mt-0.5 break-all">
                        {profile.reportsToTitle || "Executive"} ({profile.reportsToEmail})
                      </p>
                    )}
                  </div>
                </div>
              )}

              {profile.specialty && (
                <div className="flex items-start gap-3 bg-forest-deep border border-border-subtle p-3.5 rounded-[2px]">
                  <Award className="w-4 h-4 text-gold-metallic shrink-0 mt-0.5" />
                  <div>
                    <p className="text-[10px] uppercase tracking-[0.12em] text-ivory-subtle">Advisory Specialty</p>
                    <p className="text-ivory mt-0.5">{profile.specialty}</p>
                  </div>
                </div>
              )}

              {profile.termEndDate && (
                <div className="flex items-start gap-3 bg-forest-deep border border-border-subtle p-3.5 rounded-[2px]">
                  <Calendar className="w-4 h-4 text-gold-metallic shrink-0 mt-0.5" />
                  <div>
                    <p className="text-[10px] uppercase tracking-[0.12em] text-ivory-subtle">Term End Date</p>
                    <p className="text-ivory mt-0.5 tabular-nums">{formatDate(profile.termEndDate)}</p>
                  </div>
                </div>
              )}
            </div>

            {/* Direct Reports */}
            {profile.directReports.length > 0 && (
              <div className="space-y-2.5 border-t border-border-subtle pt-4">
                <p className="text-[10px] uppercase tracking-[0.18em] text-ivory-subtle flex items-center gap-1.5">
                  <Users className="w-3.5 h-3.5 text-gold-metallic" /> Direct Reports ({profile.directReports.length})
                </p>
                <div className="flex flex-wrap gap-2">
                  {profile.directReports.map((dr) =>
                    dr.userId ? (
                      <button
                        key={dr.title}
                        type="button"
                        onClick={() => setActiveId(dr.userId)}
                        className="px-3 py-1.5 bg-forest-deep border border-border-subtle hover:border-gold-antique/55 rounded-[2px] text-xs text-ivory hover:text-gold-champagne transition-colors"
                      >
                        {dr.title} <span className="text-ivory-subtle">· {dr.department}</span>
                      </button>
                    ) : (
                      <span
                        key={dr.title}
                        className="px-3 py-1.5 bg-forest-deep border border-border-subtle rounded-[2px] text-xs text-ivory-muted"
                      >
                        {dr.title} · {dr.department}
                      </span>
                    )
                  )}
                </div>
              </div>
            )}

            {/* Assigned Roles & Permissions */}
            {profile.permissions.length > 0 && (
              <div className="space-y-2.5 border-t border-border-subtle pt-4">
                <p className="text-[10px] uppercase tracking-[0.18em] text-ivory-subtle">
                  Roles &amp; Access ({profile.permissions.length})
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {profile.permissions.map((perm) => (
                    <span
                      key={perm.code}
                      title={perm.description}
                      className="px-2.5 py-1 bg-forest-deep border border-gold-antique/30 text-[10px] uppercase tracking-[0.08em] text-gold-champagne rounded-[2px]"
                    >
                      {formatPermissionLabel(perm.code)}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </>
        ) : null}
      </div>
    </div>
  );
}
