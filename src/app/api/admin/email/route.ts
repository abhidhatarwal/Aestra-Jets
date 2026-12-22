import { NextResponse } from "next/server";
import { z } from "zod";
import { requireRoles } from "@/lib/auth/session";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import { isEmailConfigured, sendEmail, renderBrandEmail } from "@/lib/email/resend";
import { logAudit } from "@/lib/audit";
import { handleApiError, clientIp } from "@/lib/api/errors";

const manualEmailSchema = z.object({
  mode: z.enum(["custom", "all_team", "all_advisors", "all_internal"]).default("custom"),
  to: z.string().trim().optional().default(""),
  fromAddress: z
    .string()
    .trim()
    .email("Sender must be a valid @aestrajets.com address.")
    .refine(
      (v) => v.toLowerCase().endsWith("@aestrajets.com"),
      "Sender email must use the verified @aestrajets.com domain."
    )
    .optional(),
  senderName: z.string().trim().max(80).optional().default("Aestra Jets"),
  replyTo: z.string().trim().email().optional().or(z.literal("")),
  eyebrow: z.string().trim().max(60).optional().default("Official Communication"),
  subject: z.string().trim().min(2, "Subject is required.").max(180),
  body: z.string().trim().min(2, "Message body is required.").max(8000),
  ctaLabel: z.string().trim().max(50).optional().default(""),
  ctaUrl: z.string().trim().max(300).optional().default(""),
});

function escapeHtml(input: string): string {
  return input
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function isLevel1To3(user: { roles: string[]; hierarchyLevel?: number; isAdvisor?: boolean }) {
  if (user.isAdvisor) return false;
  return (
    user.roles.includes("super_admin") ||
    user.hierarchyLevel === 1 ||
    user.hierarchyLevel === 2 ||
    user.hierarchyLevel === 3
  );
}

export async function POST(req: Request) {
  try {
    const actor = await requireRoles(["super_admin", "admin_staff"]);
    if (!isLevel1To3(actor)) {
      return NextResponse.json(
        { error: "Manual email dispatch is restricted to CEO, COO, and VP Ops (Levels 1–3)." },
        { status: 403 }
      );
    }

    if (!isEmailConfigured()) {
      return NextResponse.json(
        { error: "Email service (RESEND_API_KEY) is not configured yet." },
        { status: 400 }
      );
    }

    const parsed = manualEmailSchema.parse(await req.json());
    const sb = getSupabaseAdmin();

    // Resolve recipient list cleanly based on selected mode
    let recipients: string[] = [];

    if (parsed.mode === "custom") {
      const split = parsed.to
        .split(/[,;\s]+/)
        .map((s) => s.trim().toLowerCase())
        .filter(Boolean);
      const emailCheck = z.string().email();
      const invalid = split.filter((e) => !emailCheck.safeParse(e).success);
      if (invalid.length > 0) {
        return NextResponse.json(
          { error: `Invalid recipient email(s): ${invalid.join(", ")}` },
          { status: 400 }
        );
      }
      recipients = Array.from(new Set(split));
    } else {
      const { data: rows } = await sb
        .from("system_settings")
        .select("key, value_json")
        .in("key", ["org_hierarchy", "advisory_board"]);

      const orgRow = (rows || []).find((r: { key: string }) => r.key === "org_hierarchy");
      const advRow = (rows || []).find((r: { key: string }) => r.key === "advisory_board");

      const teamEmails = (
        (orgRow?.value_json as { members?: Array<{ email: string | null }> } | null)?.members || []
      )
        .map((m) => m.email?.trim().toLowerCase())
        .filter((e): e is string => Boolean(e));

      const advisorEmails = (
        (advRow?.value_json as { advisors?: Array<{ email: string; status?: string }> } | null)
          ?.advisors || []
      )
        .filter((a) => a.status !== "suspended")
        .map((a) => a.email?.trim().toLowerCase())
        .filter((e): e is string => Boolean(e));

      if (parsed.mode === "all_team") recipients = Array.from(new Set(teamEmails));
      else if (parsed.mode === "all_advisors") recipients = Array.from(new Set(advisorEmails));
      else recipients = Array.from(new Set([...teamEmails, ...advisorEmails]));
    }

    if (recipients.length === 0) {
      return NextResponse.json({ error: "No valid recipients found." }, { status: 400 });
    }
    if (recipients.length > 50) {
      return NextResponse.json(
        { error: "Maximum 50 recipients per manual email send." },
        { status: 400 }
      );
    }

    const fromAddr = parsed.fromAddress?.toLowerCase() || "fly@aestrajets.com";
    const fromHeader = `${parsed.senderName || "Aestra Jets"} <${fromAddr}>`;

    const safeCtaUrl =
      parsed.ctaUrl && /^https?:\/\//i.test(parsed.ctaUrl) ? parsed.ctaUrl : undefined;
    const safeCtaLabel = safeCtaUrl && parsed.ctaLabel ? parsed.ctaLabel : undefined;

    const paragraphs = parsed.body
      .split(/\n{2,}/)
      .map(
        (p) =>
          `<p style="margin:0 0 14px;color:#F2EEE3;">${escapeHtml(p).replace(/\n/g, "<br />")}</p>`
      )
      .join("");

    const html = renderBrandEmail({
      eyebrow: parsed.eyebrow || "Official Communication",
      heading: parsed.subject,
      bodyHtml: paragraphs,
      ctaLabel: safeCtaLabel,
      ctaUrl: safeCtaUrl,
    });

    const textBody = `${parsed.body}${safeCtaUrl ? `\n\n${safeCtaLabel || "Open Link"}: ${safeCtaUrl}` : ""}`;

    // Send individually via Resend when broadcasting so recipients don't see each other's emails
    const results = await Promise.all(
      recipients.map((email) =>
        sendEmail({
          to: email,
          from: fromHeader,
          replyTo: parsed.replyTo || undefined,
          subject: parsed.subject,
          html,
          text: textBody,
        })
      )
    );

    const sentCount = results.filter((r) => r.sent).length;
    const failed = results
      .map((r, i) => (!r.sent ? `${recipients[i]}: ${r.error || "failed"}` : null))
      .filter(Boolean);

    await logAudit({
      actorUserId: actor.id,
      action: "admin.manual_email_sent",
      entityType: "email",
      entityId: null,
      afterState: {
        from: fromAddr,
        mode: parsed.mode,
        recipientCount: recipients.length,
        sentCount,
        subject: parsed.subject,
      },
      ipAddress: clientIp(req),
      userAgent: req.headers.get("user-agent"),
    });

    if (sentCount === 0) {
      return NextResponse.json(
        { error: failed.join("; ") || "Failed to send email." },
        { status: 502 }
      );
    }

    return NextResponse.json({
      ok: true,
      sentCount,
      failedCount: failed.length,
      failed,
    });
  } catch (err) {
    return handleApiError(err);
  }
}
