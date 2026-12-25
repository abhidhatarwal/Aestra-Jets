"use client";

import { useState } from "react";
import Link from "next/link";
import { X } from "lucide-react";
import { AestraLogo } from "@/components/ui/brand-primitives";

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
      <div className="w-full max-w-md bg-[#0c1a12] border border-ivory/[0.09] rounded-[6px] p-7 sm:p-9 relative">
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
          <h1 className="font-serif text-3xl font-light text-ivory mt-5 tracking-[-0.02em]">
            Reset password
          </h1>
          <p className="text-xs text-ivory-muted mt-1.5">
            Enter your registered email to receive a recovery link
          </p>
        </div>
        <form onSubmit={submit} className="space-y-4">
          <div>
            <label className="aestra-label">Registered email</label>
            <input
              type="email"
              required
              className="aestra-input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@organisation.com"
            />
          </div>
          {message && (
            <p className="text-xs text-gold-champagne border border-gold-antique/40 bg-gold-antique/10 px-3 py-2 rounded-[4px]">
              {message}
            </p>
          )}
          {error && (
            <p className="text-xs text-red-200 border border-red-800/60 bg-red-950/40 px-3 py-2 rounded-[4px]">
              {error}
            </p>
          )}
          <button type="submit" disabled={loading} className="aestra-btn-primary w-full">
            {loading ? "Sending link..." : "Send recovery link"}
          </button>
        </form>
        <div className="mt-6 pt-5 border-t border-ivory/[0.08] text-center text-xs text-ivory-muted">
          <Link href="/login" className="text-gold-champagne hover:underline">
            Back to sign in
          </Link>
        </div>
      </div>
    </div>
  );
}
