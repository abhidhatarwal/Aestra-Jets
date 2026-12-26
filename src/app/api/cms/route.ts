import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getDb, newId, nowIso } from "@/lib/db/sqlite";
import { getSupabaseAdmin, isSupabaseMode, formatSupabaseError } from "@/lib/supabase/admin";
import { requirePermission } from "@/lib/auth/session";
import { logAudit } from "@/lib/audit";
import { handleApiError } from "@/lib/api/errors";
import { safeJsonParse } from "@/lib/utils";
import { DEFAULT_CMS_SECTIONS, DEFAULT_FAQS } from "@/lib/cms/defaults";
import { invalidateHomepageCache } from "@/lib/cms/load-homepage";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const includeDrafts = searchParams.get("includeDrafts") === "true";

  // Draft CMS sections & unpublished FAQs are strictly CEO/COO only
  if (includeDrafts) {
    try {
      await requirePermission("cms.manage");
    } catch (err) {
      return handleApiError(err);
    }
  }

  if (isSupabaseMode()) {
    const sb = getSupabaseAdmin();
    let sq = sb.from("website_content").select("*").order("page_slug").order("section_key");
    if (!includeDrafts) sq = sq.eq("status", "published");
    const { data: sections, error: sErr } = await sq;

    let fq = sb.from("faqs").select("*").order("sort_order", { ascending: true });
    if (!includeDrafts) fq = fq.eq("is_published", true);
    const { data: faqs, error: fErr } = await fq;

    if (sErr || fErr) {
      return NextResponse.json({
        sections: DEFAULT_CMS_SECTIONS,
        faqs: DEFAULT_FAQS,
        schemaReady: false,
      });
    }

    return NextResponse.json(
      {
        sections: (sections || []).map((s) => ({
          id: s.id,
          sectionKey: s.section_key,
          pageSlug: s.page_slug,
          title: s.title,
          subtitle: s.subtitle,
          body: s.body_json || {},
          imageUrl: s.image_url,
          seoTitle: s.seo_title,
          seoDescription: s.seo_description,
          status: s.status,
          updatedAt: s.updated_at,
        })),
        faqs: faqs || [],
        schemaReady: true,
      },
      includeDrafts
        ? undefined
        : {
            headers: {
              "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300",
            },
          }
    );
  }

  const db = getDb();
  const sections = includeDrafts
    ? db.prepare("SELECT * FROM website_content ORDER BY page_slug, section_key").all()
    : db.prepare("SELECT * FROM website_content WHERE status = 'published' ORDER BY page_slug, section_key").all();
  const faqs = includeDrafts
    ? db.prepare("SELECT * FROM faqs ORDER BY sort_order ASC").all()
    : db.prepare("SELECT * FROM faqs WHERE is_published = 1 ORDER BY sort_order ASC").all();

  return NextResponse.json({
    sections: sections.map((s) => ({
      id: s.id,
      sectionKey: s.section_key,
      pageSlug: s.page_slug,
      title: s.title,
      subtitle: s.subtitle,
      body: safeJsonParse(s.body_json, {}),
      imageUrl: s.image_url,
      seoTitle: s.seo_title,
      seoDescription: s.seo_description,
      status: s.status,
      updatedAt: s.updated_at,
    })),
    faqs,
  });
}

