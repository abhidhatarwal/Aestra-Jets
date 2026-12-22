import Link from "next/link";
import { getSessionUser } from "@/lib/auth/session";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import { StatCard, StatusBadge, Eyebrow, GoldDivider } from "@/components/ui/brand-primitives";
import { daysUntil, formatDate } from "@/lib/utils";
import { ArrowRight, AlertTriangle } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function ProfessionalOverviewPage() {
  const user = await getSessionUser();
  if (!user) return null;

  if (user.isEphemeral) {
    return (
      <div className="space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <Eyebrow>Welcome Back</Eyebrow>
            <h1 className="font-serif text-3xl sm:text-4xl text-ivory font-light mt-1">{user.fullName}</h1>
            <div className="flex flex-wrap items-center gap-3 mt-3">
              <StatusBadge status="draft" />
              <StatusBadge status="available" />
            </div>
          </div>
          <Link href="/professional/profile" className="aestra-btn-primary">
            Update Profile &amp; Qualifications <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
        <GoldDivider />
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          <StatCard label="Profile Completion" value="0%" hint="40% minimum to submit for review" accent />
          <StatCard label="Open Opportunities" value={0} hint="Published assignments accepting applications" />
          <StatCard label="My Applications" value={0} hint="0 pending invitation(s)" />
          <StatCard label="Total Flight Hours" value="0" hint="0 PIC hrs" />
        </div>
        <div className="border border-gold-antique/45 bg-gold-antique/10 p-5 rounded-[2px] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-gold-champagne shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-medium text-ivory">Verification Submission Required</p>
              <p className="text-xs text-ivory-muted mt-1">
                This is exactly what a newly signed-up Pilot or Cabin Crew member sees before completing qualifications and uploading documents.
              </p>
            </div>
          </div>
          <Link href="/professional/profile" className="aestra-btn-secondary shrink-0 !py-2">Complete Onboarding</Link>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="aestra-card p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-2xl text-ivory">Active &amp; Upcoming Assignments</h2>
              <Link href="/professional/assignments" className="text-xs text-gold-champagne hover:underline">View All</Link>
            </div>
            <p className="text-xs text-ivory-muted py-6">No active assignments scheduled yet.</p>
          </div>
          <div className="aestra-card p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-2xl text-ivory">Document Expiry Monitor</h2>
              <Link href="/professional/documents" className="text-xs text-gold-champagne hover:underline">Manage Docs</Link>
            </div>
            <p className="text-xs text-ivory-muted py-6">Upload licences and medicals to enable expiry tracking.</p>
          </div>
        </div>
      </div>
    );
  }

  if (!user.professionalProfileId) return null;

  const sb = getSupabaseAdmin();
  const [profRes, oppRes, appRes, bookRes, docRes, invRes] = await Promise.all([
    sb.from("professional_profiles").select("*").eq("id", user.professionalProfileId).maybeSingle(),
    sb.from("crew_requirements").select("id", { count: "exact", head: true }).in("status", ["published", "receiving_applications"]).is("deleted_at", null),
    sb.from("applications").select("id", { count: "exact", head: true }).eq("professional_id", user.professionalProfileId),
    sb.from("bookings").select("*, operator_organisations(company_name)").eq("professional_id", user.professionalProfileId).in("status", ["terms_review", "checks_pending", "confirmed", "in_progress"]).order("start_date").limit(5),
    sb.from("professional_documents").select("id, title, category, status, expiry_date").eq("professional_id", user.professionalProfileId).is("deleted_at", null).not("expiry_date", "is", null).order("expiry_date").limit(5),
    sb.from("invitations").select("id", { count: "exact", head: true }).eq("professional_id", user.professionalProfileId).eq("status", "pending"),
  ]);

  const profile = (profRes.data || {}) as Record<string, unknown>;
  const upcomingBookings = (bookRes.data || []) as Record<string, unknown>[];
  const expiringDocs = (docRes.data || []) as Array<{ id: string; title: string; expiry_date: string; status: string }>;

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <Eyebrow>Welcome Back</Eyebrow>
          <h1 className="font-serif text-3xl sm:text-4xl text-ivory font-light mt-1">{user.fullName}</h1>
          <div className="flex flex-wrap items-center gap-3 mt-3">
            <StatusBadge status={String(profile.verification_status || "draft")} />
            <StatusBadge status={String(profile.availability_status || "available")} />
          </div>
        </div>
        <Link href="/professional/profile" className="aestra-btn-primary">
          Update Profile & Qualifications <ArrowRight className="w-4 h-4" />
        </Link>
      </div>

      <GoldDivider />

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard label="Profile Completion" value={`${Number(profile.profile_completion_pct || 0)}%`} hint="40% minimum to submit for review" accent />
        <StatCard label="Open Opportunities" value={oppRes.count ?? 0} hint="Published assignments accepting applications" />
        <StatCard label="My Applications" value={appRes.count ?? 0} hint={`${invRes.count ?? 0} pending invitation(s)`} />
        <StatCard label="Total Flight Hours" value={Number(profile.total_flight_hours || 0).toLocaleString()} hint={`${Number(profile.pic_hours || 0).toLocaleString()} PIC hrs`} />
      </div>

      {profile.verification_status === "draft" && (
        <div className="border border-gold-antique/45 bg-gold-antique/10 p-5 rounded-[2px] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-gold-champagne shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-medium text-ivory">Verification Submission Required</p>
              <p className="text-xs text-ivory-muted mt-1">
                Complete your qualifications, upload required licences and medicals, and submit your profile for verification review.
              </p>
            </div>
          </div>
          <Link href="/professional/profile" className="aestra-btn-secondary shrink-0 !py-2">Complete Onboarding</Link>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="aestra-card p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-2xl text-ivory">Active & Upcoming Assignments</h2>
            <Link href="/professional/assignments" className="text-xs text-gold-champagne hover:underline">View All</Link>
          </div>
          {upcomingBookings.length === 0 ? (
            <p className="text-xs text-ivory-muted py-6">No active assignments scheduled yet.</p>
          ) : (
            <div className="space-y-3">
              {upcomingBookings.map((b) => (
                <div key={String(b.id)} className="border border-border-subtle bg-forest-deep p-4 rounded-[2px] flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm text-ivory font-medium">
                      {String(b.booking_reference)} · {(b.operator_organisations as { company_name?: string } | null)?.company_name || ""}
                    </p>
                    <p className="text-xs text-ivory-muted mt-1 tabular-nums">
                      {formatDate(String(b.start_date))} — {formatDate(String(b.end_date))} · {String(b.reporting_location)}
                    </p>
                  </div>
                  <StatusBadge status={String(b.status)} />
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="aestra-card p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-2xl text-ivory">Document Expiry Monitor</h2>
            <Link href="/professional/documents" className="text-xs text-gold-champagne hover:underline">Manage Docs</Link>
          </div>
          {expiringDocs.length === 0 ? (
            <p className="text-xs text-ivory-muted py-6">Upload licences and medicals to enable expiry tracking.</p>
          ) : (
            <div className="space-y-3">
              {expiringDocs.map((d) => {
                const days = daysUntil(d.expiry_date);
                return (
                  <div key={d.id} className="border border-border-subtle bg-forest-deep p-4 rounded-[2px] flex items-center justify-between gap-3">
                    <div>
                      <p className="text-sm text-ivory">{d.title}</p>
                      <p className={`text-xs mt-1 tabular-nums ${days !== null && days < 30 ? "text-amber-300" : "text-ivory-muted"}`}>
                        Expires {formatDate(d.expiry_date)} {days !== null ? `(${days} days remaining)` : ""}
                      </p>
                    </div>
                    <StatusBadge status={d.status} />
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
