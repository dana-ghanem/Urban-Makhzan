import "server-only";
import { connection } from "next/server";
import { cache } from "react";
import type { Article, ContentTable, Media, Project, Publication, Site } from "@/types/content";
import type { ArticleRow, MediaRow, ProjectRow, PublicationRow, RelatedLinkRow, SiteViewRow } from "@/types/database.types";
import { getPublicClient } from "@/lib/supabase/server";
import { toArticle, toMedia, toProject, toPublication, toSite } from "./mappers";

/**
 * Content repository for the public site.
 *
 * Every public page reads through these functions. They query Supabase with
 * the anon key, so row-level security returns published records only. While
 * Supabase is not configured they return empty results and the pages show
 * their empty states.
 */

async function db() {
  // Content changes whenever an admin publishes, so always render on request.
  await connection();
  return getPublicClient();
}

async function mediaIndex(ids: (string | null | undefined)[]): Promise<Map<string, Media>> {
  const unique = [...new Set(ids.filter((x): x is string => Boolean(x)))];
  const client = await db();
  if (!client || unique.length === 0) return new Map();
  const { data } = await client.from("media").select("*").in("id", unique);
  return new Map(((data ?? []) as MediaRow[]).map((r) => [r.id, toMedia(r)]));
}

/** Media attached to a record (gallery, drawings, documents), in display order. */
export async function getAttachedMedia(table: ContentTable, id: string): Promise<Media[]> {
  const client = await db();
  if (!client) return [];
  const { data } = await client.from("media").select("*").eq("owner_table", table).eq("owner_id", id).order("sort").order("created_at");
  return ((data ?? []) as MediaRow[]).map(toMedia);
}

export async function getMediaByIds(ids: string[]) {
  return mediaIndex(ids);
}

/* ---------- Sites ---------- */

/** One query per request, shared by the layout (search) and the page. */
export const getSites = cache(async (): Promise<Site[]> => {
  const client = await db();
  if (!client) return [];
  const { data } = await client.from("sites_view").select("*").eq("status", "published").order("updated_at", { ascending: false });
  const rows = (data ?? []) as SiteViewRow[];
  const idx = await mediaIndex(rows.map((r) => r.cover_media_id));
  return rows.map((r) => toSite(r, idx));
});

export async function getSite(slug: string): Promise<Site | undefined> {
  const client = await db();
  if (!client) return undefined;
  const { data } = await client.from("sites_view").select("*").eq("status", "published").eq("slug", slug).maybeSingle();
  if (!data) return undefined;
  const row = data as SiteViewRow;
  return toSite(row, await mediaIndex([row.cover_media_id]));
}

/* ---------- Articles ---------- */

/** One query per request, shared by the layout (search) and the page. */
export const getArticles = cache(async (): Promise<Article[]> => {
  const client = await db();
  if (!client) return [];
  const { data } = await client.from("articles").select("*").eq("status", "published").order("published_at", { ascending: false, nullsFirst: false });
  const rows = (data ?? []) as ArticleRow[];
  const idx = await mediaIndex(rows.map((r) => r.cover_media_id));
  return rows.map((r) => toArticle(r, idx));
});

export async function getArticle(slug: string): Promise<Article | undefined> {
  const client = await db();
  if (!client) return undefined;
  const { data } = await client.from("articles").select("*").eq("status", "published").eq("slug", slug).maybeSingle();
  if (!data) return undefined;
  const row = data as ArticleRow;
  const bodyMedia = row.body.flatMap((b) => (b.type === "image" ? [b.media_id] : []));
  return toArticle(row, await mediaIndex([row.cover_media_id, ...bodyMedia]));
}

/* ---------- Publications ---------- */

/** One query per request, shared by the layout (search) and the page. */
export const getPublications = cache(async (): Promise<Publication[]> => {
  const client = await db();
  if (!client) return [];
  const { data } = await client.from("publications").select("*").eq("status", "published").order("published_at", { ascending: false, nullsFirst: false });
  const rows = (data ?? []) as PublicationRow[];
  const idx = await mediaIndex(rows.flatMap((r) => [r.cover_media_id, r.pdf_file_id]));
  return rows.map((r) => toPublication(r, idx));
});

