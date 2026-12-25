"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence, useScroll, useSpring } from "framer-motion";
import { Menu, X, User } from "lucide-react";
import { AestraLogo } from "@/components/ui/brand-primitives";
import { cn } from "@/lib/utils";

const DEFAULT_NAV_LINKS = [
  { href: "/about", label: "Our Standards", visible: true },
  { href: "/services", label: "Capabilities", visible: true },
  { href: "/operators", label: "Flight Departments", visible: true },
  { href: "/aircraft", label: "Airframes", visible: true },
];

const LEGACY_LABEL_MAP: Record<string, string> = {
  "/about:About": "Our Standards",
  "/services:Services": "Capabilities",
  "/operators:Operators": "Flight Departments",
  "/aircraft:Aircraft": "Airframes",
};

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
  const [scrolled, setScrolled] = useState(false);
  const [sessionUser, setSessionUser] = useState<CurrentUserInfo | null>(
    () => (cachedHeaderUser && Date.now() < cachedHeaderUser.expiresAt ? cachedHeaderUser.user : null)
  );
  const pathname = usePathname();
  const { scrollYProgress } = useScroll();
  const progressScale = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 30,
    restDelta: 0.001,
  });
  const visibleLinks = (navLinks && navLinks.length > 0 ? navLinks : DEFAULT_NAV_LINKS)
    .filter((item) => item.visible !== false && item.href !== "/how-it-works")
    .map((item) => {
      const mapped = LEGACY_LABEL_MAP[`${item.href}:${item.label}`];
      return mapped ? { ...item, label: mapped } : item;
    });

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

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
    ? `${sessionUser.executiveTitle || sessionUser.fullName} (Open Dashboard)`
    : "Sign In";

  const mid = Math.ceil(visibleLinks.length / 2);
  const leftLinks = visibleLinks.slice(0, mid);
  const rightLinks = visibleLinks.slice(mid);

  const renderNavLink = (item: { id?: string; label: string; href: string }) => {
    const active = pathname === item.href;
    return (
      <Link
        key={`${item.href}-${item.label}`}
        href={item.href}
        className={cn(
          "relative py-2 text-[13px] font-medium whitespace-nowrap transition-colors",
          active ? "text-ivory" : "text-ivory-muted hover:text-ivory"
        )}
      >
        {item.label}
        {active && (
          <motion.span
            layoutId="nav-underline"
            transition={{ type: "spring", stiffness: 360, damping: 32 }}
            className="absolute inset-x-0 bottom-0 h-[1.5px] bg-gradient-to-r from-gold-antique/60 via-gold-champagne to-gold-antique/60 rounded-full"
          />
        )}
      </Link>
    );
  };

  return (
    <header
      className={cn(
        "sticky top-0 z-50 border-b transition-[background-color,border-color,box-shadow] duration-300",
        scrolled || open
          ? "border-ivory/[0.09] bg-[#07140d]/88 backdrop-blur-xl shadow-[0_8px_30px_rgba(0,0,0,0.28)]"
          : "border-transparent bg-forest-deep/40 backdrop-blur-md"
      )}
    >
      {/* Desktop: symmetrical centered-emblem header */}
      <div className="hidden lg:grid max-w-6xl mx-auto px-8 h-[76px] grid-cols-[1fr_auto_1fr] items-center gap-6">
        <nav aria-label="Primary navigation left" className="flex items-center justify-start gap-8">
          {leftLinks.map(renderNavLink)}
        </nav>

        <Link
          href="/"
          aria-label="Aestra Jets Home"
          className="hover:opacity-90 transition-opacity shrink-0 flex items-center justify-center"
        >
          <AestraLogo size="sm" showText={false} />
        </Link>

        <div className="flex items-center justify-end gap-8">
          <nav aria-label="Primary navigation right" className="flex items-center gap-8">
            {rightLinks.map(renderNavLink)}
          </nav>

          <Link
            href={targetHref}
            aria-label={targetLabel}
            title={targetLabel}
            className={cn(
              "h-9 w-9 flex items-center justify-center rounded-full border transition-colors shrink-0",
              sessionUser
                ? "border-gold-antique bg-gold-antique text-forest-deep font-semibold text-xs hover:bg-gold-champagne"
                : "border-ivory/20 bg-ivory/[0.04] text-ivory hover:bg-ivory/10 hover:border-ivory/40"
            )}
          >
            {sessionUser ? (
              <span>{getInitials(sessionUser.fullName)}</span>
            ) : (
              <User className="w-4 h-4 stroke-[1.75]" />
            )}
          </Link>
        </div>
      </div>

      {/* Mobile & Tablet: clean left brand + right profile/menu */}
      <div className="lg:hidden max-w-6xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-4">
        <Link href="/" className="hover:opacity-90 transition-opacity min-w-0 max-w-[calc(100%-6.5rem)]">
          <AestraLogo size="sm" showText />
        </Link>

        <div className="flex items-center gap-2.5 shrink-0">
          <Link
            href={targetHref}
            aria-label={targetLabel}
            title={targetLabel}
            className={cn(
              "h-9 w-9 flex items-center justify-center rounded-full border transition-colors",
              sessionUser
                ? "border-gold-antique bg-gold-antique text-forest-deep font-semibold text-xs hover:bg-gold-champagne"
                : "border-ivory/20 bg-ivory/[0.04] text-ivory hover:bg-ivory/10 hover:border-ivory/40"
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
            className="h-9 w-9 flex items-center justify-center text-ivory-muted hover:text-ivory border border-ivory/15 rounded-[4px]"
            aria-label="Toggle navigation"
          >
            {open ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="lg:hidden overflow-hidden border-t border-ivory/[0.06] bg-forest-deep/95 backdrop-blur-xl"
          >
            <nav className="flex flex-col space-y-1 px-5 py-5">
              {visibleLinks.map((item) => (
                <Link
                  key={`${item.href}-${item.label}`}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className={cn(
                    "text-sm font-medium py-2.5 border-b border-ivory/[0.05] last:border-b-0 transition-colors",
                    pathname === item.href ? "text-gold-champagne" : "text-ivory-muted hover:text-ivory"
                  )}
                >
                  {item.label}
                </Link>
              ))}
            </nav>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Whisper-thin 1px gold scroll-progress hairline */}
      <motion.span
        aria-hidden="true"
        style={{ scaleX: progressScale }}
        className="pointer-events-none absolute inset-x-0 bottom-0 h-px origin-left bg-gradient-to-r from-gold-antique/30 via-gold-champagne/85 to-gold-antique/30"
      />
    </header>
  );
}
