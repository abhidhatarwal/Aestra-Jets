import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth/session";
import { DashboardShell, type NavItem } from "@/components/layout/dashboard-shell";

const NAV_ITEMS: NavItem[] = [
  { href: "/admin", label: "Overview & Analytics", icon: "dashboard" },
  { href: "/admin/team", label: "Org Chart & Team", icon: "org" },
  { href: "/admin/verifications", label: "Verification Queue", icon: "verify" },
  { href: "/admin/users", label: "User Management", icon: "users" },
  { href: "/admin/finance", label: "Financial Oversight", icon: "payments" },
  { href: "/admin/cms", label: "Website CMS & FAQs", icon: "cms" },
  { href: "/admin/settings", label: "Settings & Audit Logs", icon: "settings" },
  { href: "/admin/notifications", label: "Notifications", icon: "audit" },
];

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getSessionUser();
  if (!user) redirect("/login");
  if (!user.roles.includes("super_admin") && !user.roles.includes("admin_staff")) {
    redirect("/");
  }

  const label =
    user.executiveTitle ||
    (user.roles.includes("super_admin") ? "CEO & Super Admin" : "Operations Staff");

  return (
    <DashboardShell
      portalLabel={label}
      userName={user.fullName}
      userEmail={user.email}
      navItems={NAV_ITEMS}
    >
      {children}
    </DashboardShell>
  );
}
