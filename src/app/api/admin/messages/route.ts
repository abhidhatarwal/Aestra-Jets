import { NextResponse } from "next/server";
import { z } from "zod";
import { requireRoles } from "@/lib/auth/session";
import { getSupabaseAdmin, formatSupabaseError } from "@/lib/supabase/admin";
import { nowIso } from "@/lib/db/sqlite";
import { handleApiError } from "@/lib/api/errors";
import { sendCompanyUpdateEmail } from "@/lib/email/resend";

const GROUP_SUBJECT = "[INTERNAL_GROUP] Company Updates";
const DM_PREFIX = "[INTERNAL_DM] ";

interface InternalMember {
  id: string;
  fullName: string;
  email: string;
  title: string;
  department: string;
  isAdvisor: boolean;
  level: number;
}

const postSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("start_dm"),
    targetUserId: z.string().uuid(),
  }),
  z.object({
    action: z.literal("send"),
    conversationId: z.string().uuid(),
    body: z.string().trim().min(1, "Message cannot be empty.").max(2000, "Message is too long."),
  }),
]);

function dmSubjectFor(userA: string, userB: string): string {
  const [first, second] = [userA, userB].sort();
  return `${DM_PREFIX}${first}:${second}`;
}

async function loadInternalDirectory(
  sb: ReturnType<typeof getSupabaseAdmin>
): Promise<InternalMember[]> {
  const [{ data: roleLinks }, { data: hierarchySetting }, { data: advisorSetting }] =
    await Promise.all([
      sb
        .from("user_roles")
        .select("user_id, roles(slug), users!user_roles_user_id_fkey!inner(id, email, full_name, status, deleted_at)")
        .in("roles.slug", ["super_admin", "admin_staff"]),
      sb.from("system_settings").select("value_json").eq("key", "org_hierarchy").maybeSingle(),
      sb.from("system_settings").select("value_json").eq("key", "advisory_board").maybeSingle(),
    ]);

  const hierarchyMembers =
    (
      hierarchySetting?.value_json as {
        members?: Array<{
          email: string | null;
          title: string;
          department: string;
          level: number;
        }>;
      } | null
    )?.members || [];

  const advisors =
    (
      advisorSetting?.value_json as {
        advisors?: Array<{
          userId?: string;
          email: string;
          title?: string;
          specialty?: string;
        }>;
      } | null
    )?.advisors || [];

  const seen = new Set<string>();
  const members: InternalMember[] = [];

  for (const row of (roleLinks || []) as Array<Record<string, unknown>>) {
    const roleObj = row.roles as { slug?: string } | Array<{ slug?: string }> | null;
    const roleSlug = Array.isArray(roleObj) ? roleObj[0]?.slug : roleObj?.slug;
    if (roleSlug !== "super_admin" && roleSlug !== "admin_staff") continue;

    const uObj = row.users as
      | { id: string; email: string; full_name: string; status: string; deleted_at: string | null }
      | Array<{ id: string; email: string; full_name: string; status: string; deleted_at: string | null }>
      | null;
    const u = Array.isArray(uObj) ? uObj[0] : uObj;
    if (!u || u.deleted_at || u.status === "deactivated" || u.status === "suspended") continue;
    if (seen.has(u.id)) continue;
    seen.add(u.id);

    const exec = hierarchyMembers.find(
      (m) => m.email && m.email.toLowerCase() === u.email.toLowerCase()
    );
    const adv = advisors.find(
      (a) => a.userId === u.id || a.email.toLowerCase() === u.email.toLowerCase()
    );

    if (exec) {
      members.push({
        id: u.id,
        fullName: u.full_name,
        email: u.email,
        title: exec.title,
        department: exec.department,
        isAdvisor: false,
        level: exec.level,
      });
    } else if (adv) {
      members.push({
        id: u.id,
        fullName: u.full_name,
        email: u.email,
        title: adv.title || "Strategic Advisor",
        department: "Advisory Board",
        isAdvisor: true,
        level: 5,
      });
    } else {
      members.push({
        id: u.id,
        fullName: u.full_name,
        email: u.email,
        title: roleSlug === "super_admin" ? "CEO" : "Executive Staff",
        department: "Operations",
        isAdvisor: false,
        level: roleSlug === "super_admin" ? 1 : 4,
      });
    }
  }

  return members.sort((a, b) => a.level - b.level || a.fullName.localeCompare(b.fullName));
}

