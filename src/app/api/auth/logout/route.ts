import { NextResponse } from "next/server";
import { clearSessionCookie, getSessionUser } from "@/lib/auth/session";
import { logAudit } from "@/lib/audit";

export async function POST() {
  const user = await getSessionUser();
  await clearSessionCookie();
  if (user && !user.isEphemeral) {
    logAudit({
      actorUserId: user.id,
      action: "user.logout",
      entityType: "user",
      entityId: user.id,
    });
  }
  return NextResponse.json({ ok: true });
}
