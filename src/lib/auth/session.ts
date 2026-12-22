import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import bcrypt from "bcryptjs";
import crypto from "node:crypto";
import { getDb, nowIso } from "@/lib/db/sqlite";
import { getSupabaseAdmin, isSupabaseMode } from "@/lib/supabase/admin";
import type { RoleSlug, SessionUser, AccountStatus } from "@/types";

export const SESSION_COOKIE_NAME = "aestra_session";
const SESSION_DURATION_HOURS = 24 * 7;

// Short-lived in-memory caches to eliminate 7-8 sequential DB trips per click
const SESSION_CACHE_TTL_MS = 30_000;
const GOVERNANCE_CACHE_TTL_MS = 60_000;

const sessionCache = new Map<string, { user: SessionUser; expiresAt: number }>();
let governanceCache: {
  orgHierarchy: Array<{
    email: string | null;
    roleKey: string;
    title: string;
    level: number;
    department: string;
    reportsTo: string | null;
    permissions: string[];
  }>;
  advisors: Array<{
    userId?: string;
    email: string;
    title?: string;
    specialty?: string;
    permissions?: string[];
  }>;
  expiresAt: number;
} | null = null;

export function invalidateSessionCache(userId?: string): void {
  if (userId) sessionCache.delete(userId);
  else sessionCache.clear();
}

export function invalidateGovernanceCache(): void {
  governanceCache = null;
  sessionCache.clear();
}

function getSecretKey(): Uint8Array {
  const raw = process.env.SESSION_SECRET;
  if (raw && raw.length >= 16) {
    return new TextEncoder().encode(raw);
  }
  if (process.env.NODE_ENV === "production" && !raw) {
    throw new Error("SESSION_SECRET must be set in production environment.");
  }
  return new TextEncoder().encode("aestra-jets-dev-only-secret-change-in-production-2026");
}

function isSecureCookie(): boolean {
  if (process.env.COOKIE_SECURE === "true") return true;
  if (process.env.COOKIE_SECURE === "false") return false;
  return (
    process.env.NODE_ENV === "production" &&
    (process.env.NEXT_PUBLIC_APP_URL || "").startsWith("https://")
  );
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 12);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export function generateOpaqueToken(): string {
  return crypto.randomBytes(32).toString("hex");
}

