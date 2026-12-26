import { NextResponse } from "next/server";
import { registerSchema } from "@/lib/validation/schemas";
import { getDb, newId, nowIso, withTransaction } from "@/lib/db/sqlite";
import { getSupabaseAdmin, isSupabaseMode, formatSupabaseError } from "@/lib/supabase/admin";
import {
  hashPassword,
  generateOpaqueToken,
  setSessionCookie,
  getDashboardPathForRole,
} from "@/lib/auth/session";
import { logAudit, createNotification, notifyAdmins } from "@/lib/audit";
import { handleApiError, clientIp } from "@/lib/api/errors";
import { isEmailConfigured } from "@/lib/email/resend";
import { verifyAndConsumeEmailOtp } from "@/lib/auth/email-otp";
import { checkRateLimit, getRequestIp } from "@/lib/security/rate-limit";

export async function POST(req: Request) {
  try {
    const ip = getRequestIp(req);
    const rl = checkRateLimit({ key: `register:ip:${ip}`, limit: 10, windowMs: 10 * 60_000 });
    if (!rl.allowed) {
      return NextResponse.json(
        { error: "Too many registration attempts. Please try again later." },
        { status: 429, headers: { "Retry-After": String(rl.retryAfterSec) } }
      );
    }

    const body = await req.json();
    const parsed = registerSchema.parse(body);
    const email = parsed.email.toLowerCase();
    const ts = nowIso();

    if (email.endsWith(".dev")) {
      return NextResponse.json(
        { error: "This email domain is reserved and cannot be registered." },
        { status: 400 }
      );
    }

    // Enforce email OTP verification whenever Resend email service is configured
    if (isEmailConfigured()) {
      if (!parsed.otp) {
        return NextResponse.json(
          { error: "Please verify your email with the 6-digit code first." },
          { status: 400 }
        );
      }
      const verified = await verifyAndConsumeEmailOtp(email, parsed.otp);
      if (!verified.ok) {
        return NextResponse.json({ error: verified.error }, { status: verified.status });
      }
    }

    if (isSupabaseMode()) {
      const sb = getSupabaseAdmin();

      // Check existing app user
      const { data: existingUser } = await sb
        .from("users")
        .select("id")
        .eq("email", email)
        .maybeSingle();

      if (existingUser) {
        return NextResponse.json(
          { error: "An account with this email already exists." },
          { status: 409 }
        );
      }

      // 1. Lookup role (strictly operator or professional — never admin)
      const { data: roleRow, error: roleErr } = await sb
        .from("roles")
        .select("id")
        .eq("slug", parsed.role)
        .maybeSingle();

      if (roleErr || !roleRow) {
        return NextResponse.json(
          { error: formatSupabaseError(roleErr) || "Requested role is unavailable." },
          { status: 500 }
        );
      }

      // 2. Create real Supabase Auth user (no authorization role in user_metadata!)
      const { data: authCreated, error: authErr } = await sb.auth.admin.createUser({
        email,
        password: parsed.password,
        email_confirm: true,
        user_metadata: { full_name: parsed.fullName },
        app_metadata: { platform: "aestra_jets" },
      });

      if (authErr || !authCreated.user) {
        const msg = authErr?.message || "Unable to create authentication account.";
        return NextResponse.json(
          { error: msg.includes("already") ? "An account with this email already exists." : msg },
          { status: msg.includes("already") ? 409 : 400 }
        );
      }

      const authUserId = authCreated.user.id;
      const passwordHash = await hashPassword(parsed.password);

      const customRole = parsed.customRole?.trim() || null;
      if (
        (parsed.role === "professional" && parsed.professionalCategory === "other" && !customRole) ||
        (parsed.role === "operator" && parsed.organisationType === "other" && !customRole)
      ) {
        return NextResponse.json(
          { error: "Please specify your role when selecting Other." },
          { status: 400 }
        );
      }

      // 3. Create public.users row
      const { data: userRow, error: userErr } = await sb
        .from("users")
        .insert({
          auth_user_id: authUserId,
          email,
          password_hash: passwordHash,
          full_name: parsed.fullName,
          phone: parsed.phone || null,
          status: "active",
          email_verified: true,
          ...(customRole
            ? { notification_preferences: { email: true, in_app: true, sms: false, expiry_reminders: true, custom_role: customRole } }
            : {}),
        })
        .select("id")
        .single();

      if (userErr || !userRow) {
        await sb.auth.admin.deleteUser(authUserId);
        return NextResponse.json({ error: formatSupabaseError(userErr) }, { status: 500 });
      }

      const userId = userRow.id as string;

      // 4. Assign role in public.user_roles
      await sb.from("user_roles").insert({
        user_id: userId,
        role_id: roleRow.id,
      });

      // 5. Create role-specific profile/organisation
      if (parsed.role === "professional") {
        await sb.from("professional_profiles").insert({
          user_id: userId,
          category: parsed.professionalCategory || "captain",
          headline: parsed.professionalCategory === "other" ? customRole : null,
          verification_status: "draft",
          availability_status: "available",
          profile_completion_pct: 15,
        });
      } else {
        const { data: orgRow } = await sb
          .from("operator_organisations")
          .insert({
            owner_user_id: userId,
            company_name: parsed.companyName || `${parsed.fullName} Aviation`,
            organisation_type: parsed.organisationType || "charter_operator",
            country: parsed.country || "Not Specified",
            company_email: email,
            authorised_representative: parsed.fullName,
            contact_number: parsed.phone || null,
            verification_status: "draft",
          })
          .select("id")
          .single();

        if (orgRow?.id) {
          await sb.from("organisation_members").insert({
            organisation_id: orgRow.id,
            user_id: userId,
            member_role: "owner",
          });
        }
      }

      await setSessionCookie(userId, parsed.role);

      await createNotification({
        userId,
        category: "onboarding",
        title: "Welcome to Aestra Jets",
        message:
          parsed.role === "professional"
            ? "Complete your profile, aviation qualifications, and document uploads to submit for verification."
            : "Complete your organisation credentials and submit documents to unlock full verified marketplace access.",
        linkUrl: parsed.role === "professional" ? "/professional/profile" : "/operator/settings",
      });

      await notifyAdmins(
        "registration",
        `New ${parsed.role === "professional" ? "Aviation Professional" : "Operator"} Registration`,
        `${parsed.fullName} (${email}) created an account.`,
        "/admin/users"
      );

      await logAudit({
        actorUserId: userId,
        action: "user.registered",
        entityType: "user",
        entityId: userId,
        afterState: { role: parsed.role, email, provider: "supabase_auth" },
        ipAddress: clientIp(req),
        userAgent: req.headers.get("user-agent"),
      });

      const initials = parsed.fullName
        .trim()
        .split(/\s+/)
        .filter(Boolean)
        .map((p) => p[0])
        .join("")
        .slice(0, 2)
        .toUpperCase();

      const resp = NextResponse.json(
        {
          ok: true,
          redirectTo: getDashboardPathForRole(parsed.role),
          user: { id: userId, email, fullName: parsed.fullName, role: parsed.role },
        },
        { status: 201 }
      );
      resp.cookies.set("aestra_ui", `${parsed.role}|${initials}`, {
        httpOnly: false,
        sameSite: "lax",
        path: "/",
        maxAge: 60 * 60 * 24 * 7,
      });
      return resp;
    }

    // Local SQLite fallback
    const db = getDb();
    const existing = db.prepare("SELECT id FROM users WHERE email = ? LIMIT 1").get(email);
    if (existing) {
      return NextResponse.json(
        { error: "An account with this email already exists." },
        { status: 409 }
      );
    }

    const passwordHash = await hashPassword(parsed.password);
    const verificationToken = generateOpaqueToken();
    const userId = newId();

    withTransaction((tx) => {
      const roleRow = tx
        .prepare("SELECT id FROM roles WHERE slug = ? LIMIT 1")
        .get(parsed.role) as { id: string } | undefined;
      if (!roleRow) {
        throw new Error("Requested role is unavailable.");
      }

      tx.prepare(
        `INSERT INTO users (
          id, email, password_hash, full_name, phone, status,
          email_verified, email_verification_token, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, 'active', 0, ?, ?, ?)`
      ).run(userId, email, passwordHash, parsed.fullName, parsed.phone || null, verificationToken, ts, ts);

      tx.prepare(
        "INSERT INTO user_roles (id, user_id, role_id, created_at) VALUES (?, ?, ?, ?)"
      ).run(newId(), userId, roleRow.id, ts);

      if (parsed.role === "professional") {
        tx.prepare(
          `INSERT INTO professional_profiles (
            id, user_id, category, verification_status, availability_status, profile_completion_pct, created_at, updated_at
          ) VALUES (?, ?, ?, 'draft', 'available', 15, ?, ?)`
        ).run(newId(), userId, parsed.professionalCategory || "captain", ts, ts);
      } else {
        const orgId = newId();
        tx.prepare(
          `INSERT INTO operator_organisations (
            id, owner_user_id, company_name, organisation_type, country,
            company_email, authorised_representative, contact_number,
            verification_status, created_at, updated_at
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'draft', ?, ?)`
        ).run(
          orgId,
          userId,
          parsed.companyName || `${parsed.fullName} Aviation`,
          parsed.organisationType || "charter_operator",
          parsed.country || "Not Specified",
          email,
          parsed.fullName,
          parsed.phone || null,
          ts,
          ts
        );

        tx.prepare(
          `INSERT INTO organisation_members (id, organisation_id, user_id, member_role, created_at)
           VALUES (?, ?, ?, 'owner', ?)`
        ).run(newId(), orgId, userId, ts);
      }
    });

    await setSessionCookie(userId, parsed.role);
    await createNotification({
      userId,
      category: "onboarding",
      title: "Welcome to Aestra Jets",
      message: "Complete your onboarding profile and submit documents for verification.",
      linkUrl: parsed.role === "professional" ? "/professional/profile" : "/operator/settings",
    });
    await notifyAdmins(
      "registration",
      `New ${parsed.role} Registration`,
      `${parsed.fullName} (${email}) registered.`,
      "/admin/users"
    );
    await logAudit({
      actorUserId: userId,
      action: "user.registered",
      entityType: "user",
      entityId: userId,
      afterState: { role: parsed.role, email },
      ipAddress: clientIp(req),
      userAgent: req.headers.get("user-agent"),
    });

    return NextResponse.json(
      {
        ok: true,
        redirectTo: getDashboardPathForRole(parsed.role),
        user: { id: userId, email, fullName: parsed.fullName, role: parsed.role },
      },
      { status: 201 }
    );
  } catch (err) {
    return handleApiError(err);
  }
}
