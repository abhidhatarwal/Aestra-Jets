import { NextResponse } from "next/server";
import { loginSchema } from "@/lib/validation/schemas";
import { getDb } from "@/lib/db/sqlite";
import { getSupabaseAdmin, getSupabaseAuthClient, isSupabaseMode, formatSupabaseError } from "@/lib/supabase/admin";
import {
  verifyPassword,
  hydrateSessionUser,
  setSessionCookie,
  setEphemeralSessionCookie,
  getDashboardPathForRole,
  recordLogin,
} from "@/lib/auth/session";
import { authenticateEphemeralDevUser } from "@/lib/auth/ephemeral-dev";
import { logAudit } from "@/lib/audit";
import { handleApiError, clientIp } from "@/lib/api/errors";
import { checkRateLimit, getRequestIp } from "@/lib/security/rate-limit";

export async function POST(req: Request) {
  try {
    const ip = getRequestIp(req);
    const ipLimit = checkRateLimit({ key: `login:ip:${ip}`, limit: 15, windowMs: 60_000 });
    if (!ipLimit.allowed) {
      return NextResponse.json(
        { error: "Too many sign-in attempts. Please try again shortly." },
        { status: 429, headers: { "Retry-After": String(ipLimit.retryAfterSec) } }
      );
    }

    const body = await req.json();
    const parsed = loginSchema.parse(body);
    const email = parsed.email.toLowerCase();

    const emailLimit = checkRateLimit({
      key: `login:email:${email}`,
      limit: 12,
      windowMs: 15 * 60_000,
    });
    if (!emailLimit.allowed) {
      return NextResponse.json(
        { error: "Too many attempts for this account. Please wait and try again." },
        { status: 429, headers: { "Retry-After": String(emailLimit.retryAfterSec) } }
      );
    }

    // Handle one-time ephemeral .dev preview accounts (zero DB storage, zero audit writes)
    if (email.endsWith(".dev")) {
      const devAuth = await authenticateEphemeralDevUser(email, parsed.password);
      if (devAuth) {
        if ("error" in devAuth) {
          return NextResponse.json({ error: devAuth.error }, { status: devAuth.status });
        }
        await setEphemeralSessionCookie(devAuth.user);
        const devResp = NextResponse.json({
          ok: true,
          user: devAuth.user,
          redirectTo: devAuth.redirectTo,
        });
        devResp.cookies.set("aestra_ui", `${devAuth.user.primaryRole}|${devAuth.user.primaryRole === "operator" ? "OP" : "CR"}`, {
          httpOnly: false,
          sameSite: "lax",
          path: "/",
          maxAge: 60 * 60 * 24 * 7,
        });
        return devResp;
      }
    }

    if (isSupabaseMode()) {
      const sb = getSupabaseAdmin();
      const sbAuth = getSupabaseAuthClient();

      const { data: userRow, error: userErr } = await sb
        .from("users")
        .select("id, auth_user_id, password_hash, status, deleted_at")
        .eq("email", email)
        .maybeSingle();

      if (userErr) {
        return NextResponse.json({ error: formatSupabaseError(userErr) }, { status: 500 });
      }
      if (!userRow || userRow.deleted_at) {
        return NextResponse.json({ error: "Invalid email or password." }, { status: 401 });
      }

      // Authenticate via Supabase Auth first, fall back to bcrypt hash if user was seeded via SQL
      let authenticated = false;
      const { data: signInData, error: authErr } = await sbAuth.auth.signInWithPassword({
        email,
        password: parsed.password,
      });

      if (!authErr && signInData.user) {
        authenticated = true;
      } else if (userRow.password_hash) {
        authenticated = await verifyPassword(parsed.password, userRow.password_hash);
      }

      if (!authenticated) {
        return NextResponse.json({ error: "Invalid email or password." }, { status: 401 });
      }

      if (userRow.status === "suspended") {
        return NextResponse.json(
          { error: "This account has been suspended. Please contact Aestra Jets support." },
          { status: 403 }
        );
      }
      if (userRow.status === "deactivated") {
        return NextResponse.json(
          { error: "This account has been deactivated." },
          { status: 403 }
        );
      }

      const session = await hydrateSessionUser(userRow.id);
      if (!session) {
        return NextResponse.json({ error: "Unable to load user profile." }, { status: 401 });
      }

      await setSessionCookie(session.id, session.primaryRole);
      await recordLogin(session.id);

      const initials = (session.fullName || "AJ")
        .trim()
        .split(/\s+/)
        .filter(Boolean)
        .map((p) => p[0])
        .join("")
        .slice(0, 2)
        .toUpperCase();

      await logAudit({
        actorUserId: session.id,
        action: "user.login",
        entityType: "user",
        entityId: session.id,
        ipAddress: clientIp(req),
        userAgent: req.headers.get("user-agent"),
      });

      const isAdminPortal =
        session.primaryRole === "super_admin" || session.primaryRole === "admin_staff";
      const redirectTo =
        isAdminPortal && session.mustChangePassword
          ? "/admin/onboarding"
          : getDashboardPathForRole(session.primaryRole);

      const resp = NextResponse.json({
        ok: true,
        user: session,
        redirectTo,
      });
      resp.cookies.set("aestra_ui", `${session.primaryRole}|${initials}`, {
        httpOnly: false,
        sameSite: "lax",
        path: "/",
        maxAge: 60 * 60 * 24 * 7,
      });
      return resp;
    }

    // Local SQLite mode
    const db = getDb();
    const row = db
      .prepare(`SELECT id, password_hash, status, deleted_at FROM users WHERE email = ? LIMIT 1`)
      .get(email) as
      | { id: string; password_hash: string; status: string; deleted_at: string | null }
      | undefined;

    if (!row || row.deleted_at) {
      return NextResponse.json({ error: "Invalid email or password." }, { status: 401 });
    }

    const valid = await verifyPassword(parsed.password, row.password_hash);
    if (!valid) {
      return NextResponse.json({ error: "Invalid email or password." }, { status: 401 });
    }
    if (row.status === "suspended") {
      return NextResponse.json(
        { error: "This account has been suspended. Please contact Aestra Jets support." },
        { status: 403 }
      );
    }
    if (row.status === "deactivated") {
      return NextResponse.json({ error: "This account has been deactivated." }, { status: 403 });
    }

    const session = await hydrateSessionUser(row.id);
    if (!session) {
      return NextResponse.json({ error: "Unable to load user profile." }, { status: 401 });
    }

    await setSessionCookie(session.id, session.primaryRole);
    await recordLogin(session.id);

    await logAudit({
      actorUserId: session.id,
      action: "user.login",
      entityType: "user",
      entityId: session.id,
      ipAddress: clientIp(req),
      userAgent: req.headers.get("user-agent"),
    });

    return NextResponse.json({
      ok: true,
      user: session,
      redirectTo: getDashboardPathForRole(session.primaryRole),
    });
  } catch (err) {
    return handleApiError(err);
  }
}
