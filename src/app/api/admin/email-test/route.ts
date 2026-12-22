import { NextResponse } from "next/server";
import { requireRoles } from "@/lib/auth/session";
import {
  isEmailConfigured,
  getFromAddress,
  sendEmail,
  renderBrandEmail,
} from "@/lib/email/resend";
import { handleApiError } from "@/lib/api/errors";

export async function POST(req: Request) {
  try {
    const ceo = await requireRoles(["super_admin"]);
    if (!isEmailConfigured()) {
      return NextResponse.json(
        {
          ok: false,
          error:
            "RESEND_API_KEY is not configured yet. Add RESEND_API_KEY and EMAIL_FROM in Vercel Environment Variables and redeploy.",
        },
        { status: 400 }
      );
    }

    const body = (await req.json().catch(() => ({}))) as { to?: string };
    const to = body.to?.trim() || ceo.email;

    const result = await sendEmail({
      to,
      subject: "Aestra Jets — Email Delivery Test",
      html: renderBrandEmail({
        eyebrow: "System Verification",
        heading: "Domain Email Connected",
        bodyHtml: `<p style="margin:0;color:#BDB9AA;">This confirms that transactional emails from <strong style="color:#E6C985;">${getFromAddress()}</strong> are working cleanly through Resend.</p>`,
      }),
      text: `Aestra Jets email delivery test succeeded from ${getFromAddress()}.`,
    });

    if (!result.sent) {
      return NextResponse.json({ ok: false, error: result.error }, { status: 502 });
    }

    return NextResponse.json({ ok: true, id: result.id, from: getFromAddress(), to });
  } catch (err) {
    return handleApiError(err);
  }
}
