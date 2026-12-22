"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Bell,
  LogOut,
  Menu,
  X,
  LayoutDashboard,
  UserCheck,
  FileText,
  Briefcase,
  Calendar,
  CreditCard,
  MessageSquare,
  Settings,
  Search,
  Building2,
  ShieldCheck,
  Users,
  Globe,
  ClipboardList,
  Activity,
} from "lucide-react";
import { AestraLogo } from "@/components/ui/brand-primitives";
import { cn } from "@/lib/utils";

const ICON_MAP = {
  dashboard: LayoutDashboard,
  profile: UserCheck,
  documents: FileText,
  assignments: Briefcase,
  calendar: Calendar,
  payments: CreditCard,
  messages: MessageSquare,
  settings: Settings,
  search: Search,
  org: Building2,
  verify: ShieldCheck,
  users: Users,
  cms: Globe,
  requirements: ClipboardList,
  audit: Activity,
};

export interface NavItem {
  href: string;
  label: string;
  icon: keyof typeof ICON_MAP;
}

export function DashboardShell({
  portalLabel,
  userName,
  userEmail,
  navItems,
  isEphemeral = false,
  ephemeralExpiresAt = null,
  children,
}: {
  portalLabel: string;
  userName: string;
  userEmail: string;
  navItems: NavItem[];
  isEphemeral?: boolean;
  ephemeralExpiresAt?: string | null;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [unread, setUnread] = useState(0);

  // Auto-logout ephemeral .dev preview sessions when their short TTL elapses
  useEffect(() => {
    if (!isEphemeral || !ephemeralExpiresAt) return;
    const msLeft = new Date(ephemeralExpiresAt).getTime() - Date.now();
    if (msLeft <= 0) {
      fetch("/api/auth/logout", { method: "POST" }).finally(() => {
        router.replace("/login");
        router.refresh();
      });
      return;
    }
    const timer = setTimeout(() => {
      fetch("/api/auth/logout", { method: "POST" }).finally(() => {
        router.replace("/login");
        router.refresh();
      });
    }, msLeft);
    return () => clearTimeout(timer);
  }, [isEphemeral, ephemeralExpiresAt, router]);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => r.json())
      .then((d) => setUnread(Number(d.unreadNotifications || 0)))
      .catch(() => {});
  }, [pathname]);

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  const SidebarContent = (
    <div className="flex flex-col h-full">
      <div className="px-5 py-6 border-b border-border-subtle flex items-center justify-between">
        <Link href="/" className="hover:opacity-90">
          <AestraLogo size="sm" showText />
        </Link>
        <button
          type="button"
          className="lg:hidden text-ivory-muted hover:text-ivory"
          onClick={() => setSidebarOpen(false)}
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="px-5 py-3 border-b border-border-subtle/70">
        <span className="text-[10px] uppercase tracking-[0.22em] text-gold-metallic font-semibold">
          {portalLabel}
        </span>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        {navItems.map((item) => {
          const Icon = ICON_MAP[item.icon];
          const active =
            item.href === navItems[0].href
              ? pathname === item.href
              : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setSidebarOpen(false)}
              className={cn(
                "flex items-center gap-3 px-3.5 py-2.5 text-xs tracking-[0.04em] rounded-[2px] border transition-colors",
                active
                  ? "bg-emerald-dark border-gold-antique/45 text-gold-champagne"
                  : "border-transparent text-ivory-muted hover:text-ivory hover:bg-forest-rich"
              )}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-border-subtle space-y-3">
        <div className="px-2">
          <p className="text-xs font-medium text-ivory truncate">{userName}</p>
          <p className="text-[11px] text-ivory-subtle truncate">{userEmail}</p>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 border border-border-subtle text-ivory-muted text-[11px] uppercase tracking-[0.14em] rounded-[2px] hover:border-gold-antique/50 hover:text-ivory transition-colors"
        >
          <LogOut className="w-3.5 h-3.5" />
          Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-forest-deep flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-[268px] shrink-0 border-r border-border-subtle bg-forest-surface sticky top-0 h-screen">
        {SidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-black/70" onClick={() => setSidebarOpen(false)} />
          <aside className="relative w-64 max-w-[82vw] bg-forest-surface border-r border-border-subtle h-full z-10">
            {SidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 shrink-0 border-b border-border-subtle bg-forest-surface/90 backdrop-blur sticky top-0 z-30 px-4 sm:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              className="lg:hidden p-2 border border-border-subtle rounded-[2px] text-ivory-muted hover:text-ivory"
              onClick={() => setSidebarOpen(true)}
            >
              <Menu className="w-4 h-4" />
            </button>
            <p className="text-[11px] uppercase tracking-[0.2em] text-ivory-muted hidden sm:block">
              Aestra Jets · <span className="text-gold-metallic">{portalLabel}</span>
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="text-[11px] uppercase tracking-[0.14em] text-ivory-subtle hover:text-ivory px-2.5 py-1.5"
            >
              Public Site
            </Link>
            <Link
              href={`${navItems[0].href.split("/").slice(0, 2).join("/")}/notifications`}
              className="relative p-2 border border-border-subtle rounded-[2px] text-ivory-muted hover:text-gold-champagne hover:border-gold-antique/50 transition-colors"
              aria-label="Notifications"
            >
              <Bell className="w-4 h-4" />
              {unread > 0 && (
                <span className="absolute -top-1 -right-1 h-4 min-w-[16px] px-1 rounded-full bg-gold-antique text-forest-deep text-[10px] font-bold flex items-center justify-center tabular-nums">
                  {unread > 9 ? "9+" : unread}
                </span>
              )}
            </Link>
          </div>
        </header>

        <main className="flex-1 p-5 sm:p-8 max-w-[1440px] w-full mx-auto">
          {isEphemeral && (
            <div className="mb-6 border border-gold-antique/45 bg-gold-antique/10 px-4 py-2.5 rounded-[2px] flex flex-wrap items-center justify-between gap-2 text-xs text-gold-champagne">
              <span>
                One-Time <code className="font-mono">.dev</code> Preview Session · Read-only · Not stored anywhere in the database
              </span>
              <span className="text-[10px] uppercase tracking-[0.14em] text-ivory-muted">
                Auto-logout active (15 min)
              </span>
            </div>
          )}
          {children}
        </main>
      </div>
    </div>
  );
}
