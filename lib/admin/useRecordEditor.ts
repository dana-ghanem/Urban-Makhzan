"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import type { ContentTable, Geometry } from "@/types/content";
import type { StatusRow, TableRow } from "@/types/database.types";
import { check, db, deleteRecord, getLinks, getRecord, saveRecord, slugExists, syncLinks, type LinkRef } from "./api";
import { emptyRecord, slugify, titleField } from "./defaults";
import { deleteDraft, deletePending, getDraft, listPending, putDraft, requestPersistentStorage } from "./localStore";

/**
 * "local"   changes are saved on this device only (offline, or a published record with unpublished edits)
 * "syncing" uploading to the database
 * "synced"  this version is in the database
 * "error"   the database refused the save (see `error`)
 */
export type SyncState = "local" | "syncing" | "synced" | "error";

const LOCAL_DELAY = 300;
const CLOUD_DELAY = 3000;

/** Tells an open preview window that this record changed. */
function notifyPreview(id: string) {
  try {
    const c = new BroadcastChannel("um-preview");
    c.postMessage({ id });
    c.close();
  } catch {
    /* BroadcastChannel unavailable: the preview refreshes when reopened */
  }
}

const isNetworkError = (m: string) => /fetch|network|load failed|timeout|offline/i.test(m);

export function useOnline() {
  const [online, setOnline] = useState(true);
  useEffect(() => {
    const update = () => setOnline(navigator.onLine);
    update();
    window.addEventListener("online", update);
    window.addEventListener("offline", update);
    return () => {
      window.removeEventListener("online", update);
      window.removeEventListener("offline", update);
    };
  }, []);
  return online;
}

/**
 * Editing state for one record, built to never lose work:
 *  - every change is written to this device's disk (IndexedDB) within a fraction of a second;
 *  - drafts are also uploaded to the database a few seconds after typing stops, whenever online;
 *  - edits to a published record stay as an unpublished draft until "Publish" is confirmed;
 *  - opening a record shows the newest version, whether it is on this device or online.
 */
