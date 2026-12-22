import type { SessionUser } from "@/types";

export interface AdminRouteRule {
  href: string;
  label: string;
  icon: "dashboard" | "org" | "verify" | "users" | "payments" | "cms" | "settings" | "audit";
  allowed: (user: SessionUser) => boolean;
}

const isCeo = (u: SessionUser) => u.roles.includes("super_admin") || u.hierarchyLevel === 1;
const has = (u: SessionUser, perm: string) => isCeo(u) || u.permissions.includes(perm);

export const ADMIN_NAV_RULES: AdminRouteRule[] = [
  {
    href: "/admin",
    label: "Overview",
    icon: "dashboard",
    allowed: () => true,
  },
  {
    href: "/admin/team",
    label: "Org Chart & Team",
    icon: "org",
    allowed: (u) => isCeo(u) || u.hierarchyLevel === 2 || u.hierarchyLevel === 3,
  },
  {
    href: "/admin/verifications",
    label: "Verification Queue",
    icon: "verify",
    allowed: (u) => has(u, "verifications.review") || has(u, "operators.verify"),
  },
  {
    href: "/admin/users",
    label: "User Management",
    icon: "users",
    allowed: (u) => has(u, "users.manage"),
  },
  {
    href: "/admin/finance",
    label: "Financial Oversight",
    icon: "payments",
    allowed: (u) => has(u, "finance.view") || has(u, "finance.manage"),
  },
  {
    href: "/admin/cms",
    label: "Website",
    icon: "cms",
    allowed: (u) => has(u, "cms.manage"),
  },
  {
    href: "/admin/settings",
    label: "Settings & Audit Logs",
    icon: "settings",
    allowed: (u) => has(u, "settings.manage") || has(u, "audit.view"),
  },
  {
    href: "/admin/notifications",
    label: "Notifications",
    icon: "audit",
    allowed: () => true,
  },
];

export function getAllowedAdminNav(user: SessionUser) {
  return ADMIN_NAV_RULES.filter((rule) => rule.allowed(user)).map((rule) => ({
    href: rule.href,
    // Non-CEO roles without settings.manage see "Audit Logs" instead of "Settings & Audit Logs"
    label:
      rule.href === "/admin/settings" && !has(user, "settings.manage")
        ? "Audit Logs"
        : rule.label,
    icon: rule.icon,
  }));
}

export function canAccessAdminPath(user: SessionUser, pathname: string): boolean {
  if (pathname === "/admin" || pathname === "/admin/notifications") return true;
  const matched = ADMIN_NAV_RULES.find(
    (r) => r.href !== "/admin" && pathname.startsWith(r.href)
  );
  if (!matched) return true;
  return matched.allowed(user);
}
