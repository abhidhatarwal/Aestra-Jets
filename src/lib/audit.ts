import { getDb, newId, nowIso } from "@/lib/db/sqlite";
import { getSupabaseAdmin, isSupabaseMode } from "@/lib/supabase/admin";

export interface AuditInput {
  actorUserId?: string | null;
  action: string;
  entityType: string;
  entityId?: string | null;
  beforeState?: unknown;
  afterState?: unknown;
  ipAddress?: string | null;
  userAgent?: string | null;
}

export async function logAudit(input: AuditInput): Promise<void> {
  try {
    if (isSupabaseMode()) {
      await getSupabaseAdmin().from("audit_logs").insert({
        actor_user_id: input.actorUserId ?? null,
        action: input.action,
        entity_type: input.entityType,
        entity_id: input.entityId ?? null,
        before_state: input.beforeState ?? null,
        after_state: input.afterState ?? null,
        ip_address: input.ipAddress ?? null,
        user_agent: input.userAgent ?? null,
      });
      return;
    }

    const db = getDb();
    db.prepare(
      `INSERT INTO audit_logs (
        id, actor_user_id, action, entity_type, entity_id,
        before_state_json, after_state_json, ip_address, user_agent, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(
      newId(),
      input.actorUserId ?? null,
      input.action,
      input.entityType,
      input.entityId ?? null,
      input.beforeState !== undefined ? JSON.stringify(input.beforeState) : null,
      input.afterState !== undefined ? JSON.stringify(input.afterState) : null,
      input.ipAddress ?? null,
      input.userAgent ?? null,
      nowIso()
    );
  } catch (err) {
    console.error("[AuditLogError]", err);
  }
}

export interface NotificationInput {
  userId: string;
  category: string;
  title: string;
  message: string;
  linkUrl?: string | null;
  metadata?: Record<string, unknown>;
}

export async function createNotification(input: NotificationInput): Promise<string> {
  if (isSupabaseMode()) {
    const { data } = await getSupabaseAdmin()
      .from("notifications")
      .insert({
        user_id: input.userId,
        category: input.category,
        title: input.title,
        message: input.message,
        link_url: input.linkUrl ?? null,
        is_read: false,
        metadata: input.metadata ?? {},
      })
      .select("id")
      .single();
    return data?.id || "";
  }

  const db = getDb();
  const id = newId();
  db.prepare(
    `INSERT INTO notifications (
      id, user_id, category, title, message, link_url, is_read, metadata_json, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, 0, ?, ?)`
  ).run(
    id,
    input.userId,
    input.category,
    input.title,
    input.message,
    input.linkUrl ?? null,
    JSON.stringify(input.metadata ?? {}),
    nowIso()
  );
  return id;
}

export async function notifyAdmins(
  category: string,
  title: string,
  message: string,
  linkUrl = "/admin"
): Promise<void> {
  try {
    if (isSupabaseMode()) {
      const sb = getSupabaseAdmin();
      const { data: roleRows } = await sb
        .from("roles")
        .select("id")
        .in("slug", ["super_admin", "admin_staff"]);
      const roleIds = (roleRows || []).map((r) => r.id);
      if (roleIds.length === 0) return;

      const { data: links } = await sb
        .from("user_roles")
        .select("user_id")
        .in("role_id", roleIds);
      const uniqueIds = Array.from(new Set((links || []).map((l) => l.user_id)));
      for (const uid of uniqueIds) {
        await createNotification({ userId: uid, category, title, message, linkUrl });
      }
      return;
    }

    const db = getDb();
    const admins = db
      .prepare(
        `SELECT DISTINCT u.id FROM users u
         JOIN user_roles ur ON ur.user_id = u.id
         JOIN roles r ON r.id = ur.role_id
         WHERE r.slug IN ('super_admin', 'admin_staff')
           AND u.status = 'active'
           AND u.deleted_at IS NULL`
      )
      .all() as { id: string }[];

    for (const admin of admins) {
      await createNotification({
        userId: admin.id,
        category,
        title,
        message,
        linkUrl,
      });
    }
  } catch (err) {
    console.error("[NotifyAdminsError]", err);
  }
}
