import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { getSessionUser } from "@/lib/auth/session";
import { getAllowedAdminNav, canAccessAdminPath } from "@/lib/auth/admin-access";
import { DashboardShell } from "@/components/layout/dashboard-shell";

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

  const navItems = getAllowedAdminNav(user);
  const label =
    user.executiveTitle ||
    (user.roles.includes("super_admin") ? "CEO" : "Operations Staff");

  // Extra header-based route protection when available
  const reqHeaders = await headers();
  const currentPath = reqHeaders.get("x-invoke-path") || reqHeaders.get("next-url") || "";
  if (currentPath.startsWith("/admin") && !canAccessAdminPath(user, currentPath)) {
    redirect("/admin");
  }

  return (
    <DashboardShell
      portalLabel={label}
      userName={user.fullName}
      userEmail={user.email}
      navItems={navItems}
    >
      {children}
    </DashboardShell>
  );
}