export async function createSessionToken(userId: string, primaryRole: RoleSlug): Promise<string> {
  return new SignJWT({ sub: userId, role: primaryRole })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${SESSION_DURATION_HOURS}h`)
    .sign(getSecretKey());
}

export async function setSessionCookie(userId: string, primaryRole: RoleSlug): Promise<void> {
  const token = await createSessionToken(userId, primaryRole);
  const store = await cookies();
  store.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: isSecureCookie(),
    path: "/",
    maxAge: SESSION_DURATION_HOURS * 60 * 60,
  });
}

export async function clearSessionCookie(): Promise<void> {
  const store = await cookies();
  store.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: isSecureCookie(),
    path: "/",
    maxAge: 0,
  });
}

function computePrimaryRole(roles: RoleSlug[]): RoleSlug {
  if (roles.includes("super_admin")) return "super_admin";
  if (roles.includes("admin_staff")) return "admin_staff";
  if (roles.includes("operator")) return "operator";
  return "professional";
}

async function loadGovernanceSettings(sb: ReturnType<typeof getSupabaseAdmin>) {
  if (governanceCache && Date.now() < governanceCache.expiresAt) {
    return governanceCache;
  }
  const { data: rows } = await sb
    .from("system_settings")
    .select("key, value_json")
    .in("key", ["org_hierarchy", "advisory_board"]);

  const orgRow = (rows || []).find((r: { key: string }) => r.key === "org_hierarchy");
  const advRow = (rows || []).find((r: { key: string }) => r.key === "advisory_board");

  const orgHierarchy =
    (
      orgRow?.value_json as {
        members?: Array<{
          email: string | null;
          roleKey: string;
          title: string;
          level: number;
          department: string;
          reportsTo: string | null;
          permissions: string[];
        }>;
      } | null
    )?.members || [];

  const advisors =
    (
      advRow?.value_json as {
        advisors?: Array<{
          userId?: string;
          email: string;
          title?: string;
          specialty?: string;
          permissions?: string[];
        }>;
      } | null
    )?.advisors || [];

  governanceCache = {
    orgHierarchy,
    advisors,
    expiresAt: Date.now() + GOVERNANCE_CACHE_TTL_MS,
  };
  return governanceCache;
}

async function hydrateFromSupabase(userId: string): Promise<SessionUser | null> {
  const cached = sessionCache.get(userId);
  if (cached && Date.now() < cached.expiresAt) {
    return cached.user;
  }

  const sb = getSupabaseAdmin();

  // Wave 1: run all independent lookups in parallel (1 network round trip instead of 7!)
  const [userRes, roleLinksRes, orgOwnerRes, orgMemberRes, profRes, gov] = await Promise.all([
    sb
      .from("users")
      .select("id, email, full_name, status, email_verified, notification_preferences, deleted_at")
      .eq("id", userId)
      .maybeSingle(),
    sb
      .from("user_roles")
      .select("role_id, roles(slug)")
      .eq("user_id", userId),
    sb
      .from("operator_organisations")
      .select("id")
      .eq("owner_user_id", userId)
      .is("deleted_at", null)
      .limit(1)
      .maybeSingle(),
    sb
      .from("organisation_members")
      .select("organisation_id")
      .eq("user_id", userId)
      .limit(1)
      .maybeSingle(),
    sb
      .from("professional_profiles")
      .select("id")
      .eq("user_id", userId)
      .is("deleted_at", null)
      .limit(1)
      .maybeSingle(),
    loadGovernanceSettings(sb),
  ]);

  const user = userRes.data;
  if (userRes.error || !user || user.deleted_at || user.status === "deactivated") {
    sessionCache.delete(userId);
    return null;
  }

  const roles: RoleSlug[] = [];
  const roleIds: string[] = [];
  for (const rl of (roleLinksRes.data || []) as Array<{ role_id: string; roles: { slug: RoleSlug } | Array<{ slug: RoleSlug }> | null }>) {
    roleIds.push(rl.role_id);
    const slug = Array.isArray(rl.roles) ? rl.roles[0]?.slug : rl.roles?.slug;
    if (slug) roles.push(slug);
  }

  let permissions: string[] = [];
  // Wave 2: only fetch role_permissions when user isn't an exec/advisor with explicit scoped perms
  const execEntry = gov.orgHierarchy.find(
    (m) => m.email && m.email.toLowerCase() === String(user.email).toLowerCase()
  );
  const advisorEntry =
    !execEntry && !roles.includes("super_admin")
      ? gov.advisors.find(
          (a) =>
            (a.userId && a.userId === user.id) ||
            (a.email && a.email.toLowerCase() === String(user.email).toLowerCase())
        )
      : undefined;

  if (execEntry && !roles.includes("super_admin") && Array.isArray(execEntry.permissions)) {
    permissions = Array.from(new Set(execEntry.permissions));
  } else if (advisorEntry) {
    const allowedAdvisorPerms = new Set(["finance.view"]);
    permissions = Array.isArray(advisorEntry.permissions)
      ? Array.from(new Set(advisorEntry.permissions.filter((p) => allowedAdvisorPerms.has(p))))
      : [];
  } else if (roleIds.length > 0) {
    const { data: permLinks } = await sb
      .from("role_permissions")
      .select("permissions(code)")
      .in("role_id", roleIds);
    const set = new Set<string>();
    for (const pl of (permLinks || []) as Array<{ permissions: { code: string } | Array<{ code: string }> | null }>) {
      const code = Array.isArray(pl.permissions) ? pl.permissions[0]?.code : pl.permissions?.code;
      if (code) set.add(code);
    }
    permissions = Array.from(set);
  }

  const orgId: string | null = orgOwnerRes.data?.id ?? orgMemberRes.data?.organisation_id ?? null;

  let hierarchyLevel = 5;
  let executiveTitle: string | null = null;
  let department: string | null = null;
  let reportsTo: string | null = null;
  let isAdvisor = false;

  if (execEntry) {
    hierarchyLevel = execEntry.level;
    executiveTitle = execEntry.title;
    department = execEntry.department;
    reportsTo = execEntry.reportsTo;
  } else if (advisorEntry) {
    isAdvisor = true;
    hierarchyLevel = 4;
    executiveTitle = advisorEntry.title || "Strategic Advisor";
    department = "Advisory Board";
    reportsTo = "CEO";
  }

  const prefs = (user.notification_preferences || {}) as Record<string, unknown>;
  const mustChangePassword = Boolean(prefs.must_change_password);
  const onboardingCompleted =
    prefs.onboarding_completed === undefined
      ? !mustChangePassword
      : Boolean(prefs.onboarding_completed);

  const sessionUser: SessionUser = {
    id: user.id,
    email: user.email,
    fullName: user.full_name,
    primaryRole: computePrimaryRole(roles),
    roles,
    permissions,
    status: user.status as AccountStatus,
    emailVerified: Boolean(user.email_verified),
    organisationId: orgId,
    professionalProfileId: profRes.data?.id ?? null,
    hierarchyLevel,
    executiveTitle,
    department,
    reportsTo,
    isAdvisor,
    mustChangePassword,
    onboardingCompleted,
  };

  sessionCache.set(userId, { user: sessionUser, expiresAt: Date.now() + SESSION_CACHE_TTL_MS });
  return sessionUser;
}

export function hydrateSessionUserSync(userId: string): SessionUser | null {
  const db = getDb();
  const user = db
    .prepare(
      `SELECT id, email, full_name, status, email_verified, deleted_at
       FROM users WHERE id = ? LIMIT 1`
    )
    .get(userId) as
    | {
        id: string;
        email: string;
        full_name: string;
        status: AccountStatus;
        email_verified: number;
        deleted_at: string | null;
      }
    | undefined;

  if (!user || user.deleted_at || user.status === "deactivated") {
    return null;
  }

  const roleRows = db
    .prepare(
      `SELECT r.slug FROM user_roles ur
       JOIN roles r ON r.id = ur.role_id
       WHERE ur.user_id = ?`
    )
    .all(user.id) as { slug: RoleSlug }[];

  const roles = roleRows.map((r) => r.slug);
  const permRows = db
    .prepare(
      `SELECT DISTINCT p.code FROM user_roles ur
       JOIN role_permissions rp ON rp.role_id = ur.role_id
       JOIN permissions p ON p.id = rp.permission_id
       WHERE ur.user_id = ?`
    )
    .all(user.id) as { code: string }[];

  const org = db
    .prepare(
      `SELECT id FROM operator_organisations
       WHERE owner_user_id = ? AND deleted_at IS NULL
       UNION
       SELECT organisation_id as id FROM organisation_members WHERE user_id = ?
       LIMIT 1`
    )
    .get(user.id, user.id) as { id: string } | undefined;

  const prof = db
    .prepare(
      `SELECT id FROM professional_profiles
       WHERE user_id = ? AND deleted_at IS NULL LIMIT 1`
    )
    .get(user.id) as { id: string } | undefined;

  return {
    id: user.id,
    email: user.email,
    fullName: user.full_name,
    primaryRole: computePrimaryRole(roles),
    roles,
    permissions: permRows.map((p) => p.code),
    status: user.status,
    emailVerified: Boolean(user.email_verified),
    organisationId: org?.id ?? null,
    professionalProfileId: prof?.id ?? null,
  };
}

export async function hydrateSessionUser(userId: string): Promise<SessionUser | null> {
  if (isSupabaseMode()) {
    return hydrateFromSupabase(userId);
  }
  return hydrateSessionUserSync(userId);
}

export async function setEphemeralSessionCookie(user: SessionUser): Promise<void> {
  const maxAgeSeconds = SESSION_DURATION_HOURS * 60 * 60;
  const token = await new SignJWT({
    sub: user.id,
    role: user.primaryRole,
    ephemeral: true,
    devUser: user,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${SESSION_DURATION_HOURS}h`)
    .sign(getSecretKey());

  const store = await cookies();
  store.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: isSecureCookie(),
    path: "/",
    maxAge: maxAgeSeconds,
  });
}

