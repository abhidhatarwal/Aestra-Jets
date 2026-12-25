"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AestraLogo } from "@/components/ui/brand-primitives";
import { X } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // Keep already-authenticated users logged in and send them straight to their portal
  useEffect(() => {
    fetch("/api/auth/me", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => {
        const user = d?.user;
        const role = user?.primaryRole;
        if (!role) return;
        const dest =
          role === "super_admin" || role === "admin_staff"
            ? user.mustChangePassword
              ? "/admin/onboarding"
              : "/admin"
            : role === "operator"
              ? "/operator"
              : "/professional";
        router.replace(dest);
      })
      .catch(() => {});
  }, [router]);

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
            Sign in
          </h1>
          <p className="text-xs text-ivory-muted mt-1.5">
            Access your Aestra Jets portal
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="aestra-label">Email address</label>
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
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-[11px] font-medium text-ivory-muted tracking-[0.04em]">
                Password
              </label>
              <Link
                href="/forgot-password"
                className="text-[11px] text-ivory-subtle hover:text-gold-champagne transition-colors"
              >
                Forgot password?
              </Link>
            </div>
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
            <p className="text-xs text-red-200 border border-red-800/60 bg-red-950/40 px-3 py-2 rounded-[4px]">
              {error}
            </p>
          )}

          <button type="submit" disabled={loading} className="aestra-btn-primary w-full mt-2">
            {loading ? "Signing in..." : "Sign in"}
          </button>
        </form>

        <div className="mt-6 pt-5 border-t border-ivory/[0.08] text-center text-xs text-ivory-muted">
          New to Aestra Jets?{" "}
          <Link href="/register" className="text-gold-champagne hover:underline">
            Create an account
          </Link>
        </div>
      </div>
    </div>
  );
}