export function useRecordEditor<T extends ContentTable>(table: T, id: string) {
  type Row = TableRow[T];
  const online = useOnline();
  const [row, setRow] = useState<Row | null>(null);
  const [geometry, setGeometryState] = useState<Geometry | null>(null);
  const [links, setLinksState] = useState<LinkRef[]>([]);
  const [inDatabase, setInDatabase] = useState(false);
  /** Status of the version stored in the database */
  const [publishedStatus, setPublishedStatus] = useState<StatusRow | null>(null);
  const publishedRef = useRef<StatusRow | null>(null);
  useLayoutEffect(() => {
    publishedRef.current = publishedStatus;
  }, [publishedStatus]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [sync, setSync] = useState<SyncState>("synced");
  const [lastSynced, setLastSynced] = useState<Date | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [localNotice, setLocalNotice] = useState<number | null>(null);
  const [slugTouched, setSlugTouched] = useState(false);

  const version = useRef(0);
  const syncedVersion = useRef(0);
  const busy = useRef(false);
  const serverCopy = useRef<{ row: Row; geometry: Geometry | null; links: LinkRef[] } | null>(null);
  const latest = useRef({ row, geometry, links });
  useLayoutEffect(() => {
    latest.current = { row, geometry, links };
  });

  /* ---------- Load: newest of device copy and database copy ---------- */
  useEffect(() => {
    let cancelled = false;
    requestPersistentStorage();
    (async () => {
      const local = await getDraft(table, id).catch(() => undefined);
      let server: Row | null = null;
      let serverGeo: Geometry | null = null;
      let serverLinks: LinkRef[] = [];
      let reachable = true;
      try {
        const rec = await getRecord(table, id);
        if (rec) {
          serverGeo = (rec as { geojson?: Geometry | null }).geojson ?? null;
          delete (rec as { geojson?: unknown }).geojson;
          server = rec as Row;
          serverLinks = await getLinks(table, id);
        }
      } catch (e) {
        reachable = false;
        if (!isNetworkError((e as Error).message) && !local) setLoadError((e as Error).message);
      }
      if (cancelled) return;

      if (server) {
        serverCopy.current = { row: server, geometry: serverGeo, links: serverLinks };
        setInDatabase(true);
        setPublishedStatus(server.status);
        setSlugTouched(true);
      }
      const localIsNewer = local && !local.synced && (!server || local.savedAt > Date.parse(server.updated_at));
      if (localIsNewer) {
        setRow(local.row as Row);
        setGeometryState(local.geometry);
        setLinksState(local.links ?? []);
        if (server) setLocalNotice(local.savedAt);
        if (local.row.slug) setSlugTouched(true);
        version.current = 1; // unsynced
        setSync("local");
      } else if (server) {
        setRow(server);
        setGeometryState(serverGeo);
        setLinksState(serverLinks);
      } else if (local) {
        // A synced device copy while offline
        setRow(local.row as Row);
        setGeometryState(local.geometry);
        setLinksState(local.links ?? []);
        setInDatabase(local.synced);
        setPublishedStatus(local.synced ? local.row.status : null);
        setSlugTouched(true);
      } else {
        setRow(emptyRecord(table, id));
        if (!reachable) setSync("local");
      }
      setLoading(false);
    })();
    return () => {
      cancelled = true;
    };
  }, [table, id]);

  /* ---------- Editing ---------- */
  const markDirty = () => {
    version.current++;
    setSync("local");
  };

  /**
   * Keywords only link records together (for "Related" on the website), so on a
   * published record they are saved straight away instead of waiting for
   * "Publish changes". Returns true when they were written to the database.
   */
  const saveKeywordsNow = useCallback(
    async (keywords: string[]) => {
      const current = latest.current.row;
      if (!current || publishedRef.current !== "published" || !navigator.onLine) return false;
      try {
        check(await db().from(table).update({ keywords }).eq("id", current.id));
        if (serverCopy.current) serverCopy.current = { ...serverCopy.current, row: { ...serverCopy.current.row, keywords } as Row };
        setLastSynced(new Date());
        return true;
      } catch (e) {
        setError(`Keywords could not be saved (${(e as Error).message}). They are kept on this computer; press “Publish changes” to try again.`);
        return false;
      }
    },
    [table],
  );

  const update = useCallback(
    (patch: Partial<Row>) => {
      setRow((r) => {
        if (!r) return r;
        const next = { ...r, ...patch } as Row;
        const tf = `${titleField[table]}_en` as keyof Row;
        if (!slugTouched && tf in patch) (next as { slug: string }).slug = slugify(String(patch[tf] ?? ""));
        return next;
      });
      const keys = Object.keys(patch);
      if (keys.length === 1 && keys[0] === "keywords" && publishedRef.current === "published" && navigator.onLine) {
        // Saved live right away; if that fails it falls back to the normal "Publish changes" flow.
        void saveKeywordsNow((patch as unknown as { keywords: string[] }).keywords).then((ok) => {
          if (!ok) markDirty();
        });
        return;
      }
      markDirty();
    },
    [table, slugTouched, saveKeywordsNow],
  );

  const setGeometry = useCallback((g: Geometry | null) => {
    setGeometryState(g);
    markDirty();
  }, []);

  const setLinks = useCallback((l: LinkRef[]) => {
    setLinksState(l);
    markDirty();
  }, []);

  /* ---------- Device copy (always) ---------- */
  useEffect(() => {
    if (!row || version.current === syncedVersion.current) return;
    const t = window.setTimeout(() => {
      putDraft({ key: `${table}:${row.id}`, table, id: row.id, row, geometry, links, savedAt: Date.now(), synced: false })
        .then(() => notifyPreview(row.id))
        .catch(() =>
        setError("This browser refused to store a copy on the device (private window or full disk?). Stay online until it is saved."),
      );
    }, LOCAL_DELAY);
    return () => window.clearTimeout(t);
  }, [row, geometry, links, table]);

  /* ---------- Validation ---------- */
  const problems = (r: Row): string[] => {
    const rec = r as unknown as Record<string, string>;
    const tf = titleField[table];
    const out: string[] = [];
    if (!rec[`${tf}_en`]?.trim() && !rec[`${tf}_ar`]?.trim()) out.push(`Add a ${tf} in English or Arabic.`);
    if (table === "sites" && !rec.urban_makhzan_id?.trim()) out.push("Add the archive reference (e.g. NB-001).");
    return out;
  };

  /* ---------- Upload to the database ---------- */
  const push = useCallback(
    async (status: StatusRow, opts: { explicit?: boolean } = {}) => {
      const current = latest.current.row;
      if (!current || busy.current) return false;
      const issues = problems(current);
      if (issues.length) {
        if (opts.explicit) {
          setError(issues.join(" "));
          setSync("error");
        }
        return false;
      }
      if (!navigator.onLine) {
        if (opts.explicit) setError(status === "published" ? "You are offline. Publishing needs a connection — your work is saved on this device." : null);
        setSync("local");
        return false;
      }

      busy.current = true;
      setSync("syncing");
      setError(null);
      const v = version.current;
      try {
        const rec = { ...current } as Row & { slug: string; status: StatusRow; published_at?: string | null };
        rec.slug = slugify(rec.slug) || `${table.slice(0, -1)}-${rec.id.slice(0, 8)}`;
        if (await slugExists(table, rec.slug, rec.id)) throw new Error(`The web address "${rec.slug}" is already used by another record. Change the slug.`);
        rec.status = status;
        if (status === "published" && "published_at" in rec && !rec.published_at) rec.published_at = new Date().toISOString();

        const saved = await saveRecord(table, rec, table === "sites" ? latest.current.geometry : undefined);
        await syncLinks(table, saved.id, latest.current.links);

        const merged = {
          ...latest.current.row!,
          slug: saved.slug,
          status: saved.status,
          updated_at: saved.updated_at,
          ...("published_at" in saved ? { published_at: (saved as { published_at: string | null }).published_at } : {}),
        } as Row;
        setRow((r) => (r ? ({ ...r, slug: merged.slug, status: merged.status, updated_at: merged.updated_at, ...("published_at" in merged ? { published_at: (merged as { published_at: string | null }).published_at } : {}) } as Row) : r));
        serverCopy.current = { row: merged, geometry: latest.current.geometry, links: latest.current.links };
        setInDatabase(true);
        setPublishedStatus(saved.status);
        setLocalNotice(null);
        setLastSynced(new Date());
        if (version.current === v) {
          syncedVersion.current = v;
          setSync("synced");
          await putDraft({ key: `${table}:${merged.id}`, table, id: merged.id, row: merged, geometry: latest.current.geometry, links: latest.current.links, savedAt: Date.now(), synced: true });
        } else {
          setSync("local");
        }
        return true;
      } catch (e) {
        const message = (e as Error).message;
        if (isNetworkError(message)) {
          setSync("local");
          setError(opts.explicit ? "Connection lost. Your work is saved on this device and will upload when you are back online." : null);
        } else {
          setSync("error");
          setError(message);
        }
        return false;
      } finally {
        busy.current = false;
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [table],
  );

  const isPublishedOnline = publishedStatus === "published";

  /* Drafts upload automatically; published records only change on "Publish". */
  useEffect(() => {
    if (sync !== "local" || !online || isPublishedOnline || !row) return;
    const t = window.setTimeout(() => void push("draft"), CLOUD_DELAY);
    return () => window.clearTimeout(t);
  }, [row, geometry, links, sync, online, isPublishedOnline, push]);

  useEffect(() => {
    const beforeUnload = (e: BeforeUnloadEvent) => {
      if (busy.current) e.preventDefault();
    };
    window.addEventListener("beforeunload", beforeUnload);
    return () => window.removeEventListener("beforeunload", beforeUnload);
  }, []);

  /* ---------- Actions ---------- */
  const saveDraft = () => push("draft", { explicit: true });
  const publish = () => push("published", { explicit: true });
  const unpublish = () => push("draft", { explicit: true });

  /** Throw away the device changes and go back to the version in the database. */
  const discardLocal = async () => {
    const s = serverCopy.current;
    if (!s) return;
    setRow(s.row);
    setGeometryState(s.geometry);
    setLinksState(s.links);
    syncedVersion.current = ++version.current;
    setSync("synced");
    setLocalNotice(null);
    await putDraft({ key: `${table}:${id}`, table, id, row: s.row, geometry: s.geometry, links: s.links, savedAt: Date.now(), synced: true });
  };

  const remove = async () => {
    if (inDatabase) await deleteRecord(table, id);
    await deleteDraft(table, id).catch(() => {});
    for (const p of await listPending(table, id).catch(() => [])) await deletePending(p.key);
  };

  return {
    row,
    update,
    geometry,
    setGeometry,
    links,
    setLinks,
    saveDraft,
    publish,
    unpublish,
    sync,
    online,
    lastSynced,
    error,
    inDatabase,
    publishedStatus,
    hasUnpublishedChanges: isPublishedOnline && sync === "local",
    localNotice,
    discardLocal,
    loading,
    loadError,
    remove,
    slugTouched,
    setSlugTouched,
  };
}

export type RecordEditor<T extends ContentTable> = ReturnType<typeof useRecordEditor<T>>;
