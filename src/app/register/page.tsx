"use client";

import { useState, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AestraLogo, Eyebrow, GoldDivider } from "@/components/ui/brand-primitives";
import { Building2, Plane, X } from "lucide-react";
import { cn } from "@/lib/utils";

function RegisterForm() {
  const router = useRouter();
  const params = useSearchParams();
  const initialRole = params.get("role") === "operator" ? "operator" : "professional";

  const [role, setRole] = useState<"operator" | "professional">(initialRole);
  const [form, setForm] = useState({
    fullName: "",
    email: "",
    phone: "",
    password: "",
    professionalCategory: "captain",
    customRole: "",
    companyName: "",
    organisationType: "charter_operator",
    country: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, role }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Registration failed.");
      router.push(data.redirectTo || "/");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Registration failed.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-forest-deep flex items-center justify-center p-5 py-12">
      <div className="w-full max-w-xl luxury-frame bg-emerald-dark p-8 sm:p-10 relative">
        <Link
          href="/"
          aria-label="Close and return to homepage"
          title="Back to Homepage"
          className="absolute top-4 right-4 z-10 h-9 w-9 flex items-center justify-center rounded-full border border-border-subtle bg-forest-deep/70 text-ivory-muted hover:text-gold-champagne hover:border-gold-antique/60 transition-colors"
        >
          <X className="w-4 h-4" />
        </Link>
        <div className="flex flex-col items-center text-center mb-8">
          <Link href="/">
            <AestraLogo size="md" />
          </Link>
          <Eyebrow className="mt-4">Onboarding</Eyebrow>
          <h1 className="font-serif text-3xl sm:text-4xl text-ivory mt-2">
            Join the Aestra Jets Network
          </h1>
          <GoldDivider align="center" className="mt-4" />
        </div>

        {/* Role selection (Administrator self-registration strictly prohibited) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
          <button
            type="button"
            onClick={() => setRole("professional")}
            className={cn(
              "p-4 border rounded-[2px] text-left transition-colors flex items-start gap-3",
              role === "professional"
                ? "border-gold-antique bg-forest-rich text-ivory"
                : "border-border-subtle bg-forest-deep/60 text-ivory-muted hover:border-gold-antique/40"
            )}
          >
            <Plane className="w-5 h-5 text-gold-metallic shrink-0 mt-0.5" />
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.14em]">Aviation Professional</p>
              <p className="text-[11px] text-ivory-muted mt-1">Pilots, cabin crew & specialists</p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setRole("operator")}
            className={cn(
              "p-4 border rounded-[2px] text-left transition-colors flex items-start gap-3",
              role === "operator"
                ? "border-gold-antique bg-forest-rich text-ivory"
                : "border-border-subtle bg-forest-deep/60 text-ivory-muted hover:border-gold-antique/40"
            )}
          >
            <Building2 className="w-5 h-5 text-gold-metallic shrink-0 mt-0.5" />
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.14em]">Aviation Operator</p>
              <p className="text-[11px] text-ivory-muted mt-1">Owners, charter & corporate depts</p>
            </div>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="aestra-label">Full Name *</label>
              <input
                className="aestra-input"
                required
                value={form.fullName}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
              />
            </div>
            <div>
              <label className="aestra-label">Email Address *</label>
              <input
                type="email"
                className="aestra-input"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="aestra-label">Phone Number</label>
              <input
                className="aestra-input"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
              />
            </div>
            <div>
              <label className="aestra-label">Password (min 8 chars) *</label>
              <input
                type="password"
                className="aestra-input"
                required
                minLength={8}
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
              />
            </div>
          </div>

          {role === "professional" ? (
            <div className="space-y-4">
              <div>
                <label className="aestra-label">Primary Category *</label>
                <select
                  className="aestra-input"
                  value={form.professionalCategory}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      professionalCategory: e.target.value,
                      ...(e.target.value !== "other" ? { customRole: "" } : {}),
                    })
                  }
                >
                  <option value="captain">Captain</option>
                  <option value="first_officer">First Officer</option>
                  <option value="second_officer">Second Officer</option>
                  <option value="senior_cabin_crew">Senior Cabin Crew</option>
                  <option value="cabin_crew">Cabin Crew</option>
                  <option value="flight_instructor">Flight Instructor</option>
                  <option value="other">Other Aviation Specialist</option>
                </select>
              </div>
              {form.professionalCategory === "other" && (
                <div>
                  <label className="aestra-label">Specify Your Role *</label>
                  <input
                    className="aestra-input"
                    required
                    maxLength={120}
                    placeholder="e.g., Flight Engineer, Flight Dispatcher, Aviation Technician"
                    value={form.customRole}
                    onChange={(e) => setForm({ ...form, customRole: e.target.value })}
                  />
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              <div>
                <label className="aestra-label">Organisation / Flight Dept Name *</label>
                <input
                  className="aestra-input"
                  required
                  value={form.companyName}
                  onChange={(e) => setForm({ ...form, companyName: e.target.value })}
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="aestra-label">Organisation Type</label>
                  <select
                    className="aestra-input"
                    value={form.organisationType}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        organisationType: e.target.value,
                        ...(e.target.value !== "other" ? { customRole: "" } : {}),
                      })
                    }
                  >
                    <option value="charter_operator">Charter Operator</option>
                    <option value="private_aircraft_owner">Private Aircraft Owner</option>
                    <option value="aircraft_management">Aircraft Management Company</option>
                    <option value="corporate_flight_dept">Corporate Flight Department</option>
                    <option value="fractional_ownership">Fractional Ownership</option>
                    <option value="air_ambulance">Air Ambulance Operator</option>
                    <option value="government_vip">Government / VIP Aviation</option>
                    <option value="other">Other</option>
                  </select>
                </div>
                <div>
                  <label className="aestra-label">Country *</label>
                  <input
                    className="aestra-input"
                    required
                    value={form.country}
                    onChange={(e) => setForm({ ...form, country: e.target.value })}
                  />
                </div>
              </div>
              {form.organisationType === "other" && (
                <div>
                  <label className="aestra-label">Specify Organisation Role / Type *</label>
                  <input
                    className="aestra-input"
                    required
                    maxLength={120}
                    placeholder="e.g., Aviation Consultancy, Ferry Operations, Ground Support"
                    value={form.customRole}
                    onChange={(e) => setForm({ ...form, customRole: e.target.value })}
                  />
                </div>
              )}
            </div>
          )}

          {error && (
            <p className="text-xs text-red-200 border border-red-800/60 bg-red-950/50 px-3 py-2 rounded-[2px]">
              {error}
            </p>
          )}

          <button type="submit" disabled={loading} className="aestra-btn-primary w-full mt-2">
            {loading ? "Creating Account..." : "Create Account & Continue Onboarding"}
          </button>
        </form>

        <p className="text-[11px] text-ivory-subtle text-center mt-5 leading-relaxed">
          By registering, you acknowledge our{" "}
          <Link href="/legal/terms" className="text-gold-metallic hover:underline">Terms</Link> and{" "}
          <Link href="/legal/privacy" className="text-gold-metallic hover:underline">Privacy Policy</Link>.
          Accounts undergo verification before full marketplace access.
        </p>

        <div className="mt-5 pt-5 border-t border-border-subtle text-center text-xs text-ivory-muted">
          Already registered?{" "}
          <Link href="/login" className="text-gold-champagne hover:underline">
            Sign in
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function RegisterPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-forest-deep" />}>
      <RegisterForm />
    </Suspense>
  );
}
