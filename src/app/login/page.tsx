"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AestraLogo, Eyebrow, GoldDivider } from "@/components/ui/brand-primitives";
import { ShieldCheck } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Sign in failed.");
      router.push(data.redirectTo || "/");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Sign in failed.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-forest-deep flex items-center justify-center p-5">
      <div className="w-full max-w-md luxury-frame bg-emerald-dark p-8 sm:p-10">
        <div className="flex flex-col items-center text-center mb-8">
          <Link href="/">
            <AestraLogo size="lg" />
          </Link>
          <Eyebrow className="mt-5">Secure Portal Access</Eyebrow>
          <h1 className="font-serif text-3xl text-ivory mt-2">Sign In to Aestra Jets</h1>
          <GoldDivider align="center" className="mt-4" />
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="aestra-label">Email Address</label>
            <input
              type="email"
              className="aestra-input"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@organisation.com"
            />
          </div>
          <div>
            <label className="aestra-label">Password</label>
            <input
              type="password"
              className="aestra-input"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
            />
          </div>

          {error && (
            <p className="text-xs text-red-200 border border-red-800/60 bg-red-950/50 px-3 py-2 rounded-[2px]">
              {error}
            </p>
          )}

          <button type="submit" disabled={loading} className="aestra-btn-primary w-full mt-2">
            {loading ? "Authenticating..." : "Sign In"}
          </button>
          <div className="text-right">
            <Link href="/forgot-password" className="text-[11px] text-ivory-muted hover:text-gold-champagne">
              Forgot password?
            </Link>
          </div>
        </form>

        <div className="mt-6 pt-6 border-t border-border-subtle text-center text-xs text-ivory-muted">
          New to Aestra Jets?{" "}
          <Link href="/register" className="text-gold-champagne hover:underline">
            Create an account
          </Link>
        </div>

        {process.env.NODE_ENV !== "production" && (
          <div className="mt-6 p-3.5 border border-gold-antique/25 bg-forest-deep/80 rounded-[2px] text-[11px] text-ivory-muted space-y-1.5">
            <p className="flex items-center gap-1.5 text-gold-metallic uppercase tracking-[0.16em] text-[10px] font-semibold">
              <ShieldCheck className="w-3.5 h-3.5" /> Local Development Test Accounts
            </p>
            <p>Admin: <code className="text-ivory">admin@aestrajets.dev</code> / <code className="text-ivory">AestraAdmin!2026</code></p>
            <p>Verify: <code className="text-ivory">verify@aestrajets.dev</code> / <code className="text-ivory">AestraVerify!2026</code></p>
            <p>Operator: <code className="text-ivory">ops@meridian-aviation.dev</code> / <code className="text-ivory">AestraOps!2026</code></p>
            <p>Captain: <code className="text-ivory">capt.arjun@aestrajets.dev</code> / <code className="text-ivory">AestraCrew!2026</code></p>
          </div>
        )}
      </div>
    </div>
  );
}
