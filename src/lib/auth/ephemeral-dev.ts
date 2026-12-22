import bcrypt from "bcryptjs";
import type { RoleSlug, SessionUser } from "@/types";

export interface EphemeralDevAccount {
  email: string;
  fullName: string;
  primaryRole: RoleSlug;
  roles: RoleSlug[];
  passwordHash: string;
  expiresAt: string;
  redirectTo: string;
}

export const EPHEMERAL_SESSION_MINUTES = 15;

/**
 * Strictly temporary, zero-database .dev preview accounts for inspecting
 * public sign-up portals (Operator & Aviation Professional).
 * - Only bcrypt hashes are stored (never plaintext passwords).
 * - Never inserted into Supabase Auth, public.users, orgs, profiles, or audit_logs.
 * - Sessions auto-expire after 15 minutes and are read-only (no DB writes).
 * - Credentials automatically stop working after expiresAt.
 */
const EPHEMERAL_ACCOUNTS: EphemeralDevAccount[] = [
  {
    email: "operator-preview@aestrajets.dev",
    fullName: "Operator Preview (.dev)",
    primaryRole: "operator",
    roles: ["operator"],
    passwordHash: "$2a$12$Q4Sqzgqg6jO523.dIp6xhOGeSXA456Er.T3mmX9B.eArXcX.ZXzp6",
    expiresAt: "2026-12-23T18:00:00Z",
    redirectTo: "/operator",
  },
  {
    email: "crew-preview@aestrajets.dev",
    fullName: "Crew Preview (.dev)",
    primaryRole: "professional",
    roles: ["professional"],
    passwordHash: "$2a$12$BQdwHLZ4MVBJNEi//oCtS.NavS6U9f7GJ/vsDvb.b8QQedTf4.VJa",
    expiresAt: "2026-12-23T18:00:00Z",
    redirectTo: "/professional",
  },
];

// Per-instance one-time consumption tracker (never persisted to disk or DB)
const consumedEmails = new Set<string>();

export function isEphemeralDevEmail(email: string): boolean {
  const normalized = email.trim().toLowerCase();
  return EPHEMERAL_ACCOUNTS.some((a) => a.email === normalized);
}

export async function authenticateEphemeralDevUser(
  email: string,
  password: string
): Promise<{ user: SessionUser; redirectTo: string } | { error: string; status: number } | null> {
  const normalized = email.trim().toLowerCase();
  const account = EPHEMERAL_ACCOUNTS.find((a) => a.email === normalized);
  if (!account) return null;

  if (Date.now() > new Date(account.expiresAt).getTime()) {
    return {
      error: "This temporary .dev preview account has expired.",
      status: 403,
    };
  }

  if (consumedEmails.has(normalized)) {
    return {
      error: "This one-time .dev preview account has already been used.",
      status: 403,
    };
  }

  const valid = await bcrypt.compare(password, account.passwordHash);
  if (!valid) {
    return { error: "Invalid email or password.", status: 401 };
  }

  consumedEmails.add(normalized);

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
    ephemeralExpiresAt: new Date(
      Date.now() + EPHEMERAL_SESSION_MINUTES * 60 * 1000
    ).toISOString(),
  };

  return { user: sessionUser, redirectTo: account.redirectTo };
}
