import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth/session";
import { DashboardShell, type NavItem } from "@/components/layout/dashboard-shell";

const NAV_ITEMS: NavItem[] = [
  { href: "/operator", label: "Overview", icon: "dashboard" },
  { href: "/operator/marketplace", label: "Find Professionals", icon: "search" },
  { href: "/operator/requirements", label: "Crew Requirements", icon: "requirements" },
  { href: "/operator/applications", label: "Applications", icon: "users" },
  { href: "/operator/bookings", label: "Bookings & Assignments", icon: "assignments" },
  { href: "/operator/payments", label: "Payments & Invoices", icon: "payments" },
  { href: "/operator/messages", label: "Messages", icon: "messages" },
  { href: "/operator/settings", label: "Organisation Settings", icon: "org" },
];

export default async function OperatorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getSessionUser();
  if (!user) redirect("/login");
  if (!user.roles.includes("operator") && !user.roles.includes("super_admin")) {
    redirect("/");
  }

  return (
    <DashboardShell
      portalLabel="Operator Portal"
      userName={user.fullName}
      userEmail={user.email}
      navItems={NAV_ITEMS}
      isEphemeral={user.isEphemeral}
      ephemeralExpiresAt={user.ephemeralExpiresAt}
    >
      {children}
    </DashboardShell>
  );
}
