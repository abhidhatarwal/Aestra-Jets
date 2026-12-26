import { NextResponse } from "next/server";
import fs from "node:fs";
import path from "node:path";
import { requireAuth, hasPermission } from "@/lib/auth/session";
import { getDb } from "@/lib/db/sqlite";
import { getSupabaseAdmin, isSupabaseMode } from "@/lib/supabase/admin";
import { logAudit } from "@/lib/audit";
import { handleApiError } from "@/lib/api/errors";

const PRIVATE_BUCKET = "aestra-private-documents";

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireAuth();
    const { id } = await context.params;

    type DocRow = {
      id: string;
      uploaded_by: string;
      organisation_id: string | null;
      storage_path: string;
      file_name: string;
      mime_type: string;
    };
    let doc: DocRow | null = null;

    if (isSupabaseMode()) {
      const { data } = await getSupabaseAdmin()
        .from("professional_documents")
        .select("id, uploaded_by, organisation_id, storage_path, file_name, mime_type")
        .eq("id", id)
        .is("deleted_at", null)
        .maybeSingle();
      doc = (data as DocRow | null) ?? null;
    } else {
      const db = getDb();
      const row = db
        .prepare("SELECT id, uploaded_by, organisation_id, storage_path, file_name, mime_type FROM professional_documents WHERE id = ? AND deleted_at IS NULL LIMIT 1")
        .get(id) as unknown as DocRow | undefined;
      doc = row ?? null;
    }

    if (!doc) {
      return NextResponse.json({ error: "Document not found." }, { status: 404 });
    }

    const isOwner = doc.uploaded_by === user.id;
    const isSameOrg = Boolean(doc.organisation_id && doc.organisation_id === user.organisationId);
    const isReviewer = hasPermission(user, "verifications.review");

    if (!isOwner && !isSameOrg && !isReviewer) {
      return NextResponse.json(
        { error: "Access denied. You are not authorised to view this document." },
        { status: 403 }
      );
    }

    await logAudit({
      actorUserId: user.id,
      action: "document.accessed",
      entityType: "professional_document",
      entityId: doc.id,
    });

    if (isSupabaseMode()) {
      const { data, error } = await getSupabaseAdmin()
        .storage.from(PRIVATE_BUCKET)
        .createSignedUrl(doc.storage_path, 60);
      if (error || !data?.signedUrl) {
        return NextResponse.json({ error: "Unable to create signed URL for document." }, { status: 404 });
      }
      return NextResponse.redirect(data.signedUrl, 302);
    }

    const root = process.env.UPLOAD_DIR || "./data/uploads";
    const resolvedRoot = path.isAbsolute(root) ? root : path.join(process.cwd(), root);
    const absPath = path.resolve(resolvedRoot, doc.storage_path);
    if (!absPath.startsWith(resolvedRoot + path.sep)) {
      return NextResponse.json({ error: "Invalid storage path." }, { status: 400 });
    }
    if (!fs.existsSync(absPath)) {
      return NextResponse.json(
        { error: "Development seed metadata record. No binary file stored locally." },
        { status: 404 }
      );
    }

    const content = fs.readFileSync(absPath);
    const safeFileName = (doc.file_name || "document").replace(/[\r\n"\\]/g, "_");
    const isSafeInline =
      doc.mime_type === "application/pdf" ||
      doc.mime_type === "image/jpeg" ||
      doc.mime_type === "image/png" ||
      doc.mime_type === "image/webp";
    return new NextResponse(content, {
      status: 200,
      headers: {
        "Content-Type": isSafeInline ? doc.mime_type : "application/octet-stream",
        "Content-Disposition": `${isSafeInline ? "inline" : "attachment"}; filename="${safeFileName}"`,
        "X-Content-Type-Options": "nosniff",
        "Cache-Control": "private, no-store",
      },
    });
  } catch (err) {
    return handleApiError(err);
  }
}
