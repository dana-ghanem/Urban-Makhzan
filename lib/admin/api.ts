"use client";

import type { ContentTable, Geometry } from "@/types/content";
import type { AdminRow, MediaRow, RelatedLinkRow, StatusRow, TableRow } from "@/types/database.types";
import { getBrowserClient } from "@/lib/supabase/client";
import { MEDIA_BUCKET } from "@/lib/supabase/config";

/**
 * Admin data access (browser). Every call runs as the signed-in admin;
 * row-level security in supabase/schema.sql decides what is allowed.
 */

export const TABLES: ContentTable[] = ["sites", "articles", "publications", "projects"];

export function db() {
  const client = getBrowserClient();
  if (!client) throw new Error("Supabase is not configured. Add the project URL and anon key to .env.local.");
  return client;
}

export function check<T>(res: { data: T; error: { message: string } | null }): T {
  if (res.error) throw new Error(res.error.message);
  return res.data;
}

/* ---------- Auth ---------- */

const ADMIN_CACHE = "um:admin";

/**
 * The signed-in admin. The session is stored in the browser; the admin row is
 * cached too, so the admin keeps working when the computer is offline.
 */
export async function currentAdmin(): Promise<AdminRow | null> {
  const client = db();
  const { data } = await client.auth.getSession();
  const user = data.session?.user;
  if (!user) return null;
  const cached = (() => {
    try {
      const a = JSON.parse(localStorage.getItem(ADMIN_CACHE) ?? "null") as AdminRow | null;
      return a?.id === user.id ? a : null;
    } catch {
      return null;
    }
  })();
  if (!navigator.onLine && cached) return cached;
  const { data: admin, error } = await client.from("admins").select("*").eq("id", user.id).maybeSingle();
  if (error && cached && /fetch|network|load failed|timeout/i.test(error.message)) return cached;
  if (admin) localStorage.setItem(ADMIN_CACHE, JSON.stringify(admin));
  else localStorage.removeItem(ADMIN_CACHE);
  return (admin as AdminRow | null) ?? null;
}

/* ---------- Records ---------- */

export type ListItem = { id: string; table: ContentTable; title_en: string; title_ar: string; status: StatusRow; updated_at: string; slug: string; ref?: string };

const titleColumn: Record<ContentTable, string> = { sites: "name", articles: "title", publications: "title", projects: "title" };

export async function listRecords(table: ContentTable): Promise<ListItem[]> {
  const t = titleColumn[table];
  const cols = `id, slug, status, updated_at, ${t}_en, ${t}_ar${table === "sites" ? ", urban_makhzan_id" : ""}`;
  const rows = check(await db().from(table).select(cols).order("updated_at", { ascending: false })) as unknown as Record<string, string>[];
  return rows.map((r) => ({
    id: r.id,
    table,
    slug: r.slug,
    status: r.status as StatusRow,
    updated_at: r.updated_at,
    title_en: r[`${t}_en`] ?? "",
    title_ar: r[`${t}_ar`] ?? "",
    ref: r.urban_makhzan_id,
  }));
}

export async function listAll(): Promise<ListItem[]> {
  const lists = await Promise.all(TABLES.map(listRecords));
  return lists.flat().sort((a, b) => b.updated_at.localeCompare(a.updated_at));
}

export async function getRecord<T extends ContentTable>(table: T, id: string): Promise<(TableRow[T] & { geojson?: Geometry | null }) | null> {
  const source = table === "sites" ? "sites_view" : table;
  const row = check(await db().from(source).select("*").eq("id", id).maybeSingle()) as (TableRow[T] & { geojson?: Geometry | null; anchor?: unknown }) | null;
  if (row && "anchor" in row) delete row.anchor;
  return row;
}

/** Insert or update a record. View-only columns are stripped before writing. */
export async function saveRecord<T extends ContentTable>(table: T, row: TableRow[T], geometry?: Geometry | null): Promise<TableRow[T]> {
  const clean = { ...(row as unknown as Record<string, unknown>) };
  delete clean.geojson;
  delete clean.anchor;
  delete clean.created_at;
  delete clean.updated_at;
  const saved = check(await db().from(table).upsert(clean).select().single()) as TableRow[T];
  if (table === "sites" && geometry !== undefined) {
    check(await db().rpc("set_site_geometry", { site_id: saved.id, geojson: geometry }));
  }
  return saved;
}

export async function deleteRecord(table: ContentTable, id: string) {
  const media = check(await db().from("media").select("*").eq("owner_table", table).eq("owner_id", id)) as MediaRow[];
  for (const m of media) await deleteMedia(m);
  check(await db().from("related_links").delete().or(`and(source_table.eq.${table},source_id.eq.${id}),and(target_table.eq.${table},target_id.eq.${id})`));
  check(await db().from(table).delete().eq("id", id));
}

export async function slugExists(table: ContentTable, slug: string, exceptId: string) {
  const rows = check(await db().from(table).select("id").eq("slug", slug).neq("id", exceptId)) as { id: string }[];
  return rows.length > 0;
}

/* ---------- Related links ---------- */

export type LinkRef = { table: ContentTable; id: string };

export async function getLinks(table: ContentTable, id: string): Promise<LinkRef[]> {
  const rows = check(
    await db().from("related_links").select("*").or(`and(source_table.eq.${table},source_id.eq.${id}),and(target_table.eq.${table},target_id.eq.${id})`),
  ) as RelatedLinkRow[];
  return rows.map((l) => (l.source_table === table && l.source_id === id ? { table: l.target_table, id: l.target_id } : { table: l.source_table, id: l.source_id }));
}