export async function getPublication(slug: string): Promise<Publication | undefined> {
  const client = await db();
  if (!client) return undefined;
  const { data } = await client.from("publications").select("*").eq("status", "published").eq("slug", slug).maybeSingle();
  if (!data) return undefined;
  const row = data as PublicationRow;
  return toPublication(row, await mediaIndex([row.cover_media_id, row.pdf_file_id]));
}

/* ---------- Projects ---------- */

/** One query per request, shared by the layout (search) and the page. */
export const getProjects = cache(async (): Promise<Project[]> => {
  const client = await db();
  if (!client) return [];
  const { data } = await client.from("projects").select("*").eq("status", "published").order("updated_at", { ascending: false });
  const rows = (data ?? []) as ProjectRow[];
  const idx = await mediaIndex(rows.map((r) => r.cover_media_id));
  return rows.map((r) => toProject(r, idx));
});

export async function getProject(slug: string): Promise<Project | undefined> {
  const client = await db();
  if (!client) return undefined;
  const { data } = await client.from("projects").select("*").eq("status", "published").eq("slug", slug).maybeSingle();
  if (!data) return undefined;
  const row = data as ProjectRow;
  return toProject(row, await mediaIndex([row.cover_media_id]));
}

/* ---------- Related links (read in both directions) ---------- */

export type Related = { sites: Site[]; articles: Article[]; publications: Publication[]; projects: Project[] };

export async function getRelated(table: ContentTable, id: string): Promise<Related> {
  const empty: Related = { sites: [], articles: [], publications: [], projects: [] };
  const client = await db();
  if (!client) return empty;
  const { data } = await client
    .from("related_links")
    .select("*")
    .or(`and(source_table.eq.${table},source_id.eq.${id}),and(target_table.eq.${table},target_id.eq.${id})`);
  const ids: Record<ContentTable, string[]> = { sites: [], articles: [], publications: [], projects: [] };
  for (const l of (data ?? []) as RelatedLinkRow[]) {
    if (l.source_table === table && l.source_id === id) ids[l.target_table].push(l.target_id);
    else ids[l.source_table].push(l.source_id);
  }
  const fetchRows = async <T,>(t: ContentTable | "sites_view", list: string[]) => {
    if (!list.length) return [] as T[];
    const { data: rows } = await client.from(t).select("*").eq("status", "published").in("id", list);
    return (rows ?? []) as T[];
  };
  const [s, a, p, j] = await Promise.all([
    fetchRows<SiteViewRow>("sites_view", ids.sites),
    fetchRows<ArticleRow>("articles", ids.articles),
    fetchRows<PublicationRow>("publications", ids.publications),
    fetchRows<ProjectRow>("projects", ids.projects),
  ]);
  const idx = await mediaIndex([...s, ...a, ...p, ...j].map((r) => r.cover_media_id));
  return {
    sites: s.map((r) => toSite(r, idx)),
    articles: a.map((r) => toArticle(r, idx)),
    publications: p.map((r) => toPublication(r, idx)),
    projects: j.map((r) => toProject(r, idx)),
  };
}

/** Number of published articles / publications / projects linked to each site. */
export async function getSiteRelationCounts(): Promise<Record<string, { articles: number; publications: number; projects: number }>> {
  const client = await db();
  if (!client) return {};
  const [{ data: links }, ...published] = await Promise.all([
    client.from("related_links").select("*").or("source_table.eq.sites,target_table.eq.sites"),
    client.from("articles").select("id").eq("status", "published"),
    client.from("publications").select("id").eq("status", "published"),
    client.from("projects").select("id").eq("status", "published"),
  ]);
  const live = {
    articles: new Set((published[0].data ?? []).map((r) => r.id as string)),
    publications: new Set((published[1].data ?? []).map((r) => r.id as string)),
    projects: new Set((published[2].data ?? []).map((r) => r.id as string)),
  };
  const out: Record<string, { articles: number; publications: number; projects: number }> = {};
  for (const l of (links ?? []) as RelatedLinkRow[]) {
    const [siteId, otherTable, otherId] = l.source_table === "sites" ? [l.source_id, l.target_table, l.target_id] : [l.target_id, l.source_table, l.source_id];
    if (otherTable === "sites" || !live[otherTable].has(otherId)) continue;
    out[siteId] ??= { articles: 0, publications: 0, projects: 0 };
    out[siteId][otherTable]++;
  }
  return out;
}

