import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth/session";
import { getDb, newId, nowIso } from "@/lib/db/sqlite";
import { getSupabaseAdmin, isSupabaseMode } from "@/lib/supabase/admin";
import { createNotification } from "@/lib/audit";
import { handleApiError } from "@/lib/api/errors";

export async function GET(req: Request) {
  try {
    const user = await requireAuth();
    const { searchParams } = new URL(req.url);
    const conversationId = searchParams.get("conversationId");

    if (isSupabaseMode()) {
      const sb = getSupabaseAdmin();
      if (conversationId) {
        const { data: member } = await sb
          .from("conversation_participants")
          .select("user_id")
          .eq("conversation_id", conversationId)
          .eq("user_id", user.id)
          .maybeSingle();
        if (!member && !user.roles.includes("super_admin")) {
          return NextResponse.json({ error: "Access denied." }, { status: 403 });
        }
        await sb
          .from("conversation_participants")
          .update({ last_read_at: nowIso() })
          .eq("conversation_id", conversationId)
          .eq("user_id", user.id);

        const { data: msgs } = await sb
          .from("messages")
          .select("*, users!sender_id(full_name)")
          .eq("conversation_id", conversationId)
          .order("created_at", { ascending: true });
        return NextResponse.json({
          messages: (msgs || []).map((m: Record<string, unknown>) => ({
            ...m,
            sender_name: (m.users as { full_name?: string } | null)?.full_name || "User",
          })),
        });
      }

      const { data: parts } = await sb
        .from("conversation_participants")
        .select("conversation_id, conversations(*)")
        .eq("user_id", user.id);
      const conversations = (parts || [])
        .map((p: Record<string, unknown>) => p.conversations)
        .filter(Boolean);
      return NextResponse.json({ conversations });
    }

    const db = getDb();
    if (conversationId) {
      const member = db.prepare("SELECT 1 FROM conversation_participants WHERE conversation_id = ? AND user_id = ? LIMIT 1").get(conversationId, user.id);
      if (!member && !user.roles.includes("super_admin")) {
        return NextResponse.json({ error: "Access denied." }, { status: 403 });
      }
      db.prepare("UPDATE conversation_participants SET last_read_at = ? WHERE conversation_id = ? AND user_id = ?").run(nowIso(), conversationId, user.id);
      const messages = db.prepare("SELECT m.*, u.full_name as sender_name FROM messages m JOIN users u ON u.id = m.sender_id WHERE m.conversation_id = ? ORDER BY m.created_at ASC").all(conversationId);
      return NextResponse.json({ messages });
    }

    const conversations = db.prepare(
      `SELECT c.*, (SELECT body FROM messages m WHERE m.conversation_id = c.id ORDER BY m.created_at DESC LIMIT 1) as last_message,
              (SELECT created_at FROM messages m WHERE m.conversation_id = c.id ORDER BY m.created_at DESC LIMIT 1) as last_message_at
       FROM conversations c JOIN conversation_participants cp ON cp.conversation_id = c.id
       WHERE cp.user_id = ? ORDER BY COALESCE(last_message_at, c.created_at) DESC`
    ).all(user.id);
    return NextResponse.json({ conversations });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(req: Request) {
  try {
    const user = await requireAuth();
    const body = await req.json();
    const ts = nowIso();

    if (isSupabaseMode()) {
      const sb = getSupabaseAdmin();
      if (body.conversationId) {
        const convId = String(body.conversationId);
        const { data: member } = await sb.from("conversation_participants").select("user_id").eq("conversation_id", convId).eq("user_id", user.id).maybeSingle();
        if (!member) return NextResponse.json({ error: "Access denied." }, { status: 403 });
        const messageBody = String(body.body || "").trim();
        if (!messageBody) return NextResponse.json({ error: "Message cannot be empty." }, { status: 400 });

        const { data: msg } = await sb.from("messages").insert({ conversation_id: convId, sender_id: user.id, body: messageBody }).select("id").single();
        await sb.from("conversations").update({ updated_at: ts }).eq("id", convId);
        const { data: others } = await sb.from("conversation_participants").select("user_id").eq("conversation_id", convId).neq("user_id", user.id);
        for (const o of others || []) {
          await createNotification({
            userId: o.user_id,
            category: "message",
            title: `New message from ${user.fullName}`,
            message: messageBody.slice(0, 120),
            linkUrl: user.primaryRole === "operator" ? "/professional/messages" : "/operator/messages",
          });
        }
        return NextResponse.json({ ok: true, id: msg?.id }, { status: 201 });
      }

      const recipientUserId = String(body.recipientUserId || "");
      const subject = String(body.subject || "Assignment Communication").trim();
      const firstMessage = String(body.body || "").trim();
      if (!recipientUserId || !firstMessage) return NextResponse.json({ error: "Recipient and message body are required." }, { status: 400 });

      const { data: conv } = await sb.from("conversations").insert({ booking_id: body.bookingId || null, requirement_id: body.requirementId || null, subject, created_by: user.id }).select("id").single();
      if (!conv) return NextResponse.json({ error: "Failed to create thread." }, { status: 500 });
      await sb.from("conversation_participants").insert([
        { conversation_id: conv.id, user_id: user.id },
        { conversation_id: conv.id, user_id: recipientUserId },
      ]);
      await sb.from("messages").insert({ conversation_id: conv.id, sender_id: user.id, body: firstMessage });
      await createNotification({ userId: recipientUserId, category: "message", title: `New thread: ${subject}`, message: `${user.fullName}: ${firstMessage.slice(0, 100)}` });
      return NextResponse.json({ ok: true, conversationId: conv.id }, { status: 201 });
    }

    const db = getDb();
    if (body.conversationId) {
      const convId = String(body.conversationId);
      const member = db.prepare("SELECT 1 FROM conversation_participants WHERE conversation_id = ? AND user_id = ? LIMIT 1").get(convId, user.id);
      if (!member) return NextResponse.json({ error: "Access denied." }, { status: 403 });
      const messageBody = String(body.body || "").trim();
      if (!messageBody) return NextResponse.json({ error: "Message cannot be empty." }, { status: 400 });
      const msgId = newId();
      db.prepare("INSERT INTO messages (id, conversation_id, sender_id, body, created_at) VALUES (?, ?, ?, ?, ?)").run(msgId, convId, user.id, messageBody, ts);
      db.prepare("UPDATE conversations SET updated_at = ? WHERE id = ?").run(ts, convId);
      return NextResponse.json({ ok: true, id: msgId }, { status: 201 });
    }
    return NextResponse.json({ error: "Invalid message payload." }, { status: 400 });
  } catch (err) {
    return handleApiError(err);
  }
}
