"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { AestraLogo, Eyebrow, GoldDivider } from "@/components/ui/brand-primitives";
import { KeyRound, UserCheck, LogOut, ShieldCheck, CheckCircle2 } from "lucide-react";

interface AccountInfo {
  email: string;
  fullName: string;
  phone: string;
  birthday: string;
  location: string;
  timezone: string;
  preferredLanguage: string;
  preferredContactMethod: string;
  designation: string;
  department: string;
  level: number;
}

const TIMEZONES = [
  "Asia/Kolkata",
  "UTC",
  "Asia/Dubai",
  "Europe/London",
  "Europe/Zurich",
  "America/New_York",
  "America/Los_Angeles",
  "Asia/Singapore",
];

export default function AdminOnboardingPage() {
  const router = useRouter();
  const [account, setAccount] = useState<AccountInfo | null>(null);
  const [form, setForm] = useState({
    newPassword: "",
    confirmPassword: "",
    fullName: "",
    phone: "",
    birthday: "",
    location: "",
    timezone: "Asia/Kolkata",
    preferredLanguage: "en",
    preferredContactMethod: "email",
    emailNotif: true,
    inAppNotif: true,
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/admin/onboarding", { cache: "no-store" })
      .then(async (r) => {
        const d = await r.json();
        if (!r.ok) throw new Error(d.error || "Unable to load onboarding details.");
        const a: AccountInfo = d.account;
        setAccount(a);
        setForm((prev) => ({
          ...prev,
          fullName: a.fullName && a.fullName !== a.designation ? a.fullName : "",
          phone: a.phone || "",
          birthday: a.birthday || "",
          location: a.location || "",
          timezone: a.timezone || "Asia/Kolkata",
          preferredLanguage: a.preferredLanguage || "en",
          preferredContactMethod: a.preferredContactMethod || "email",
        }));
      })
      .catch((e) => setError(e instanceof Error ? e.message : "Failed to load."))
      .finally(() => setLoading(false));
  }, []);

  async function handleSignOut() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (form.newPassword.length < 10) {
      setError("Your new password must be at least 10 characters long.");
      return;
    }
    if (form.newPassword !== form.confirmPassword) {
      setError("New password and confirmation do not match.");
      return;
    }

    setSaving(true);
    try {
      const res = await fetch("/api/admin/onboarding", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          newPassword: form.newPassword,
          confirmPassword: form.confirmPassword,
          fullName: form.fullName,
          phone: form.phone,
          birthday: form.birthday || null,
          location: form.location || null,
          timezone: form.timezone,
          preferredLanguage: form.preferredLanguage,
          preferredContactMethod: form.preferredContactMethod,
          notificationPreferences: {
            email: form.emailNotif,
            in_app: form.inAppNotif,
          },
        }),
      });
      const out = await res.json();
      if (!res.ok) throw new Error(out.error || "Unable to complete account setup.");
      router.replace(out.redirectTo || "/admin");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to complete setup.");
      setSaving(false);
    }
  }

  const pwdStrong = form.newPassword.length >= 10;
  const pwdMatch = pwdStrong && form.newPassword === form.confirmPassword;

  return (
    <div className="min-h-screen bg-forest-deep text-ivory flex flex-col">
      <header className="h-16 border-b border-border-subtle bg-forest-surface/90 px-5 sm:px-8 flex items-center justify-between">
        <AestraLogo size="sm" showText />
        <button
          type="button"
          onClick={handleSignOut}
          className="inline-flex items-center gap-2 px-3 py-1.5 border border-border-subtle text-ivory-muted text-[11px] uppercase tracking-[0.14em] rounded-[2px] hover:border-gold-antique/50 hover:text-ivory transition-colors"
        >
          <LogOut className="w-3.5 h-3.5" />
          Sign Out
        </button>
      </header>

      <main className="flex-1 flex items-center justify-center px-5 py-10">
        <div className="w-full max-w-2xl luxury-frame bg-emerald-dark p-6 sm:p-10 space-y-8">
          <div className="text-center space-y-2">
            <Eyebrow>First-Time Executive Setup</Eyebrow>
            <h1 className="font-serif text-3xl sm:text-4xl text-ivory font-light">
              Activate Your Account
            </h1>
            <GoldDivider align="center" className="pt-2" />
          </div>

          {loading ? (
            <p className="text-sm text-ivory-muted text-center py-6">Loading your assignment...</p>
          ) : (
            <>
              {account && (
                <div className="border border-gold-antique/35 bg-forest-deep/70 rounded-[2px] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                  <div>
                    <p className="text-[10px] uppercase tracking-[0.2em] text-gold-metallic">
                      Level {account.level} · {account.department}
                    </p>
                    <p className="font-serif text-2xl text-ivory mt-0.5">{account.designation}</p>
                    <p className="text-xs text-gold-champagne mt-0.5">{account.email}</p>
                  </div>
                  <div className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-gold-antique/40 bg-gold-antique/10 text-gold-champagne text-[10px] uppercase tracking-[0.14em] rounded-[2px] self-start sm:self-center">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    Setup Required
                  </div>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-8">
                {/* Step 1: Password */}
                <section className="space-y-4">
                  <div className="flex items-center gap-2 border-b border-border-subtle pb-2.5">
                    <KeyRound className="w-4 h-4 text-gold-metallic" />
                    <h2 className="font-serif text-xl text-ivory">1. Create Your Password</h2>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="aestra-label">New Password *</label>
                      <input
                        type="password"
                        required
                        minLength={10}
                        autoComplete="new-password"
                        className="aestra-input"
                        placeholder="Minimum 10 characters"
                        value={form.newPassword}
                        onChange={(e) => setForm({ ...form, newPassword: e.target.value })}
                      />
                    </div>
                    <div>
                      <label className="aestra-label">Confirm Password *</label>
                      <input
                        type="password"
                        required
                        minLength={10}
                        autoComplete="new-password"
                        className="aestra-input"
                        placeholder="Re-enter your new password"
                        value={form.confirmPassword}
                        onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
                      />
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-4 text-[11px]">
                    <span className={`inline-flex items-center gap-1.5 ${pwdStrong ? "text-gold-champagne" : "text-ivory-subtle"}`}>
                      <CheckCircle2 className="w-3.5 h-3.5" /> At least 10 characters
                    </span>
                    <span className={`inline-flex items-center gap-1.5 ${pwdMatch ? "text-gold-champagne" : "text-ivory-subtle"}`}>
                      <CheckCircle2 className="w-3.5 h-3.5" /> Passwords match
                    </span>
                  </div>
                </section>

                {/* Step 2: Profile */}
                <section className="space-y-4">
                  <div className="flex items-center gap-2 border-b border-border-subtle pb-2.5">
                    <UserCheck className="w-4 h-4 text-gold-metallic" />
                    <h2 className="font-serif text-xl text-ivory">2. Complete Your Profile</h2>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="aestra-label">Full Name *</label>
                      <input
                        type="text"
                        required
                        minLength={2}
                        className="aestra-input"
                        placeholder="Your full name"
                        value={form.fullName}
                        onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                      />
                    </div>
                    <div>
                      <label className="aestra-label">Phone Number *</label>
                      <input
                        type="tel"
                        required
                        minLength={6}
                        className="aestra-input"
                        placeholder="+91 98XXXXXXXX"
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
                      <label className="aestra-label">Location (City, Country)</label>
                      <input
                        type="text"
                        className="aestra-input"
                        placeholder="e.g., New Delhi, India"
                        value={form.location}
                        onChange={(e) => setForm({ ...form, location: e.target.value })}
                      />
                    </div>
                    <div>
                      <label className="aestra-label">Timezone</label>
                      <select
                        className="aestra-input"
                        value={form.timezone}
                        onChange={(e) => setForm({ ...form, timezone: e.target.value })}
                      >
                        {TIMEZONES.map((tz) => (
                          <option key={tz} value={tz}>
                            {tz}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="aestra-label">Preferred Contact Method</label>
                      <select
                        className="aestra-input"
                        value={form.preferredContactMethod}
                        onChange={(e) =>
                          setForm({ ...form, preferredContactMethod: e.target.value })
                        }
                      >
                        <option value="email">Email</option>
                        <option value="phone">Phone</option>
                        <option value="both">Both Email &amp; Phone</option>
                      </select>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-6 pt-1 text-xs text-ivory-muted">
                    <label className="inline-flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={form.emailNotif}
                        onChange={(e) => setForm({ ...form, emailNotif: e.target.checked })}
                        className="accent-gold-antique"
                      />
                      Email notifications
                    </label>
                    <label className="inline-flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={form.inAppNotif}
                        onChange={(e) => setForm({ ...form, inAppNotif: e.target.checked })}
                        className="accent-gold-antique"
                      />
                      In-app notifications
                    </label>
                  </div>
                </section>

                {error && (
                  <p className="text-xs text-red-200 border border-red-800/60 bg-red-950/50 px-4 py-2.5 rounded-[2px]">
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={saving}
                  className="aestra-btn-primary w-full"
                >
                  {saving ? "Saving & Activating..." : "Save Password, Profile & Enter Portal"}
                </button>
              </form>
            </>
          )}
        </div>
      </main>
    </div>
  );
}
