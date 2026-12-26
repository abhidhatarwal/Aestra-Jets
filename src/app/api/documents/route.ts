import { NextResponse } from "next/server";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { requireAuth } from "@/lib/auth/session";
import { getDb, newId, nowIso } from "@/lib/db/sqlite";
import { getSupabaseAdmin, isSupabaseMode, formatSupabaseError } from "@/lib/supabase/admin";
import { calculateProfessionalCompletion } from "@/lib/db/helpers";
import { logAudit, notifyAdmins } from "@/lib/audit";
import { handleApiError } from "@/lib/api/errors";

const ALLOWED_MIME_TYPES = new Set([
  "application/pdf",
  "image/jpeg",
  "image/png",
  "image/webp",
]);
const MAX_FILE_BYTES = 25 * 1024 * 1024;
const PRIVATE_BUCKET = "aestra-private-documents";

function matchesMagicBytes(buf: Buffer, mime: string): boolean {
  if (buf.length < 12) return false;
  if (mime === "application/pdf") {
    return buf[0] === 0x25 && buf[1] === 0x50 && buf[2] === 0x44 && buf[3] === 0x46; // %PDF
  }
  if (mime === "image/jpeg") {
    return buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
  }
  if (mime === "image/png") {
    return (
      buf[0] === 0x89 &&
      buf[1] === 0x50 &&
      buf[2] === 0x4e &&
      buf[3] === 0x47
    );
  }
  if (mime === "image/webp") {
    return (
      buf.subarray(0, 4).toString("ascii") === "RIFF" &&
      buf.subarray(8, 12).toString("ascii") === "WEBP"
    );
  }
  return false;
}

function getUploadRoot(): string {
  const dir = process.env.UPLOAD_DIR || "./data/uploads";
  return path.isAbsolute(dir) ? dir : path.join(process.cwd(), dir);
}