export async function getSessionUser(): Promise<SessionUser | null> {
  try {
    const store = await cookies();
    const token = store.get(SESSION_COOKIE_NAME)?.value;
    if (!token) return null;

    const verified = await jwtVerify(token, getSecretKey());
    if (verified.payload.ephemeral === true && verified.payload.devUser) {
      const devUser = verified.payload.devUser as SessionUser;
      return { ...devUser, isEphemeral: true };
    }
    const userId = verified.payload.sub;
    if (!userId || typeof userId !== "string") return null;

    const session = await hydrateSessionUser(userId);
    if (!session || session.status === "suspended") return null;
    return session;
  } catch {
    return null;
  }
}

export class AuthError extends Error {
  status: number;
  constructor(message: string, status = 401) {
    super(message);
    this.status = status;
  }
}

export async function requireAuth(): Promise<SessionUser> {
  const user = await getSessionUser();
  if (!user) {
    throw new AuthError("Authentication required. Please sign in.", 401);
  }
  if (user.status === "suspended") {
    throw new AuthError("Your account has been suspended. Contact support.", 403);
  }
  return user;
}

export async function requireRoles(allowed: RoleSlug[]): Promise<SessionUser> {
  const user = await requireAuth();
  const hasAny = user.roles.some((r) => allowed.includes(r));
  if (!hasAny) {
    throw new AuthError("You do not have permission to perform this action.", 403);
  }
  return user;
}

export function hasPermission(user: SessionUser, permissionCode: string): boolean {
  if (user.roles.includes("super_admin")) return true;
  return user.permissions.includes(permissionCode);
}

export async function requirePermission(permissionCode: string): Promise<SessionUser> {
  const user = await requireAuth();
  if (!hasPermission(user, permissionCode)) {
    throw new AuthError(`Missing required permission: ${permissionCode}`, 403);
  }
  return user;
}

export function getDashboardPathForRole(role: RoleSlug): string {
  switch (role) {
    case "super_admin":
    case "admin_staff":
      return "/admin";
    case "operator":
      return "/operator";
    case "professional":
    default:
      return "/professional";
  }
}

export async function recordLogin(userId: string): Promise<void> {
  const ts = nowIso();
  if (isSupabaseMode()) {
    await getSupabaseAdmin()
      .from("users")
      .update({ last_login_at: ts, updated_at: ts })
      .eq("id", userId);
    return;
  }
  const db = getDb();
  db.prepare("UPDATE users SET last_login_at = ?, updated_at = ? WHERE id = ?").run(ts, ts, userId);
}