async function ensureGroupConversation(
  sb: ReturnType<typeof getSupabaseAdmin>,
  creatorId: string,
  allMemberIds: string[]
): Promise<string> {
  const { data: existing } = await sb
    .from("conversations")
    .select("id")
    .eq("subject", GROUP_SUBJECT)
    .order("created_at", { ascending: true })
    .limit(1)
    .maybeSingle();

  let conversationId = existing?.id as string | undefined;

  if (!conversationId) {
    const { data: created, error } = await sb
      .from("conversations")
      .insert({
        subject: GROUP_SUBJECT,
        created_by: creatorId,
      })
      .select("id")
      .single();
    if (error || !created) {
      throw new Error(formatSupabaseError(error) || "Unable to create Company Updates group.");
    }
    conversationId = created.id;
  }

  // Ensure every active internal member (including Advisory Board) is enrolled
  const { data: currentParts } = await sb
    .from("conversation_participants")
    .select("user_id")
    .eq("conversation_id", conversationId);

  const existingIds = new Set(
    (currentParts || []).map((p: { user_id: string }) => p.user_id)
  );
  const missing = allMemberIds.filter((id) => !existingIds.has(id));
  if (missing.length > 0) {
    await sb.from("conversation_participants").insert(
      missing.map((user_id) => ({
        conversation_id: conversationId!,
        user_id,
      }))
    );
  }

  return conversationId!;
}

