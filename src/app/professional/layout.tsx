import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth/session";
import { DashboardShell, type NavItem } from "@/components/layout/dashboard-shell";

const NAV_ITEMS: NavItem[] = [
  { href: "/professional", label: "Overview", icon: "dashboard" },
  { href: "/professional/profile", label: "My Profile & Onboarding", icon: "profile" },
  { href: "/professional/documents", label: "My Documents", icon: "documents" },
  { href: "/professional/assignments", label: "Assignments & Opportunities", icon: "assignments" },
  { href: "/professional/calendar", label: "Availability Calendar", icon: "calendar" },
  { href: "/professional/payments", label: "Payments & Earnings", icon: "payments" },
  { href: "/professional/messages", label: "Messages", icon: "messages" },
  { href: "/professional/notifications", label: "Notifications", icon: "settings" },
];

export default async function ProfessionalLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getSessionUser();
  if (!user) redirect("/login");
  if (!user.roles.includes("professional") && !user.roles.includes("super_admin")) {
    redirect("/");
  }

  return (
    <DashboardShell
      portalLabel="Aviation Professional Portal"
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
