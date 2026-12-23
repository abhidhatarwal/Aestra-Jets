"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import { usePathname } from "next/navigation";
import { Menu, X, User } from "lucide-react";
import { AestraLogo } from "@/components/ui/brand-primitives";
import { cn } from "@/lib/utils";

const DEFAULT_NAV_LINKS = [
  { href: "/about", label: "About", visible: true },
  { href: "/services", label: "Services", visible: true },
  { href: "/operators", label: "Operators", visible: true },
  { href: "/aircraft", label: "Aircraft", visible: true },
  { href: "/how-it-works", label: "How It Works", visible: true },
];

interface CurrentUserInfo {
  fullName: string;
  primaryRole: string;
  executiveTitle?: string | null;
  mustChangePassword?: boolean;
}

function getInitials(name: string): string {
  const parts = (name || "").trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "AJ";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function dashboardFor(role: string): string {
  if (role === "super_admin" || role === "admin_staff") return "/admin";
  if (role === "operator") return "/operator";
  return "/professional";
}

function readHintCookie(): CurrentUserInfo | null {
  if (typeof document === "undefined") return null;
  const match = document.cookie.match(/(?:^|;\s*)aestra_ui=([^;]+)/);
  if (!match) return null;
  const [role, initials] = decodeURIComponent(match[1]).split("|");
  if (!role) return null;
  return {
    fullName: initials || "AJ",
    primaryRole: role,
  };
}

let cachedHeaderUser: { user: CurrentUserInfo | null; expiresAt: number } | null = null;

export function PublicHeader({
  navLinks,
}: {
  navLinks?: Array<{ id?: string; label: string; href: string; visible?: boolean }>;
} = {}) {
  const [open, setOpen] = useState(false);
  const [sessionUser, setSessionUser] = useState<CurrentUserInfo | null>(
    () => (cachedHeaderUser && Date.now() < cachedHeaderUser.expiresAt ? cachedHeaderUser.user : null)
  );
  const pathname = usePathname();
  const visibleLinks = (navLinks && navLinks.length > 0 ? navLinks : DEFAULT_NAV_LINKS).filter(
    (item) => item.visible !== false
  );

  useEffect(() => {
    const hint = readHintCookie();
    if (hint) {
      setSessionUser(hint);
      return;
    }
    if (cachedHeaderUser && Date.now() < cachedHeaderUser.expiresAt) {
      setSessionUser(cachedHeaderUser.user);
      return;
    }
    let active = true;
    fetch("/api/auth/me")
      .then((r) => r.json())
      .then((d) => {
        const u = d?.user || null;
        cachedHeaderUser = { user: u, expiresAt: Date.now() + 60_000 };
        if (active) setSessionUser(u);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const targetHref = sessionUser
    ? sessionUser.mustChangePassword &&
      (sessionUser.primaryRole === "super_admin" || sessionUser.primaryRole === "admin_staff")
      ? "/admin/onboarding"
      : dashboardFor(sessionUser.primaryRole)
    : "/login";
  const targetLabel = sessionUser
    ? `${sessionUser.executiveTitle || sessionUser.fullName} — Open Dashboard`
    : "Sign In";

  return (
    <header className="sticky top-0 z-50 border-b border-border-subtle/80 bg-forest-deep/92 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-4">
        <Link href="/" className="hover:opacity-90 transition-opacity min-w-0 max-w-[calc(100%-6.5rem)] lg:max-w-none lg:shrink-0">
          <AestraLogo size="sm" showText />
        </Link>

        <nav className="hidden lg:flex items-center gap-5 xl:gap-7">
          {visibleLinks.map((item) => (
            <Link
              key={`${item.href}-${item.label}`}
              href={item.href}
              className={cn(
                "text-[11px] uppercase tracking-[0.14em] whitespace-nowrap transition-colors",
                pathname === item.href
                  ? "text-gold-champagne"
                  : "text-ivory-muted hover:text-ivory"
              )}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2.5 shrink-0">
          <Link
            href={targetHref}
            aria-label={targetLabel}
            title={targetLabel}
            className={cn(
              "h-10 w-10 flex items-center justify-center rounded-full border transition-colors",
              sessionUser
                ? "border-gold-antique bg-gold-antique text-forest-deep font-semibold text-xs tracking-wider hover:bg-gold-champagne"
                : "border-gold-antique/55 bg-forest-rich/70 text-gold-champagne hover:bg-gold-antique hover:text-forest-deep hover:border-gold-champagne"
            )}
          >
            {sessionUser ? (
              <span>{getInitials(sessionUser.fullName)}</span>
            ) : (
              <User className="w-4 h-4 stroke-[1.75]" />
            )}
          </Link>

          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className="lg:hidden h-10 w-10 flex items-center justify-center text-ivory-muted hover:text-gold-champagne border border-border-subtle rounded-[2px]"
            aria-label="Toggle navigation"
          >
            {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {open && (
        <div className="lg:hidden border-t border-border-subtle bg-forest-rich px-5 py-6">
          <nav className="flex flex-col space-y-3">
            {visibleLinks.map((item) => (
              <Link
                key={`${item.href}-${item.label}`}
                href={item.href}
                onClick={() => setOpen(false)}
                className="text-xs uppercase tracking-[0.18em] text-ivory-muted hover:text-gold-champagne py-1.5"
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>
      )}
    </header>
  );
}
