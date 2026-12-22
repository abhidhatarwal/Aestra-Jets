"use client";

import { useState } from "react";
import Link from "next/link";
import { X } from "lucide-react";
import { AestraLogo, Eyebrow, GoldDivider } from "@/components/ui/brand-primitives";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    setMessage("");
    const res = await fetch("/api/auth/forgot-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });
    const out = await res.json();
    setLoading(false);
    if (!res.ok) setError(out.error || "Unable to request password reset.");
    else setMessage(out.message);
  }

  return (
    <div className="min-h-screen bg-forest-deep flex items-center justify-center p-5">
      <div className="w-full max-w-md luxury-frame bg-emerald-dark p-8 sm:p-10 relative">
        <Link
          href="/"
          aria-label="Close and return to homepage"
          title="Back to Homepage"
          className="absolute top-4 right-4 z-10 h-9 w-9 flex items-center justify-center rounded-full border border-border-subtle bg-forest-deep/70 text-ivory-muted hover:text-gold-champagne hover:border-gold-antique/60 transition-colors"
        >
          <X className="w-4 h-4" />
        </Link>
        <div className="flex flex-col items-center text-center mb-7">
          <Link href="/"><AestraLogo size="md" /></Link>
          <Eyebrow className="mt-4">Account Recovery</Eyebrow>
          <h1 className="font-serif text-3xl text-ivory mt-2">Reset Password</h1>
          <GoldDivider align="center" className="mt-4" />
        </div>
        <form onSubmit={submit} className="space-y-4">
          <div>
            <label className="aestra-label">Registered Email</label>
            <input type="email" required className="aestra-input" value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          {message && <p className="text-xs text-gold-champagne border border-gold-antique/40 bg-gold-antique/10 px-3 py-2 rounded-[2px]">{message}</p>}
          {error && <p className="text-xs text-red-200 border border-red-800/60 bg-red-950/50 px-3 py-2 rounded-[2px]">{error}</p>}
          <button type="submit" disabled={loading} className="aestra-btn-primary w-full">
            {loading ? "Sending Link..." : "Send Recovery Link"}
          </button>
        </form>
        <div className="mt-6 text-center text-xs text-ivory-muted">
          <Link href="/login" className="text-gold-champagne hover:underline">Back to Sign In</Link>
        </div>
      </div>
    </div>
  );
}
