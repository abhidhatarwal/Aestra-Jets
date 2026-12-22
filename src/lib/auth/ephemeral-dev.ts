import bcrypt from "bcryptjs";
import type { RoleSlug, SessionUser } from "@/types";

export interface EphemeralDevAccount {
  email: string;
  fullName: string;
  primaryRole: RoleSlug;
  roles: RoleSlug[];
  passwordHash: string;
  redirectTo: string;
}

/**
 * Permanent, zero-storage test accounts for inspecting the Operator and
 * Aviation Professional portals anytime without creating any records in
 * Supabase Auth, public.users, organisations, profiles, or audit_logs.
 * - Only bcrypt password hashes are stored (never plaintext passwords).
 * - Sessions behave like normal public sign-ups with zero banner notices.
 */
const EPHEMERAL_ACCOUNTS: EphemeralDevAccount[] = [
  {
    email: "operator@aestrajets.dev",
    fullName: "Operator Account",
    primaryRole: "operator",
    roles: ["operator"],
    passwordHash: "$2a$12$2q2KBo4/pjGB0FBwWGrnfeHlt77rHwWH/fWqZk8DzXAPWmsaeJgh6",
    redirectTo: "/operator",
  },
  {
    email: "crew@aestrajets.dev",
    fullName: "Aviation Professional",
    primaryRole: "professional",
    roles: ["professional"],
    passwordHash: "$2a$12$xB7C5p3KW0s0uxkn.colfOyJmRSp1PSQG4CXLuSDCWKXCdlqKs.Eu",
    redirectTo: "/professional",
  },
];

export async function authenticateEphemeralDevUser(
  email: string,
  password: string
): Promise<{ user: SessionUser; redirectTo: string } | { error: string; status: number } | null> {
  const normalized = email.trim().toLowerCase();
  const account = EPHEMERAL_ACCOUNTS.find((a) => a.email === normalized);
  if (!account) return null;

  const valid = await bcrypt.compare(password, account.passwordHash);
  if (!valid) {
    return { error: "Invalid email or password.", status: 401 };
  }

  const sessionUser: SessionUser = {
    id: `ephemeral-${account.primaryRole}`,
    email: account.email,
    fullName: account.fullName,
    primaryRole: account.primaryRole,
    roles: account.roles,
    permissions: [],
    status: "active",
    emailVerified: true,
    organisationId: null,
    professionalProfileId: null,
    isEphemeral: true,
  };

  return { user: sessionUser, redirectTo: account.redirectTo };
}
