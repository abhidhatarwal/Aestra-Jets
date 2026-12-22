import { getSupabaseAdmin, isSupabaseMode } from "@/lib/supabase/admin";
import { getDb } from "@/lib/db/sqlite";
import { safeJsonParse } from "@/lib/utils";
import {
  DEFAULT_HOMEPAGE_CONTENT,
  mergeHomepageContent,
  type HomepageContent,
} from "./homepage-schema";

export async function loadHomepageContent(includeDraft = false): Promise<HomepageContent> {
  try {
    if (isSupabaseMode()) {
      let query = getSupabaseAdmin()
        .from("website_content")
        .select("body_json, status")
        .eq("section_key", "homepage_full");
      if (!includeDraft) query = query.eq("status", "published");
      const { data } = await query.maybeSingle();
      if (data?.body_json) return mergeHomepageContent(data.body_json);
      return DEFAULT_HOMEPAGE_CONTENT;
    }

    const db = getDb();
    const row = includeDraft
      ? (db.prepare("SELECT body_json FROM website_content WHERE section_key = 'homepage_full' LIMIT 1").get() as { body_json: string } | undefined)
      : (db.prepare("SELECT body_json FROM website_content WHERE section_key = 'homepage_full' AND status = 'published' LIMIT 1").get() as { body_json: string } | undefined);

    if (row?.body_json) return mergeHomepageContent(safeJsonParse(row.body_json, {}));
    return DEFAULT_HOMEPAGE_CONTENT;
  } catch {
    return DEFAULT_HOMEPAGE_CONTENT;
  }
}
