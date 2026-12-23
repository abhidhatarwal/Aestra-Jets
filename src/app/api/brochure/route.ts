import { NextResponse } from "next/server";
import { requireRoles } from "@/lib/auth/session";
import { getSupabaseAdmin, formatSupabaseError } from "@/lib/supabase/admin";
import { nowIso } from "@/lib/db/sqlite";
import { logAudit } from "@/lib/audit";
import { handleApiError, clientIp } from "@/lib/api/errors";

const SETTING_KEY = "company_brochure";
const BUCKET = "aestra-private-documents";
const MAX_SIZE_BYTES = 25 * 1024 * 1024; // 25 MB

export interface BrochureMeta {
  bucket: string;
  storagePath: string;
  fileName: string;
  sizeBytes: number;
  uploadedAt: string;
  uploadedById: string;
  uploadedByName: string;
  uploadedByTitle: string;
}

function canManageBrochure(user: {
  roles: string[];
  hierarchyLevel?: number;
  isAdvisor?: boolean;
}) {
  if (user.isAdvisor) return false;
  return (
    user.roles.includes("super_admin") ||
    user.hierarchyLevel === 1 ||
    user.hierarchyLevel === 2 ||
    user.hierarchyLevel === 3
  );
}

async function getBrochureMeta(sb: ReturnType<typeof getSupabaseAdmin>): Promise<BrochureMeta | null> {
  const { data } = await sb
    .from("system_settings")
    .select("value_json")
    .eq("key", SETTING_KEY)
    .maybeSingle();
  const val = data?.value_json as BrochureMeta | null | undefined;
  return val && val.storagePath ? val : null;
}

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const wantsMeta = searchParams.get("meta") === "1";
    const sb = getSupabaseAdmin();
    const meta = await getBrochureMeta(sb);

    if (wantsMeta) {
      return NextResponse.json({ brochure: meta });
    }

    if (!meta) {
      // Friendly fallback if brochure hasn't been uploaded yet
      return NextResponse.redirect(new URL("/contact?brochure=pending", req.url));
    }

    const { data: signed, error } = await sb.storage
      .from(meta.bucket || BUCKET)
      .createSignedUrl(meta.storagePath, 600);

    if (error || !signed?.signedUrl) {
      return NextResponse.redirect(new URL("/contact?brochure=pending", req.url));
    }

    return NextResponse.redirect(signed.signedUrl, { status: 307 });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(req: Request) {
  try {
    const user = await requireRoles(["super_admin", "admin_staff"]);
    if (!canManageBrochure(user)) {
      return NextResponse.json(
        { error: "Brochure uploads are restricted to CEO, COO, VP Ops, and VP Compliance." },
        { status: 403 }
      );
    }

    const formData = await req.formData();
    const file = formData.get("file");

    if (!file || !(file instanceof File)) {
      return NextResponse.json({ error: "Please select a PDF file to upload." }, { status: 400 });
    }

    const lowerName = file.name.toLowerCase();
    const isPdf = file.type === "application/pdf" || lowerName.endsWith(".pdf");
    if (!isPdf) {
      return NextResponse.json({ error: "Only PDF brochure files (.pdf) are allowed." }, { status: 400 });
    }

    if (file.size <= 0) {
      return NextResponse.json({ error: "The selected file is empty." }, { status: 400 });
    }
    if (file.size > MAX_SIZE_BYTES) {
      return NextResponse.json({ error: "Brochure PDF must be 25 MB or smaller." }, { status: 400 });
    }

    const sb = getSupabaseAdmin();
    const previous = await getBrochureMeta(sb);

    const safeFileName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_").slice(0, 100);
    const storagePath = `company-brochure/${Date.now()}-${safeFileName}`;
    const bytes = new Uint8Array(await file.arrayBuffer());

    const { error: uploadErr } = await sb.storage.from(BUCKET).upload(storagePath, bytes, {
      contentType: "application/pdf",
      upsert: false,
    });

    if (uploadErr) {
      return NextResponse.json(
        { error: uploadErr.message || "Failed to upload brochure PDF." },
        { status: 500 }
      );
    }

    const ts = nowIso();
    const meta: BrochureMeta = {
      bucket: BUCKET,
      storagePath,
      fileName: file.name,
      sizeBytes: file.size,
      uploadedAt: ts,
      uploadedById: user.id,
      uploadedByName: user.fullName,
      uploadedByTitle: user.executiveTitle || (user.roles.includes("super_admin") ? "CEO" : "Executive"),
    };

    const { data: existingRow } = await sb
      .from("system_settings")
      .select("id")
      .eq("key", SETTING_KEY)
      .maybeSingle();

    if (existingRow) {
      const { error: dbErr } = await sb
        .from("system_settings")
        .update({ value_json: meta, updated_by: user.id, updated_at: ts })
        .eq("key", SETTING_KEY);
      if (dbErr) {
        return NextResponse.json({ error: formatSupabaseError(dbErr) }, { status: 500 });
      }
    } else {
      const { error: dbErr } = await sb.from("system_settings").insert({
        key: SETTING_KEY,
        category: "brand",
        value_json: meta,
        description: "Official downloadable company brochure PDF.",
        updated_by: user.id,
        updated_at: ts,
      });
      if (dbErr) {
        return NextResponse.json({ error: formatSupabaseError(dbErr) }, { status: 500 });
      }
    }

    // Remove previous brochure file cleanly after saving new pointer
    if (previous?.storagePath && previous.storagePath !== storagePath) {
      await sb.storage.from(previous.bucket || BUCKET).remove([previous.storagePath]).catch(() => {});
    }

    await logAudit({
      actorUserId: user.id,
      action: "brochure.updated",
      entityType: "settings",
      entityId: SETTING_KEY,
      afterState: { fileName: meta.fileName, sizeBytes: meta.sizeBytes },
      ipAddress: clientIp(req),
      userAgent: req.headers.get("user-agent"),
    });

    return NextResponse.json({ ok: true, brochure: meta });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function DELETE(req: Request) {
  try {
    const user = await requireRoles(["super_admin", "admin_staff"]);
    if (!canManageBrochure(user)) {
      return NextResponse.json(
        { error: "Brochure removal is restricted to CEO, COO, VP Ops, and VP Compliance." },
        { status: 403 }
      );
    }

    const sb = getSupabaseAdmin();
    const previous = await getBrochureMeta(sb);
    if (!previous) {
      return NextResponse.json({ ok: true });
    }

    await sb.storage.from(previous.bucket || BUCKET).remove([previous.storagePath]).catch(() => {});
    await sb.from("system_settings").delete().eq("key", SETTING_KEY);

    await logAudit({
      actorUserId: user.id,
      action: "brochure.removed",
      entityType: "settings",
      entityId: SETTING_KEY,
      beforeState: { fileName: previous.fileName },
      ipAddress: clientIp(req),
      userAgent: req.headers.get("user-agent"),
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    return handleApiError(err);
  }
}