export async function GET() {
  try {
    const user = await requireAuth();

    if (isSupabaseMode()) {
      const sb = getSupabaseAdmin();
      let query = sb
        .from("professional_documents")
        .select("*, users!uploaded_by(full_name)")
        .is("deleted_at", null)
        .order("created_at", { ascending: false });

      if (user.roles.includes("super_admin") || user.roles.includes("admin_staff")) {
        query = query.limit(200);
      } else if (user.primaryRole === "professional" && user.professionalProfileId) {
        query = query.eq("professional_id", user.professionalProfileId);
      } else if (user.primaryRole === "operator" && user.organisationId) {
        query = query.eq("organisation_id", user.organisationId);
      } else {
        return NextResponse.json({ documents: [] });
      }

      const { data, error } = await query;
      if (error) return NextResponse.json({ error: formatSupabaseError(error) }, { status: 500 });
      const documents = (data || []).map((d: Record<string, unknown>) => ({
        ...d,
        uploader_name: (d.users as { full_name?: string } | null)?.full_name || "User",
      }));
      return NextResponse.json({ documents });
    }

    const db = getDb();
    if (user.roles.includes("super_admin") || user.roles.includes("admin_staff")) {
      const docs = db
        .prepare(
          `SELECT d.*, u.full_name as uploader_name
           FROM professional_documents d JOIN users u ON u.id = d.uploaded_by
           WHERE d.deleted_at IS NULL ORDER BY d.created_at DESC LIMIT 200`
        )
        .all();
      return NextResponse.json({ documents: docs });
    }
    if (user.primaryRole === "professional" && user.professionalProfileId) {
      const docs = db
        .prepare("SELECT * FROM professional_documents WHERE professional_id = ? AND deleted_at IS NULL ORDER BY created_at DESC")
        .all(user.professionalProfileId);
      return NextResponse.json({ documents: docs });
    }
    if (user.primaryRole === "operator" && user.organisationId) {
      const docs = db
        .prepare("SELECT * FROM professional_documents WHERE organisation_id = ? AND deleted_at IS NULL ORDER BY created_at DESC")
        .all(user.organisationId);
      return NextResponse.json({ documents: docs });
    }
    return NextResponse.json({ documents: [] });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(req: Request) {
  try {
    const user = await requireAuth();
    const formData = await req.formData();
    const file = formData.get("file");
    const category = String(formData.get("category") || "other");
    const title = String(formData.get("title") || "Uploaded Document").trim();
    const issueDate = formData.get("issueDate") ? String(formData.get("issueDate")) : null;
    const expiryDate = formData.get("expiryDate") ? String(formData.get("expiryDate")) : null;

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "Please attach a valid file." }, { status: 400 });
    }
    if (!ALLOWED_MIME_TYPES.has(file.type)) {
      return NextResponse.json(
        { error: "Unsupported file format. Upload PDF, JPEG, PNG, or WebP files only." },
        { status: 400 }
      );
    }
    if (file.size <= 0 || file.size > MAX_FILE_BYTES) {
      return NextResponse.json({ error: "File size must be between 1 byte and 25 MB." }, { status: 400 });
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    if (!matchesMagicBytes(buffer, file.type)) {
      return NextResponse.json(
        { error: "File content does not match the declared file format." },
        { status: 400 }
      );
    }
    const checksum = crypto.createHash("sha256").update(buffer).digest("hex");
    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_").slice(0, 120);
    const docId = newId();
    const storagePath = `${user.id}/${docId}_${safeName}`;

    if (isSupabaseMode()) {
      const sb = getSupabaseAdmin();
      const { error: uploadErr } = await sb.storage
        .from(PRIVATE_BUCKET)
        .upload(storagePath, buffer, {
          contentType: file.type,
          upsert: false,
        });
      if (uploadErr) {
        return NextResponse.json({ error: uploadErr.message }, { status: 500 });
      }

      const { error: insErr } = await sb.from("professional_documents").insert({
        id: docId,
        professional_id: user.professionalProfileId ?? null,
        organisation_id: user.organisationId ?? null,
        uploaded_by: user.id,
        category,
        title,
        file_name: safeName,
        storage_path: storagePath,
        mime_type: file.type,
        file_size_bytes: file.size,
        checksum_sha256: checksum,
        status: "submitted", // Never auto-verified
        issue_date: issueDate || null,
        expiry_date: expiryDate || null,
        is_sensitive: true,
      });

      if (insErr) {
        await sb.storage.from(PRIVATE_BUCKET).remove([storagePath]);
        return NextResponse.json({ error: formatSupabaseError(insErr) }, { status: 500 });
      }

      await notifyAdmins(
        "verification",
        "New Document Uploaded for Review",
        `${user.fullName} uploaded "${title}" (${category}).`,
        "/admin/verifications"
      );
      await logAudit({
        actorUserId: user.id,
        action: "document.uploaded",
        entityType: "professional_document",
        entityId: docId,
        afterState: { category, title, fileSize: file.size, storage: "supabase" },
      });

      return NextResponse.json(
        { ok: true, id: docId, status: "submitted", fileName: safeName },
        { status: 201 }
      );
    }

    // Local filesystem storage fallback
    const absPath = path.join(getUploadRoot(), storagePath);
    fs.mkdirSync(path.dirname(absPath), { recursive: true });
    fs.writeFileSync(absPath, buffer);

    const db = getDb();
    const ts = nowIso();
    db.prepare(
      `INSERT INTO professional_documents (
        id, professional_id, organisation_id, uploaded_by, category, title,
        file_name, storage_path, mime_type, file_size_bytes, checksum_sha256,
        status, issue_date, expiry_date, is_sensitive, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'submitted', ?, ?, 1, ?, ?)`
    ).run(
      docId,
      user.professionalProfileId ?? null,
      user.organisationId ?? null,
      user.id,
      category,
      title,
      safeName,
      storagePath,
      file.type,
      file.size,
      checksum,
      issueDate || null,
      expiryDate || null,
      ts,
      ts
    );

    if (user.professionalProfileId) {
      calculateProfessionalCompletion(user.professionalProfileId);
    }

    await notifyAdmins(
      "verification",
      "New Document Uploaded for Review",
      `${user.fullName} uploaded "${title}" (${category}).`,
      "/admin/verifications"
    );
    await logAudit({
      actorUserId: user.id,
      action: "document.uploaded",
      entityType: "professional_document",
      entityId: docId,
      afterState: { category, title, fileSize: file.size, checksum },
    });

    return NextResponse.json(
      { ok: true, id: docId, status: "submitted", fileName: safeName },
      { status: 201 }
    );
  } catch (err) {
    return handleApiError(err);
  }
}
