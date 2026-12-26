"use client";

import { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AestraLogo } from "@/components/ui/brand-primitives";
import { Building2, Plane, X, Lock, MailCheck, ArrowLeft } from "lucide-react";
import { cn } from "@/lib/utils";

const DRAFT_KEY = "aestra_register_draft_v1";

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
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState<"form" | "otp">("form");
  const [otp, setOtp] = useState("");
  const [cooldown, setCooldown] = useState(0);
  const [draftRestored, setDraftRestored] = useState(false);

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = window.setInterval(() => setCooldown((c) => Math.max(0, c - 1)), 1000);
    return () => window.clearInterval(t);
  }, [cooldown]);

  // Restore non-sensitive fields only (never stores password)
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(DRAFT_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && typeof parsed === "object") {
          if (parsed.role === "operator" || parsed.role === "professional") {
            setRole(params.get("role") ? initialRole : parsed.role);
          }
          setForm((prev) => ({
            ...prev,
            fullName: parsed.fullName || "",
            email: parsed.email || "",
            phone: parsed.phone || "",
            professionalCategory: parsed.professionalCategory || prev.professionalCategory,
            customRole: parsed.customRole || "",
            companyName: parsed.companyName || "",
            organisationType: parsed.organisationType || prev.organisationType,
            country: parsed.country || "",
          }));
          if (parsed.fullName || parsed.email || parsed.companyName) {
            setDraftRestored(true);
          }
        }
      }
    } catch {
      // ignore storage errors
    }
  }, [initialRole, params]);

  useEffect(() => {
    try {
      if (form.fullName || form.email || form.phone || form.companyName || form.country) {
        window.localStorage.setItem(
          DRAFT_KEY,
          JSON.stringify({
            role,
            fullName: form.fullName,
            email: form.email,
            phone: form.phone,
            professionalCategory: form.professionalCategory,
            customRole: form.customRole,
            companyName: form.companyName,
            organisationType: form.organisationType,
            country: form.country,
          })
        );
      }
    } catch {
      // ignore
    }
  }, [role, form]);

  async function completeRegistration(otpCode?: string) {
    const res = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, role, ...(otpCode ? { otp: otpCode } : {}) }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Registration failed.");
    try {
      window.localStorage.removeItem(DRAFT_KEY);
    } catch {
      // ignore
    }
    router.push(data.redirectTo || "/");
    router.refresh();
  }

  async function requestOtp() {
    const res = await fetch("/api/auth/register/send-otp", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, role }),
    });
    const data = await res.json();
    if (!res.ok) {
      if (data.retryAfterSec) setCooldown(Number(data.retryAfterSec));
      throw new Error(data.error || "Unable to send verification code.");
    }
    return data as { otpRequired?: boolean; resendAfterSec?: number };
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    setNotice("");
    try {
      const otpRes = await requestOtp();
      if (otpRes.otpRequired === false) {
        await completeRegistration();
        return;
      }
      setCooldown(Number(otpRes.resendAfterSec || 60));
      setOtp("");
      setStep("otp");
      setNotice(`We sent a 6-digit verification code to ${form.email.trim().toLowerCase()}.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to send verification code.");
    } finally {
      setLoading(false);
    }
  }

  async function handleVerifyOtp(e: React.FormEvent) {
    e.preventDefault();
    const cleanOtp = otp.replace(/\D/g, "").slice(0, 6);
    if (cleanOtp.length !== 6) {
      setError("Please enter the full 6-digit code.");
      return;
    }
    setLoading(true);
    setError("");
    try {
      await completeRegistration(cleanOtp);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Verification failed.");
    } finally {
      setLoading(false);
    }
  }

  async function handleResendOtp() {
    if (cooldown > 0 || loading) return;
    setLoading(true);
    setError("");
    setNotice("");
    try {
      const otpRes = await requestOtp();
      setCooldown(Number(otpRes.resendAfterSec || 60));
      setOtp("");
      setNotice("A fresh verification code has been sent.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to resend code.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-forest-deep flex items-center justify-center p-5 py-10">
      <div className="w-full max-w-xl bg-[#0c1a12] border border-ivory/[0.09] rounded-[6px] p-7 sm:p-9 relative">
        <Link
          href="/"
          aria-label="Close and return to homepage"
          title="Back to Homepage"
          className="absolute top-4 right-4 z-10 h-8 w-8 flex items-center justify-center rounded-full border border-ivory/15 text-ivory-muted hover:text-ivory hover:border-ivory/35 transition-colors"
        >
          <X className="w-4 h-4" />
        </Link>

        <div className="flex flex-col items-center text-center mb-7">
          <Link href="/" className="hover:opacity-90 transition-opacity">
            <AestraLogo size="md" />
          </Link>
          <h1 className="font-serif text-3xl sm:text-4xl font-light text-ivory mt-4 tracking-[-0.02em]">
            {step === "otp" ? "Verify your email" : "Create your account"}
          </h1>
          <p className="text-xs text-ivory-muted mt-1.5">
            {step === "otp"
              ? "Enter the 6-digit code sent to your inbox"
              : "Select your profile type to begin onboarding"}
          </p>
        </div>

        {step === "otp" ? (
          <form onSubmit={handleVerifyOtp} className="space-y-5">
            <div className="flex flex-col items-center text-center gap-2 py-2">
              <div className="h-11 w-11 rounded-full border border-gold-antique/40 bg-gold-antique/10 flex items-center justify-center text-gold-champagne">
                <MailCheck className="w-5 h-5" />
              </div>
              <p className="text-xs text-ivory-muted max-w-sm leading-relaxed">
                {notice || `We sent a 6-digit verification code to ${form.email.trim().toLowerCase()}.`}
              </p>
            </div>

            <div>
              <label className="aestra-label text-center">6-digit verification code</label>
              <input
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={6}
                autoFocus
                placeholder="000000"
                className="aestra-input text-center font-mono text-2xl tracking-[0.42em] pl-[0.42em] py-3.5"
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))}
              />
              <p className="text-[11px] text-ivory-subtle text-center mt-2">
                Code expires in 10 minutes. Check your spam folder if you do not see it.
              </p>
            </div>

            {error && (
              <p className="text-xs text-red-200 border border-red-800/60 bg-red-950/40 px-3 py-2 rounded-[4px] text-center">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading || otp.length !== 6}
              className="aestra-btn-primary w-full"
            >
              {loading ? "Verifying..." : "Verify & create account"}
            </button>

            <div className="flex items-center justify-between text-xs pt-1">
              <button
                type="button"
                onClick={() => {
                  setStep("form");
                  setError("");
                  setNotice("");
                }}
                className="inline-flex items-center gap-1 text-ivory-muted hover:text-ivory transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" /> Edit details
              </button>
              <button
                type="button"
                disabled={cooldown > 0 || loading}
                onClick={handleResendOtp}
                className="text-gold-champagne hover:underline disabled:text-ivory-subtle disabled:no-underline disabled:cursor-not-allowed"
              >
                {cooldown > 0 ? `Resend in ${cooldown}s` : "Resend code"}
              </button>
            </div>
          </form>
        ) : (
          <>
            {/* Role selection */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mb-6">
              <button
                type="button"
                onClick={() => setRole("professional")}
                className={cn(
                  "p-3.5 border rounded-[6px] text-left transition-colors flex items-start gap-3",
                  role === "professional"
                    ? "border-gold-antique/60 bg-gold-antique/[0.08] text-ivory"
                    : "border-ivory/10 bg-forest-deep/50 text-ivory-muted hover:border-ivory/25"
                )}
              >
                <Plane className="w-4 h-4 text-gold-metallic shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs font-semibold">Aviation Professional</p>
                  <p className="text-[11px] text-ivory-subtle mt-0.5">Pilots, cabin crew &amp; specialists</p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setRole("operator")}
                className={cn(
                  "p-3.5 border rounded-[6px] text-left transition-colors flex items-start gap-3",
                  role === "operator"
                    ? "border-gold-antique/60 bg-gold-antique/[0.08] text-ivory"
                    : "border-ivory/10 bg-forest-deep/50 text-ivory-muted hover:border-ivory/25"
                )}
              >
                <Building2 className="w-4 h-4 text-gold-metallic shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs font-semibold">Aviation Operator</p>
                  <p className="text-[11px] text-ivory-subtle mt-0.5">Owners, charter &amp; flight depts</p>
                </div>
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {draftRestored && (
                <p className="text-[11px] text-ivory-subtle">
                  Draft restored automatically (password not saved).
                </p>
              )}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="aestra-label">Full name *</label>
                  <input
                    className="aestra-input"
                    required
                    value={form.fullName}
                    onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                  />
                </div>
                <div>
                  <label className="aestra-label">Email address *</label>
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
                  <label className="aestra-label">Phone number</label>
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
                    <label className="aestra-label">Primary category *</label>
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
                      <label className="aestra-label">Specify your role *</label>
                      <input
                        className="aestra-input"
                        required
                        maxLength={120}
                        placeholder="e.g., Flight Engineer, Flight Dispatcher"
                        value={form.customRole}
                        onChange={(e) => setForm({ ...form, customRole: e.target.value })}
                      />
                    </div>
                  )}
                </div>
              ) : (
                <div className="space-y-4">
                  <div>
                    <label className="aestra-label">Organisation / flight dept name *</label>
                    <input
                      className="aestra-input"
                      required
                      value={form.companyName}
                      onChange={(e) => setForm({ ...form, companyName: e.target.value })}
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="aestra-label">Organisation type</label>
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
                      <label className="aestra-label">Specify organisation type *</label>
                      <input
                        className="aestra-input"
                        required
                        maxLength={120}
                        placeholder="e.g., Aviation Consultancy, Ferry Operations"
                        value={form.customRole}
                        onChange={(e) => setForm({ ...form, customRole: e.target.value })}
                      />
                    </div>
                  )}
                </div>
              )}

              {error && (
                <p className="text-xs text-red-200 border border-red-800/60 bg-red-950/40 px-3 py-2 rounded-[4px]">
                  {error}
                </p>
              )}

              <button type="submit" disabled={loading} className="aestra-btn-primary w-full mt-2">
                {loading ? "Sending verification code..." : "Send verification code"}
              </button>
            </form>
          </>
        )}

        <p className="flex items-center justify-center gap-1.5 text-[11px] text-ivory-subtle text-center mt-4">
          <Lock className="w-3 h-3 shrink-0" />
          <span>
            Confidential &amp; reviewed before access.{" "}
            <Link href="/legal/terms" className="text-gold-metallic hover:underline">Terms</Link>
            {" · "}
            <Link href="/legal/privacy" className="text-gold-metallic hover:underline">Privacy</Link>
          </span>
        </p>

        <div className="mt-5 pt-5 border-t border-ivory/[0.08] text-center text-xs text-ivory-muted">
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