/** Make the stored links for a record match `wanted` (in either direction). */
export async function syncLinks(table: ContentTable, id: string, wanted: LinkRef[]) {
  const rows = check(
    await db().from("related_links").select("*").or(`and(source_table.eq.${table},source_id.eq.${id}),and(target_table.eq.${table},target_id.eq.${id})`),
  ) as RelatedLinkRow[];
  const key = (r: LinkRef) => `${r.table}:${r.id}`;
  const wantedKeys = new Set(wanted.map(key));
  const existing = new Map(rows.map((l) => [key(l.source_table === table && l.source_id === id ? { table: l.target_table, id: l.target_id } : { table: l.source_table, id: l.source_id }), l]));
  const remove = [...existing].filter(([k]) => !wantedKeys.has(k)).map(([, l]) => l.id);
  const add = wanted.filter((w) => !existing.has(key(w)));
  if (remove.length) check(await db().from("related_links").delete().in("id", remove));
  if (add.length) check(await db().from("related_links").insert(add.map((w) => ({ source_table: table, source_id: id, target_table: w.table, target_id: w.id }))));
}

/* ---------- Media ---------- */

export async function listMedia(table: ContentTable, ownerId: string): Promise<MediaRow[]> {
  return check(await db().from("media").select("*").eq("owner_table", table).eq("owner_id", ownerId).order("sort").order("created_at")) as MediaRow[];
}

export async function getMediaRows(ids: string[]): Promise<MediaRow[]> {
  if (!ids.length) return [];
  return check(await db().from("media").select("*").in("id", ids)) as MediaRow[];
}

export async function updateMedia(id: string, patch: Partial<MediaRow>) {
  check(await db().from("media").update(patch).eq("id", id));
}

export async function deleteMedia(m: MediaRow) {
  if (m.storage_path) await db().storage.from(MEDIA_BUCKET).remove([m.storage_path]);
  check(await db().from("media").delete().eq("id", m.id));
}

/** Photos are resized in the browser (max 2400px) before upload to keep storage small. */
async function prepareImage(file: File): Promise<{ blob: Blob; width: number | null; height: number | null; ext: string }> {
  const isRaster = /^image\/(jpeg|png|webp)$/.test(file.type);
  const ext = (file.name.split(".").pop() || "bin").toLowerCase();
  if (!file.type.startsWith("image/")) return { blob: file, width: null, height: null, ext };
  const bitmap = await createImageBitmap(file).catch(() => null);
  if (!bitmap) return { blob: file, width: null, height: null, ext };
  const max = 2400;
  const scale = Math.min(1, max / Math.max(bitmap.width, bitmap.height));
  if (!isRaster || (scale === 1 && file.size < 1.5e6)) return { blob: file, width: bitmap.width, height: bitmap.height, ext };
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  const blob = await new Promise<Blob>((res, rej) => canvas.toBlob((b) => (b ? res(b) : rej(new Error("Image conversion failed"))), "image/jpeg", 0.86));
  return { blob, width: canvas.width, height: canvas.height, ext: "jpg" };
}

/** Supabase's free plan accepts files up to 50 MB. */
export const MAX_UPLOAD_BYTES = 50 * 1024 * 1024;

export const isNetworkError = (e: unknown) => /fetch|network|load failed|timeout|offline/i.test(String((e as Error)?.message ?? e));

async function prepareVideo(file: File): Promise<{ blob: Blob; width: number | null; height: number | null; ext: string }> {
  const ext = (file.name.split(".").pop() || "mp4").toLowerCase();
  const size = await new Promise<{ w: number | null; h: number | null }>((resolve) => {
    const v = document.createElement("video");
    const url = URL.createObjectURL(file);
    v.preload = "metadata";
    v.onloadedmetadata = () => {
      resolve({ w: v.videoWidth || null, h: v.videoHeight || null });
      URL.revokeObjectURL(url);
    };
    v.onerror = () => resolve({ w: null, h: null });
    v.src = url;
  });
  return { blob: file, width: size.w, height: size.h, ext };
}

export async function uploadMedia(file: File, owner: { table: ContentTable; id: string }, fileType?: MediaRow["file_type"]): Promise<MediaRow> {
  const client = db();
  const isVideo = file.type.startsWith("video/");
  const { blob, width, height, ext } = isVideo ? await prepareVideo(file) : await prepareImage(file);
  if (blob.size > MAX_UPLOAD_BYTES) throw new Error(`${file.name} is ${Math.round(blob.size / 1048576)} MB — the limit is 50 MB. Compress the video or use a shorter clip.`);
  const path = `${owner.table}/${owner.id}/${crypto.randomUUID()}.${ext}`;
  const contentType = ext === "jpg" ? "image/jpeg" : file.type || undefined;
  check(await client.storage.from(MEDIA_BUCKET).upload(path, blob, { contentType, upsert: false }));
  const url = client.storage.from(MEDIA_BUCKET).getPublicUrl(path).data.publicUrl;
  const type: MediaRow["file_type"] = fileType ?? (isVideo ? "video" : file.type === "application/pdf" ? "pdf" : "photo");
  const existing = await listMedia(owner.table, owner.id);
  return check(
    await client
      .from("media")
      .insert({ file_url: url, storage_path: path, file_type: type, width, height, owner_table: owner.table, owner_id: owner.id, sort: existing.length, caption_en: "", caption_ar: "", credit: "" })
      .select()
      .single(),
  ) as MediaRow;
}