/* ---------- Related by shared keywords ---------- */

/**
 * Published articles, publications and projects sharing keywords with an
 * item, most shared keywords first. Returns nothing until keywords exist.
 */
export async function getKeywordMatches(table: ContentTable, id: string, keywords: string[], perKind = 4): Promise<Related> {
  const empty: Related = { sites: [], articles: [], publications: [], projects: [] };
  const client = await db();
  const wanted = [...new Set(keywords.map((k) => k.trim().toLowerCase()).filter(Boolean))];
  if (!client || !wanted.length) return empty;

  // Text columns searched for the keywords, besides the keyword lists themselves.
  const textColumns = { articles: ["title_en", "title_ar", "excerpt_en", "excerpt_ar"], publications: ["title_en", "title_ar", "subtitle_en", "subtitle_ar"], projects: ["title_en", "title_ar", "summary_en", "summary_ar"] } as const;
  // Only plain words go into the text search (commas or brackets would break the filter).
  const words = wanted.filter((k) => /^[\p{L}\p{N} '-]{2,}$/u.test(k)).slice(0, 8);

  const fetchKind = async <T extends { id: string; keywords?: string[] | null; cover_media_id: string | null }>(t: "articles" | "publications" | "projects") => {
    const conditions = [`keywords.ov.{${wanted.map((k) => `"${k.replace(/"/g, "")}"`).join(",")}}`, ...words.flatMap((w) => textColumns[t].map((c) => `${c}.ilike.*${w}*`))];
    const { data, error } = await client.from(t).select("*").eq("status", "published").or(conditions.join(",")).neq("id", table === t ? id : "00000000-0000-0000-0000-000000000000").limit(24);
    if (error || !data) return [] as T[];
    // Shared keywords count most; a keyword in the title or summary counts too.
    const score = (r: T) => {
      const rec = r as unknown as Record<string, string>;
      const text = textColumns[t].map((c) => (rec[c] ?? "").toLowerCase()).join(" ");
      return (r.keywords ?? []).filter((k) => wanted.includes(k)).length * 2 + words.filter((w) => text.includes(w)).length;
    };
    return (data as T[]).sort((a, b) => score(b) - score(a)).slice(0, perKind);
  };
  const [a, p, j] = await Promise.all([fetchKind<ArticleRow>("articles"), fetchKind<PublicationRow>("publications"), fetchKind<ProjectRow>("projects")]);
  const idx = await mediaIndex([...a, ...p, ...j].map((r) => r.cover_media_id));
  return { sites: [], articles: a.map((r) => toArticle(r, idx)), publications: p.map((r) => toPublication(r, idx)), projects: j.map((r) => toProject(r, idx)) };
}

/** The latest published articles, for "More articles" when an article has nothing related yet. */
export async function getLatestArticles(exceptId: string, limit = 3): Promise<Article[]> {
  return (await getArticles()).filter((a) => a.id !== exceptId).slice(0, limit);
}

/** Hand-made links first, then items sharing keywords, without duplicates. */
export async function getRelatedWithKeywords(table: ContentTable, id: string, keywords: string[]): Promise<Related> {
  const [manual, byKeyword] = await Promise.all([getRelated(table, id), getKeywordMatches(table, id, keywords)]);
  const merge = <T extends { id: string }>(x: T[], y: T[], max = 6) => [...x, ...y.filter((b) => !x.some((a) => a.id === b.id))].slice(0, max);
  return {
    sites: manual.sites,
    articles: merge(manual.articles, byKeyword.articles),
    publications: merge(manual.publications, byKeyword.publications),
    projects: merge(manual.projects, byKeyword.projects),
  };
}
