import type { SessionUser } from "@/types";

export interface AdminRouteRule {
  href: string;
  label: string;
  icon: "dashboard" | "profile" | "org" | "verify" | "users" | "payments" | "cms" | "settings" | "audit" | "messages" | "requirements" | "documents";
  allowed: (user: SessionUser) => boolean;
}

const isCeo = (u: SessionUser) => u.roles.includes("super_admin") || u.hierarchyLevel === 1;
const isLevel1Or2 = (u: SessionUser) => !u.isAdvisor && (isCeo(u) || u.hierarchyLevel === 2);
const has = (u: SessionUser, perm: string) => isCeo(u) || u.permissions.includes(perm);

export const ADMIN_NAV_RULES: AdminRouteRule[] = [
  {
    href: "/admin",
    label: "Overview",
    icon: "dashboard",
    allowed: () => true,
  },
  {
    href: "/admin/profile",
    label: "Profile",
    icon: "profile",
    allowed: () => true,
  },
  {
    href: "/admin/team",
    label: "Org Chart & Team",
    icon: "org",
    allowed: (u) => Boolean(u.isAdvisor) || isLevel1Or2(u) || u.hierarchyLevel === 3,
  },
  {
    href: "/admin/verifications",
    label: "Verification Queue",
    icon: "verify",
    allowed: (u) => has(u, "verifications.review") || has(u, "operators.verify"),
  },
  {
    href: "/admin/operations",
    label: "Operations",
    icon: "requirements",
    allowed: (u) =>
      !u.isAdvisor &&
      (isLevel1Or2(u) || u.hierarchyLevel === 3 || has(u, "marketplace.moderate")),
  },
  {
    href: "/admin/enquiries",
    label: "Enquiries",
    icon: "documents",
    allowed: (u) => !u.isAdvisor && (isLevel1Or2(u) || u.hierarchyLevel === 3),
  },
  {
    href: "/admin/users",
    label: "User Management",
    icon: "users",
    // Level 1 (CEO) & Level 2 (COO) manage users + email; Level 3 (VP Ops) views & sends manual emails
    allowed: (u) => !u.isAdvisor && (has(u, "users.manage") || u.hierarchyLevel === 3),
  },
  {
    href: "/admin/finance",
    label: "Financial Oversight",
    icon: "payments",
    allowed: (u) => has(u, "finance.view") || has(u, "finance.manage"),
  },
  {
    // Strictly Level 1 (CEO) and Level 2 (COO) only
    href: "/admin/cms",
    label: "Website",
    icon: "cms",
    allowed: (u) => isLevel1Or2(u),
  },
  {
    // CEO: Settings + Brochure + Audit; COO: Brochure + Audit; VP Ops / VP Compliance: Brochure only
    href: "/admin/settings",
    label: "Settings & Audit Logs",
    icon: "settings",
    allowed: (u) => !u.isAdvisor && (isCeo(u) || u.hierarchyLevel === 2 || u.hierarchyLevel === 3),
  },
  {
    href: "/admin/messages",
    label: "Messages",
    icon: "messages",
    allowed: () => true,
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
    label:
      rule.href === "/admin/settings"
        ? has(user, "settings.manage")
          ? rule.label
          : !user.isAdvisor && user.hierarchyLevel === 2
            ? "Brochure & Audit Logs"
            : "Settings & Brochure"
        : rule.label,
    icon: rule.icon,
  }));
}

export function canAccessAdminPath(user: SessionUser, pathname: string): boolean {
  if (
    pathname === "/admin" ||
    pathname === "/admin/profile" ||
    pathname === "/admin/onboarding" ||
    pathname === "/admin/messages" ||
    pathname === "/admin/notifications"
  ) {
    return true;
  }
  // Advisory Board management page is strictly CEO-only
  if (pathname.startsWith("/admin/users/advisors")) {
    return isCeo(user);
  }
  const matched = ADMIN_NAV_RULES.find(
    (r) => r.href !== "/admin" && pathname.startsWith(r.href)
  );
  if (!matched) return true;
  return matched.allowed(user);
}