export async function GET(req: Request) {
  try {
    const user = await requireRoles(["super_admin", "admin_staff"]);
    const sb = getSupabaseAdmin();
    const { searchParams } = new URL(req.url);
    const requestedConvId = searchParams.get("conversationId");

    const directory = await loadInternalDirectory(sb);
    const memberMap = new Map(directory.map((m) => [m.id, m]));
    const groupConversationId = await ensureGroupConversation(
      sb,
      user.id,
      directory.map((m) => m.id)
    );

    // Fetch all internal conversations the caller participates in
    const { data: partRows } = await sb
      .from("conversation_participants")
      .select("conversation_id, last_read_at")
      .eq("user_id", user.id);

    const lastReadMap = new Map(
      (partRows || []).map((r: { conversation_id: string; last_read_at: string | null }) => [
        r.conversation_id,
        r.last_read_at,
      ])
    );

    const convIds = Array.from(lastReadMap.keys());
    const { data: allConvRows } = convIds.length
      ? await sb
          .from("conversations")
          .select("id, subject, updated_at")
          .in("id", convIds)
          .order("updated_at", { ascending: false })
      : { data: [] };

    const convRows = (allConvRows || []).filter(
      (c: { subject: string }) =>
        c.subject === GROUP_SUBJECT || c.subject.startsWith(DM_PREFIX)
    );

    const internalConvIds = (convRows || []).map((c: { id: string }) => c.id);

    // Fetch latest message & unread counts per internal conversation
    const { data: msgMetaRows } = internalConvIds.length
      ? await sb
          .from("messages")
          .select("id, conversation_id, sender_id, body, created_at")
          .in("conversation_id", internalConvIds)
          .order("created_at", { ascending: false })
          .limit(300)
      : { data: [] };

    const unreadCounts: Record<string, number> = {};
    const lastMessages: Record<string, { body: string; createdAt: string; senderId: string }> = {};

    for (const m of (msgMetaRows || []) as Array<{
      conversation_id: string;
      sender_id: string;
      body: string;
      created_at: string;
    }>) {
      if (!lastMessages[m.conversation_id]) {
        lastMessages[m.conversation_id] = {
          body: m.body,
          createdAt: m.created_at,
          senderId: m.sender_id,
        };
      }
      const lastRead = lastReadMap.get(m.conversation_id);
      if (
        m.sender_id !== user.id &&
        (!lastRead || new Date(m.created_at).getTime() > new Date(lastRead).getTime())
      ) {
        unreadCounts[m.conversation_id] = (unreadCounts[m.conversation_id] || 0) + 1;
      }
    }

    const dmConversations = (convRows || [])
      .filter((c: { subject: string }) => c.subject.startsWith(DM_PREFIX))
      .map((c: { id: string; subject: string; updated_at: string }) => {
        const pair = c.subject.slice(DM_PREFIX.length).split(":");
        const otherId = pair.find((id) => id !== user.id) || pair[0];
        return {
          id: c.id,
          otherUserId: otherId,
          updatedAt: c.updated_at,
          unreadCount: unreadCounts[c.id] || 0,
          lastMessage: lastMessages[c.id] || null,
        };
      });

    // Resolve active conversation to load full message history
    const activeId = requestedConvId || groupConversationId;
    if (!lastReadMap.has(activeId) || !internalConvIds.includes(activeId)) {
      return NextResponse.json({ error: "Conversation not accessible." }, { status: 403 });
    }

    const { data: activeMessages } = await sb
      .from("messages")
      .select("id, conversation_id, sender_id, body, created_at")
      .eq("conversation_id", activeId)
      .order("created_at", { ascending: true })
      .limit(200);

    // Mark active conversation read
    const readTs = nowIso();
    await sb
      .from("conversation_participants")
      .update({ last_read_at: readTs })
      .eq("conversation_id", activeId)
      .eq("user_id", user.id);

    const enrichedMessages = (activeMessages || []).map(
      (m: { id: string; sender_id: string; body: string; created_at: string }) => {
        const sender = memberMap.get(m.sender_id);
        return {
          id: m.id,
          senderId: m.sender_id,
          senderName: sender?.fullName || "Former Member",
          senderTitle: sender?.title || "Team",
          senderDepartment: sender?.department || "",
          isAdvisor: Boolean(sender?.isAdvisor),
          isOfficial: Boolean(sender && !sender.isAdvisor && sender.level <= 3),
          isMine: m.sender_id === user.id,
          body: m.body,
          createdAt: m.created_at,
        };
      }
    );

    return NextResponse.json({
      meId: user.id,
      group: {
        id: groupConversationId,
        name: "Company Updates",
        memberCount: directory.length,
        unreadCount: activeId === groupConversationId ? 0 : unreadCounts[groupConversationId] || 0,
        lastMessage: lastMessages[groupConversationId] || null,
      },
      directory: directory.filter((m) => m.id !== user.id),
      dmConversations: dmConversations.map((d) => ({
        ...d,
        unreadCount: d.id === activeId ? 0 : d.unreadCount,
      })),
      activeConversationId: activeId,
      messages: enrichedMessages,
    });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(req: Request) {
  try {
    const user = await requireRoles(["super_admin", "admin_staff"]);
    const parsed = postSchema.parse(await req.json());
    const sb = getSupabaseAdmin();
    const ts = nowIso();

    const directory = await loadInternalDirectory(sb);
    const validIds = new Set(directory.map((m) => m.id));

    if (parsed.action === "start_dm") {
      if (parsed.targetUserId === user.id) {
        return NextResponse.json({ error: "Cannot start a chat with yourself." }, { status: 400 });
      }
      if (!validIds.has(parsed.targetUserId)) {
        return NextResponse.json(
          { error: "Selected user is not an active internal team or advisory member." },
          { status: 404 }
        );
      }

      const subject = dmSubjectFor(user.id, parsed.targetUserId);
      const { data: existing } = await sb
        .from("conversations")
        .select("id")
        .eq("subject", subject)
        .limit(1)
        .maybeSingle();

      if (existing) {
        return NextResponse.json({ ok: true, conversationId: existing.id });
      }

      const { data: created, error } = await sb
        .from("conversations")
        .insert({
          subject,
          created_by: user.id,
        })
        .select("id")
        .single();

      if (error || !created) {
        return NextResponse.json({ error: formatSupabaseError(error) }, { status: 500 });
      }

      await sb.from("conversation_participants").insert([
        { conversation_id: created.id, user_id: user.id, last_read_at: ts },
        { conversation_id: created.id, user_id: parsed.targetUserId },
      ]);

      return NextResponse.json({ ok: true, conversationId: created.id });
    }

    // Send message flow
    const { data: conv } = await sb
      .from("conversations")
      .select("id, subject")
      .eq("id", parsed.conversationId)
      .maybeSingle();

    if (
      !conv ||
      (conv.subject !== GROUP_SUBJECT && !String(conv.subject).startsWith(DM_PREFIX))
    ) {
      return NextResponse.json({ error: "Internal conversation not found." }, { status: 404 });
    }

    const { data: membership } = await sb
      .from("conversation_participants")
      .select("user_id")
      .eq("conversation_id", conv.id)
      .eq("user_id", user.id)
      .maybeSingle();

    if (!membership) {
      return NextResponse.json(
        { error: "You are not a participant in this conversation." },
        { status: 403 }
      );
    }

    const { data: message, error: msgErr } = await sb
      .from("messages")
      .insert({
        conversation_id: conv.id,
        sender_id: user.id,
        body: parsed.body,
        created_at: ts,
      })
      .select("id, created_at")
      .single();

    if (msgErr || !message) {
      return NextResponse.json({ error: formatSupabaseError(msgErr) }, { status: 500 });
    }

    await Promise.all([
      sb.from("conversations").update({ updated_at: ts }).eq("id", conv.id),
      sb
        .from("conversation_participants")
        .update({ last_read_at: ts })
        .eq("conversation_id", conv.id)
        .eq("user_id", user.id),
    ]);

    // Notify recipients inside the portal notification centre
    const isGroup = conv.subject === GROUP_SUBJECT;
    const recipientIds = isGroup
      ? directory.map((m) => m.id).filter((id) => id !== user.id)
      : String(conv.subject)
          .slice(DM_PREFIX.length)
          .split(":")
          .filter((id) => id !== user.id && validIds.has(id));

    if (recipientIds.length > 0) {
      const preview = parsed.body.length > 120 ? `${parsed.body.slice(0, 117)}...` : parsed.body;
      const senderLabel = user.executiveTitle
        ? `${user.fullName} (${user.executiveTitle})`
        : user.fullName;

      await sb.from("notifications").insert(
        recipientIds.map((user_id) => ({
          user_id,
          category: isGroup ? "internal_update" : "internal_message",
          title: isGroup ? `Company Update · ${senderLabel}` : `Message from ${senderLabel}`,
          message: preview,
          link_url: `/admin/messages?c=${conv.id}`,
          is_read: false,
        }))
      );

      // Email entire team + Advisory Board for official Company Updates group posts (non-blocking)
      if (isGroup) {
        const recipientEmails = directory
          .filter((m) => recipientIds.includes(m.id))
          .map((m) => m.email);
        const appUrl = process.env.NEXT_PUBLIC_APP_URL || "https://www.aestrajets.com";
        sendCompanyUpdateEmail({
          to: recipientEmails,
          senderName: user.fullName,
          senderTitle: user.executiveTitle || "Leadership",
          messagePreview: parsed.body,
          conversationUrl: `${appUrl}/admin/messages?c=${conv.id}`,
        }).catch(() => {});
      }
    }

    return NextResponse.json({ ok: true, messageId: message.id, createdAt: message.created_at });
  } catch (err) {
    return handleApiError(err);
  }
}
