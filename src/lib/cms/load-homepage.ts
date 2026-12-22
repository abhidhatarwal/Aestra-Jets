import { getSupabaseAdmin, isSupabaseMode } from "@/lib/supabase/admin";
import { getDb } from "@/lib/db/sqlite";
import { safeJsonParse } from "@/lib/utils";
import {
  DEFAULT_HOMEPAGE_CONTENT,
  mergeHomepageContent,
  type HomepageContent,
} from "./homepage-schema";

const HOMEPAGE_CACHE_TTL_MS = 60_000;
let publishedCache: { content: HomepageContent; expiresAt: number } | null = null;

export function invalidateHomepageCache(): void {
  publishedCache = null;
}

export async function loadHomepageContent(includeDraft = false): Promise<HomepageContent> {
  if (!includeDraft && publishedCache && Date.now() < publishedCache.expiresAt) {
    return publishedCache.content;
  }

  try {
    if (isSupabaseMode()) {
      let query = getSupabaseAdmin()
        .from("website_content")
        .select("body_json, status")
        .eq("section_key", "homepage_full");
      if (!includeDraft) query = query.eq("status", "published");
      const { data } = await query.maybeSingle();
      const content = data?.body_json
        ? mergeHomepageContent(data.body_json)
        : DEFAULT_HOMEPAGE_CONTENT;
      if (!includeDraft) {
        publishedCache = { content, expiresAt: Date.now() + HOMEPAGE_CACHE_TTL_MS };
      }
      return content;
    }

    const db = getDb();
    const row = includeDraft
      ? (db.prepare("SELECT body_json FROM website_content WHERE section_key = 'homepage_full' LIMIT 1").get() as { body_json: string } | undefined)
      : (db.prepare("SELECT body_json FROM website_content WHERE section_key = 'homepage_full' AND status = 'published' LIMIT 1").get() as { body_json: string } | undefined);

    const content = row?.body_json
      ? mergeHomepageContent(safeJsonParse(row.body_json, {}))
      : DEFAULT_HOMEPAGE_CONTENT;
    if (!includeDraft) {
      publishedCache = { content, expiresAt: Date.now() + HOMEPAGE_CACHE_TTL_MS };
    }
    return content;
  } catch {
    return DEFAULT_HOMEPAGE_CONTENT;
  }
}
