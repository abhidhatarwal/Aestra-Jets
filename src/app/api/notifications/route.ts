import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth/session";
import { getDb, nowIso } from "@/lib/db/sqlite";
import { getSupabaseAdmin, isSupabaseMode } from "@/lib/supabase/admin";
import { handleApiError } from "@/lib/api/errors";

export async function GET() {
  try {
    const user = await requireAuth();
    if (isSupabaseMode()) {
      const { data } = await getSupabaseAdmin()
        .from("notifications")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })
        .limit(60);
      return NextResponse.json({ notifications: data || [] });
    }
    const db = getDb();
    const notifications = db
      .prepare("SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC LIMIT 60")
      .all(user.id);
    return NextResponse.json({ notifications });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function PATCH(req: Request) {
  try {
    const user = await requireAuth();
    const body = await req.json();
    const ts = nowIso();

    if (isSupabaseMode()) {
      const sb = getSupabaseAdmin();
      if (body.markAllRead) {
        await sb.from("notifications").update({ is_read: true, read_at: ts }).eq("user_id", user.id).eq("is_read", false);
      } else if (body.id) {
        await sb.from("notifications").update({ is_read: true, read_at: ts }).eq("id", String(body.id)).eq("user_id", user.id);
      }
      return NextResponse.json({ ok: true });
    }

    const db = getDb();
    if (body.markAllRead) {
      db.prepare("UPDATE notifications SET is_read = 1, read_at = ? WHERE user_id = ? AND is_read = 0").run(ts, user.id);
    } else if (body.id) {
      db.prepare("UPDATE notifications SET is_read = 1, read_at = ? WHERE id = ? AND user_id = ?").run(ts, String(body.id), user.id);
    }
    return NextResponse.json({ ok: true });
  } catch (err) {
    return handleApiError(err);
  }
}
