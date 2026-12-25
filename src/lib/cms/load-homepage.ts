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

function stripEmDashes<T>(val: T): T {
  if (typeof val === "string") {
    return val.replace(/\s+—\s+/g, ", ").replace(/—/g, "-") as T;
  }
  if (Array.isArray(val)) {
    return val.map((item) => stripEmDashes(item)) as T;
  }
  if (val && typeof val === "object") {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(val as Record<string, unknown>)) {
      out[k] = stripEmDashes(v);
    }
    return out as T;
  }
  return val;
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
      const raw = data?.body_json
        ? mergeHomepageContent(data.body_json)
        : DEFAULT_HOMEPAGE_CONTENT;
      const content = includeDraft ? raw : stripEmDashes(raw);
      if (!includeDraft) {
        publishedCache = { content, expiresAt: Date.now() + HOMEPAGE_CACHE_TTL_MS };
      }
      return content;
    }

    const db = getDb();
    const row = includeDraft
      ? (db.prepare("SELECT body_json FROM website_content WHERE section_key = 'homepage_full' LIMIT 1").get() as { body_json: string } | undefined)
      : (db.prepare("SELECT body_json FROM website_content WHERE section_key = 'homepage_full' AND status = 'published' LIMIT 1").get() as { body_json: string } | undefined);

    const raw = row?.body_json
      ? mergeHomepageContent(safeJsonParse(row.body_json, {}))
      : DEFAULT_HOMEPAGE_CONTENT;
    const content = includeDraft ? raw : stripEmDashes(raw);
    if (!includeDraft) {
      publishedCache = { content, expiresAt: Date.now() + HOMEPAGE_CACHE_TTL_MS };
    }
    return content;
  } catch {
    return DEFAULT_HOMEPAGE_CONTENT;
  }
}
