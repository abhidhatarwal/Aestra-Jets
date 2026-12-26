/**
 * Aestra Jets — Transactional Email Service (Resend REST API)
 * Uses native fetch (zero extra dependencies, works seamlessly on Vercel).
 * Gracefully skips sending when RESEND_API_KEY is not configured.
 */

const RESEND_API_URL = "https://api.resend.com/emails";
const APP_URL = process.env.NEXT_PUBLIC_APP_URL || "https://www.aestrajets.com";

export function isEmailConfigured(): boolean {
  return Boolean(process.env.RESEND_API_KEY && process.env.RESEND_API_KEY.trim().length > 0);
}

export function getFromAddress(): string {
  return process.env.EMAIL_FROM?.trim() || "Aestra Jets <fly@aestrajets.com>";
}

function escapeHtml(input: string): string {
  return input
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function renderBrandEmail(params: {
  eyebrow: string;
  heading: string;
  bodyHtml: string;
  ctaLabel?: string;
  ctaUrl?: string;
  footerNote?: string;
}): string {
  const ctaBlock =
    params.ctaLabel && params.ctaUrl
      ? `
      <div style="margin: 28px 0 8px;">
        <a href="${escapeHtml(params.ctaUrl)}" style="display:inline-block;padding:12px 26px;background-color:#C49A45;color:#07140D;text-decoration:none;font-size:12px;font-weight:700;letter-spacing:0.16em;text-transform:uppercase;border-radius:2px;">
          ${escapeHtml(params.ctaLabel)}
        </a>
      </div>`
      : "";

  return `<!DOCTYPE html>
<html lang="en">
<head><meta charset="utf-8" /><meta name="viewport" content="width=device-width,initial-scale=1" /></head>
<body style="margin:0;padding:0;background-color:#07140D;color:#F2EEE3;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Inter,Helvetica,Arial,sans-serif;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:#07140D;padding:32px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:580px;background-color:#172B1D;border:1px solid rgba(196,154,69,0.45);border-radius:2px;">
          <tr>
            <td style="padding:28px 32px;border-bottom:1px solid #354333;">
              <div style="font-family:Georgia,'Times New Roman',serif;font-size:22px;letter-spacing:0.06em;color:#F2EEE3;">
                Aestra <span style="color:#D5AE5B;">Jets</span>
              </div>
              <div style="font-size:10px;letter-spacing:0.18em;text-transform:uppercase;color:#BDB9AA;margin-top:4px;">
                Connecting Aviation&rsquo;s Finest
              </div>
            </td>
          </tr>
          <tr>
            <td style="padding:32px;">
              <div style="font-size:10px;letter-spacing:0.22em;text-transform:uppercase;color:#D5AE5B;margin-bottom:10px;">
                ${escapeHtml(params.eyebrow)}
              </div>
              <h1 style="margin:0 0 18px;font-family:Georgia,'Times New Roman',serif;font-size:26px;font-weight:400;color:#F2EEE3;line-height:1.25;">
                ${escapeHtml(params.heading)}
              </h1>
              <div style="font-size:14px;line-height:1.65;color:#F2EEE3;">
                ${params.bodyHtml}
              </div>
              ${ctaBlock}
            </td>
          </tr>
          <tr>
            <td style="padding:20px 32px;border-top:1px solid #354333;background-color:#102317;">
              <p style="margin:0;font-size:11px;line-height:1.5;color:#BDB9AA;">
                ${escapeHtml(
                  params.footerNote ||
                    "This is an automated communication from Aestra Jets. Please do not share passwords or sensitive documents via email."
                )}
              </p>
              <p style="margin:8px 0 0;font-size:10px;color:#8D8A7E;">
                &copy; ${new Date().getFullYear()} Aestra Jets &middot; <a href="${APP_URL}" style="color:#D5AE5B;text-decoration:none;">www.aestrajets.com</a>
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

export interface SendEmailResult {
  sent: boolean;
  skipped?: boolean;
  id?: string;
  error?: string;
}

export async function sendEmail(params: {
  to: string | string[];
  subject: string;
  html: string;
  text?: string;
  replyTo?: string;
  from?: string;
}): Promise<SendEmailResult> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  if (!apiKey) {
    return { sent: false, skipped: true, error: "RESEND_API_KEY not configured." };
  }

  try {
    const res = await fetch(RESEND_API_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: params.from?.trim() || getFromAddress(),
        to: Array.isArray(params.to) ? params.to : [params.to],
        subject: params.subject,
        html: params.html,
        ...(params.text ? { text: params.text } : {}),
        ...(params.replyTo ? { reply_to: params.replyTo } : {}),
      }),
    });

    const data = (await res.json().catch(() => ({}))) as { id?: string; message?: string };
    if (!res.ok) {
      return { sent: false, error: data.message || `Resend HTTP ${res.status}` };
    }
    return { sent: true, id: data.id };
  } catch (err) {
    return {
      sent: false,
      error: err instanceof Error ? err.message : "Network error sending email.",
    };
  }
}

export async function sendOnboardingCredentialsEmail(params: {
  to: string;
  fullName: string;
  title: string;
  tempPassword: string;
  isAdvisor?: boolean;
}): Promise<SendEmailResult> {
  const loginUrl = `${APP_URL}/login`;
  const eyebrow = params.isAdvisor ? "Advisory Board Invitation" : "Executive Portal Invitation";
  const bodyHtml = `
    <p style="margin:0 0 14px;">Hello ${escapeHtml(params.fullName)},</p>
    <p style="margin:0 0 18px;color:#BDB9AA;">
      Your <strong style="color:#F2EEE3;">${escapeHtml(params.title)}</strong> account on the Aestra Jets portal has been prepared. Use the temporary credentials below for your first sign-in:
    </p>
    <div style="background-color:#07140D;border:1px solid rgba(196,154,69,0.4);padding:16px 20px;border-radius:2px;margin:0 0 18px;">
      <div style="font-size:12px;color:#BDB9AA;margin-bottom:6px;">
        Email: <strong style="color:#E6C985;">${escapeHtml(params.to)}</strong>
      </div>
      <div style="font-size:12px;color:#BDB9AA;">
        Temporary Password: <code style="color:#E6C985;font-family:monospace;font-size:13px;">${escapeHtml(params.tempPassword)}</code>
      </div>
    </div>
    <p style="margin:0;color:#BDB9AA;">
      For your security, you will be prompted immediately on first login to create your own permanent password and complete your profile before accessing the portal.
    </p>
  `;

  return sendEmail({
    to: params.to,
    subject: `Your Aestra Jets ${params.title} Portal Credentials`,
    html: renderBrandEmail({
      eyebrow,
      heading: "Welcome to Aestra Jets",
      bodyHtml,
      ctaLabel: "Sign In & Activate Account",
      ctaUrl: loginUrl,
    }),
    text: `Welcome to Aestra Jets.\n\nRole: ${params.title}\nEmail: ${params.to}\nTemporary Password: ${params.tempPassword}\nSign In: ${loginUrl}\n\nOn first login, you will create your own password and complete your profile.`,
  });
}

export async function sendCompanyUpdateEmail(params: {
  to: string[];
  senderName: string;
  senderTitle: string;
  messagePreview: string;
  conversationUrl: string;
}): Promise<SendEmailResult> {
  if (params.to.length === 0) return { sent: false, skipped: true };

  const bodyHtml = `
    <p style="margin:0 0 14px;color:#BDB9AA;">
      <strong style="color:#F2EEE3;">${escapeHtml(params.senderName)}</strong>
      <span style="color:#D5AE5B;">(${escapeHtml(params.senderTitle)})</span>
      posted a new update in <strong style="color:#F2EEE3;">Company Updates</strong>:
    </p>
    <div style="background-color:#07140D;border-left:3px solid #C49A45;padding:14px 18px;border-radius:2px;color:#F2EEE3;white-space:pre-wrap;">
      ${escapeHtml(params.messagePreview)}
    </div>
  `;

  return sendEmail({
    to: params.to,
    subject: `Company Update from ${params.senderName} (${params.senderTitle})`,
    html: renderBrandEmail({
      eyebrow: "Internal Announcement",
      heading: "New Company Update",
      bodyHtml,
      ctaLabel: "View in Portal",
      ctaUrl: params.conversationUrl,
    }),
    text: `New Aestra Jets Company Update from ${params.senderName} (${params.senderTitle}):\n\n${params.messagePreview}\n\nView: ${params.conversationUrl}`,
  });
}

export async function sendVerificationStatusEmail(params: {
  to: string;
  name: string;
  entityType: "professional" | "operator" | "document";
  status: string;
  reason?: string | null;
}): Promise<SendEmailResult> {
  const label =
    params.entityType === "operator"
      ? "Organisation Verification"
      : params.entityType === "document"
        ? "Document Review"
        : "Professional Verification";
  const cleanStatus = params.status.replace(/_/g, " ").replace(/\b\w/g, (m) => m.toUpperCase());

  const bodyHtml = `
    <p style="margin:0 0 14px;">Hello ${escapeHtml(params.name)},</p>
    <p style="margin:0 0 14px;color:#BDB9AA;">
      Your ${escapeHtml(label.toLowerCase())} status has been updated to:
      <strong style="color:#E6C985;">${escapeHtml(cleanStatus)}</strong>.
    </p>
    ${
      params.reason
        ? `<div style="background-color:#07140D;border:1px solid #354333;padding:14px 16px;border-radius:2px;color:#F2EEE3;">
             <strong>Reviewer Note:</strong> ${escapeHtml(params.reason)}
           </div>`
        : ""
    }
  `;

  return sendEmail({
    to: params.to,
    subject: `Aestra Jets — ${label}: ${cleanStatus}`,
    html: renderBrandEmail({
      eyebrow: "Compliance & Verification",
      heading: `${label} Update`,
      bodyHtml,
      ctaLabel: "Open Portal",
      ctaUrl: `${APP_URL}/login`,
    }),
    text: `Hello ${params.name},\n\nYour ${label} status is now: ${cleanStatus}.${params.reason ? `\nNote: ${params.reason}` : ""}\n\nOpen portal: ${APP_URL}/login`,
  });
}

export async function sendRegistrationOtpEmail(params: {
  to: string;
  fullName: string;
  code: string;
}): Promise<SendEmailResult> {
  const firstName = (params.fullName || "there").trim().split(/\s+/)[0];
  const bodyHtml = `
    <p style="margin:0 0 14px;">Hello ${escapeHtml(firstName)},</p>
    <p style="margin:0 0 20px;color:#BDB9AA;">
      Enter the 6-digit verification code below to confirm your email address and activate your Aestra Jets account:
    </p>
    <div style="background-color:#07140D;border:1px solid rgba(196,154,69,0.5);padding:20px;border-radius:4px;margin:0 0 20px;text-align:center;">
      <div style="font-family:ui-monospace,SFMono-Regular,Menlo,Monaco,Consolas,monospace;font-size:32px;font-weight:600;letter-spacing:0.32em;color:#E6C985;padding-left:0.32em;">
        ${escapeHtml(params.code)}
      </div>
    </div>
    <p style="margin:0;color:#BDB9AA;font-size:13px;">
      This code expires in <strong style="color:#F2EEE3;">10 minutes</strong>. If you did not request this signup, you can safely ignore this email.
    </p>
  `;

  return sendEmail({
    to: params.to,
    subject: `${params.code} is your Aestra Jets verification code`,
    html: renderBrandEmail({
      eyebrow: "Email Verification",
      heading: "Verify your email",
      bodyHtml,
      footerNote:
        "Never share this verification code with anyone. Aestra Jets staff will never ask for your code.",
    }),
    text: `Hello ${firstName},\n\nYour Aestra Jets verification code is: ${params.code}\n\nThis code expires in 10 minutes. If you did not request this signup, ignore this email.`,
  });
}