export async function PATCH(req: Request) {
  try {
    const admin = await requirePermission("cms.manage");
    const body = await req.json();
    const ts = nowIso();

    if (isSupabaseMode()) {
      const sb = getSupabaseAdmin();
      if (body.kind === "faq") {
        if (body.id) {
          const { error } = await sb
            .from("faqs")
            .update({
              category: String(body.category || "general"),
              question: String(body.question),
              answer: String(body.answer),
              sort_order: Number(body.sortOrder ?? 0),
              is_published: Boolean(body.isPublished),
            })
            .eq("id", String(body.id));
          if (error) return NextResponse.json({ error: formatSupabaseError(error) }, { status: 500 });
        } else {
          const { error } = await sb.from("faqs").insert({
            category: String(body.category || "general"),
            question: String(body.question),
            answer: String(body.answer),
            sort_order: Number(body.sortOrder ?? 0),
            is_published: body.isPublished !== false,
          });
          if (error) return NextResponse.json({ error: formatSupabaseError(error) }, { status: 500 });
        }
        await logAudit({ actorUserId: admin.id, action: "cms.faq_updated", entityType: "faq", entityId: body.id ?? null });
        revalidatePath("/faq");
        return NextResponse.json({ ok: true });
      }

      const sectionKey = String(body.sectionKey || "").trim();
      if (!sectionKey) return NextResponse.json({ error: "sectionKey is required." }, { status: 400 });

      const { error } = await sb.from("website_content").upsert(
        {
          section_key: sectionKey,
          page_slug: body.pageSlug || "home",
          title: body.title ?? null,
          subtitle: body.subtitle ?? null,
          body_json: body.body ?? {},
          image_url: body.imageUrl ?? null,
          seo_title: body.seoTitle ?? null,
          seo_description: body.seoDescription ?? null,
          status: body.status === "draft" ? "draft" : "published",
          updated_by: admin.id,
          published_at: body.status === "draft" ? null : ts,
        },
        { onConflict: "section_key" }
      );
      if (error) return NextResponse.json({ error: formatSupabaseError(error) }, { status: 500 });
      invalidateHomepageCache();
      revalidatePath("/");
      revalidatePath("/about");
      revalidatePath("/services");
      revalidatePath("/operators");
      revalidatePath("/aircraft");
      revalidatePath("/how-it-works");
      revalidatePath("/careers");
      revalidatePath("/contact");
      revalidatePath("/faq");
      revalidatePath("/legal");
      revalidatePath("/legal/[slug]", "page");
      await logAudit({ actorUserId: admin.id, action: "cms.section_updated", entityType: "website_content", entityId: sectionKey });
      return NextResponse.json({ ok: true });
    }

    const db = getDb();
    if (body.kind === "faq") {
      if (body.id) {
        db.prepare("UPDATE faqs SET category = ?, question = ?, answer = ?, sort_order = ?, is_published = ?, updated_at = ? WHERE id = ?").run(
          String(body.category || "general"), String(body.question), String(body.answer), Number(body.sortOrder ?? 0), body.isPublished ? 1 : 0, ts, String(body.id)
        );
      } else {
        db.prepare("INSERT INTO faqs (id, category, question, answer, sort_order, is_published, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)").run(
          newId(), String(body.category || "general"), String(body.question), String(body.answer), Number(body.sortOrder ?? 0), body.isPublished !== false ? 1 : 0, ts, ts
        );
      }
      await logAudit({ actorUserId: admin.id, action: "cms.faq_updated", entityType: "faq", entityId: body.id ?? null });
      return NextResponse.json({ ok: true });
    }

    const sectionKey = String(body.sectionKey || "").trim();
    if (!sectionKey) return NextResponse.json({ error: "sectionKey is required." }, { status: 400 });
    const existing = db.prepare("SELECT id FROM website_content WHERE section_key = ? LIMIT 1").get(sectionKey);
    if (existing) {
      db.prepare("UPDATE website_content SET title=?, subtitle=?, body_json=?, image_url=?, seo_title=?, seo_description=?, status=?, updated_by=?, published_at=?, updated_at=? WHERE section_key=?").run(
        body.title ?? null, body.subtitle ?? null, JSON.stringify(body.body ?? {}), body.imageUrl ?? null, body.seoTitle ?? null, body.seoDescription ?? null, body.status === "draft" ? "draft" : "published", admin.id, body.status === "draft" ? null : ts, ts, sectionKey
      );
    } else {
      db.prepare("INSERT INTO website_content (id, section_key, page_slug, title, subtitle, body_json, image_url, seo_title, seo_description, status, updated_by, published_at, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)").run(
        newId(), sectionKey, body.pageSlug || "home", body.title ?? null, body.subtitle ?? null, JSON.stringify(body.body ?? {}), body.imageUrl ?? null, body.seoTitle ?? null, body.seoDescription ?? null, body.status === "draft" ? "draft" : "published", admin.id, body.status === "draft" ? null : ts, ts, ts
      );
    }
    await logAudit({ actorUserId: admin.id, action: "cms.section_updated", entityType: "website_content", entityId: sectionKey });
    return NextResponse.json({ ok: true });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function DELETE(req: Request) {
  try {
    const admin = await requirePermission("cms.manage");
    const { searchParams } = new URL(req.url);
    const kind = searchParams.get("kind");
    const id = searchParams.get("id");

    if (kind !== "faq" || !id) {
      return NextResponse.json({ error: "Valid FAQ id is required." }, { status: 400 });
    }

    if (isSupabaseMode()) {
      const { error } = await getSupabaseAdmin().from("faqs").delete().eq("id", id);
      if (error) return NextResponse.json({ error: formatSupabaseError(error) }, { status: 500 });
      revalidatePath("/faq");
      await logAudit({ actorUserId: admin.id, action: "cms.faq_deleted", entityType: "faq", entityId: id });
      return NextResponse.json({ ok: true });
    }

    getDb().prepare("DELETE FROM faqs WHERE id = ?").run(id);
    await logAudit({ actorUserId: admin.id, action: "cms.faq_deleted", entityType: "faq", entityId: id });
    return NextResponse.json({ ok: true });
  } catch (err) {
    return handleApiError(err);
  }
}
