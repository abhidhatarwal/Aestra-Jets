import Link from "next/link";
import { getSessionUser } from "@/lib/auth/session";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import { StatCard, StatusBadge, Eyebrow, GoldDivider } from "@/components/ui/brand-primitives";
import { AlertTriangle, ArrowRight } from "lucide-react";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function OperatorOverviewPage() {
  const user = await getSessionUser();
  if (!user) return null;

  if (user.isEphemeral) {
    return (
      <div className="space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <Eyebrow>Flight Department Overview</Eyebrow>
            <h1 className="font-serif text-3xl sm:text-4xl text-ivory font-light mt-1">
              Operator Portal
            </h1>
            <div className="mt-3"><StatusBadge status="draft" /></div>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link href="/operator/marketplace" className="aestra-btn-secondary">Find Professionals</Link>
            <Link href="/operator/requirements" className="aestra-btn-primary">Create Requirement <ArrowRight className="w-4 h-4" /></Link>
          </div>
        </div>
        <GoldDivider />
        <div className="border border-gold-antique/45 bg-gold-antique/10 p-5 rounded-[2px] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-gold-champagne shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-medium text-ivory">Organisation Verification Pending</p>
              <p className="text-xs text-ivory-muted mt-1">
                Complete your organisation profile and submit for verification to unlock full marketplace access and publish live requirements.
              </p>
            </div>
          </div>
          <Link href="/operator/settings" className="aestra-btn-secondary shrink-0 !py-2">Verify Organisation</Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          <StatCard label="Active Requirements" value={0} accent />
          <StatCard label="Verified Crew Pool" value={0} hint="Approved profiles in marketplace" />
          <StatCard label="Pending Reviews" value={0} hint="Applications awaiting review" />
          <StatCard label="Active Bookings" value={0} />
        </div>
        <div className="aestra-card p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-2xl text-ivory">Recent Bookings</h2>
            <Link href="/operator/bookings" className="text-xs text-gold-champagne hover:underline">Manage All</Link>
          </div>
          <p className="text-xs text-ivory-muted py-6">No bookings created yet.</p>
        </div>
      </div>
    );
  }

  if (!user.organisationId) return null;
  const sb = getSupabaseAdmin();

  const [orgRes, reqRes, crewRes, bookRes, recentRes, myReqIdsRes] = await Promise.all([
    sb.from("operator_organisations").select("*").eq("id", user.organisationId).maybeSingle(),
    sb.from("crew_requirements").select("id", { count: "exact", head: true }).eq("organisation_id", user.organisationId).in("status", ["published", "receiving_applications", "under_review", "shortlisted"]).is("deleted_at", null),
    sb.from("professional_profiles").select("id", { count: "exact", head: true }).eq("verification_status", "approved").is("deleted_at", null),
    sb.from("bookings").select("id", { count: "exact", head: true }).eq("organisation_id", user.organisationId).in("status", ["terms_review", "checks_pending", "confirmed", "in_progress"]),
    sb.from("bookings").select("*, professional_profiles(users(full_name))").eq("organisation_id", user.organisationId).order("created_at", { ascending: false }).limit(5),
    sb.from("crew_requirements").select("id").eq("organisation_id", user.organisationId),
  ]);

  let pendingAppsCount = 0;
  const reqIds = (myReqIdsRes.data || []).map((r) => r.id);
  if (reqIds.length > 0) {
    const { count } = await sb
      .from("applications")
      .select("id", { count: "exact", head: true })
      .in("requirement_id", reqIds)
      .in("status", ["applied", "under_review", "shortlisted"]);
    pendingAppsCount = count ?? 0;
  }

  const org = (orgRes.data || {}) as Record<string, unknown>;
  const recentBookings = (recentRes.data || []) as Record<string, unknown>[];

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <Eyebrow>Flight Department Overview</Eyebrow>
          <h1 className="font-serif text-3xl sm:text-4xl text-ivory font-light mt-1">
            {String(org.company_name || "Operator Portal")}
          </h1>
          <div className="mt-3"><StatusBadge status={String(org.verification_status || "draft")} /></div>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link href="/operator/marketplace" className="aestra-btn-secondary">Find Professionals</Link>
          <Link href="/operator/requirements" className="aestra-btn-primary">Create Requirement <ArrowRight className="w-4 h-4" /></Link>
        </div>
      </div>

      <GoldDivider />

      {org.verification_status !== "approved" && (
        <div className="border border-gold-antique/45 bg-gold-antique/10 p-5 rounded-[2px] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-gold-champagne shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-medium text-ivory">Organisation Verification Pending</p>
              <p className="text-xs text-ivory-muted mt-1">
                Complete your organisation profile and submit for verification to unlock full marketplace access and publish live requirements.
              </p>
            </div>
          </div>
          <Link href="/operator/settings" className="aestra-btn-secondary shrink-0 !py-2">Verify Organisation</Link>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard label="Active Requirements" value={reqRes.count ?? 0} accent />
        <StatCard label="Verified Crew Pool" value={crewRes.count ?? 0} hint="Approved profiles in marketplace" />
        <StatCard label="Pending Reviews" value={pendingAppsCount} hint="Applications awaiting review" />
        <StatCard label="Active Bookings" value={bookRes.count ?? 0} />
      </div>

      <div className="aestra-card p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-serif text-2xl text-ivory">Recent Bookings</h2>
          <Link href="/operator/bookings" className="text-xs text-gold-champagne hover:underline">Manage All</Link>
        </div>
        {recentBookings.length === 0 ? (
          <p className="text-xs text-ivory-muted py-6">No bookings created yet.</p>
        ) : (
          <div className="space-y-3">
            {recentBookings.map((b) => (
              <div key={String(b.id)} className="border border-border-subtle bg-forest-deep p-4 rounded-[2px] flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm text-ivory font-medium">
                    {String(b.booking_reference)} · {((b.professional_profiles as { users?: { full_name?: string } } | null)?.users?.full_name) || "Crew"}
                  </p>
                  <p className="text-xs text-ivory-muted mt-1 tabular-nums">
                    {formatDate(String(b.start_date))} to {formatDate(String(b.end_date))} · {String(b.reporting_location)}
                  </p>
                </div>
                <StatusBadge status={String(b.status)} />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
