"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import type { ContentTable, Geometry } from "@/types/content";
import type { StatusRow, TableRow } from "@/types/database.types";
import { deleteRecord, getLinks, getRecord, saveRecord, slugExists, syncLinks, type LinkRef } from "./api";
import { emptyRecord, slugify, titleField } from "./defaults";

export type SaveState = "idle" | "dirty" | "saving" | "saved" | "offline" | "error";

type LocalDraft<T> = { row: T; geometry: Geometry | null; links: LinkRef[]; savedAt: number };

const AUTOSAVE_DELAY = 3000;
const LOCAL_DELAY = 400;

/**
 * Editing state for one record, with the safety net described in the project
 * documentation:
 *  - every change is copied to this browser (localStorage) within a fraction of a second;
 *  - the record is saved to the database automatically a few seconds after typing stops;
 *  - if the connection drops, saving resumes when it comes back;
 *  - reopening a record with newer unsaved changes on this device offers to restore them.
 */
export function useRecordEditor<T extends ContentTable>(table: T, id: string | null) {
  type Row = TableRow[T];
  const [row, setRow] = useState<Row | null>(() => (id ? null : emptyRecord(table, crypto.randomUUID())));
  const [geometry, setGeometryState] = useState<Geometry | null>(null);
  const [links, setLinksState] = useState<LinkRef[]>([]);
  const [persisted, setPersisted] = useState(id !== null);
  const [loading, setLoading] = useState(id !== null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [saveState, setSaveState] = useState<SaveState>("idle");
  const [lastSaved, setLastSaved] = useState<Date | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [restore, setRestore] = useState<LocalDraft<Row> | null>(null);
  const [slugTouched, setSlugTouched] = useState(id !== null);

  const version = useRef(0);
  const savedVersion = useRef(0);
  const saving = useRef(false);
  const latest = useRef({ row, geometry, links });
  useLayoutEffect(() => {
    latest.current = { row, geometry, links };
  });

  const draftKey = `um:draft:${table}:${persisted && row ? row.id : "new"}`;

  /* ---------- Load ---------- */
  useEffect(() => {
    let cancelled = false;
    const readDraft = (key: string) => {
      try {
        const raw = localStorage.getItem(key);
        return raw ? (JSON.parse(raw) as LocalDraft<Row>) : null;
      } catch {
        return null;
      }
    };
    (async () => {
      if (!id) {
        const draft = readDraft(`um:draft:${table}:new`);
        if (draft) setRestore(draft);
        return;
      }
      try {
        const [record, recordLinks] = await Promise.all([getRecord(table, id), getLinks(table, id)]);
        if (cancelled) return;
        if (!record) {
          setLoadError("This record does not exist or you do not have access to it.");
          return;
        }
        const geo = (record as { geojson?: Geometry | null }).geojson ?? null;
        delete (record as { geojson?: unknown }).geojson;
        setRow(record as Row);
        setGeometryState(geo);
        setLinksState(recordLinks);
        const draft = readDraft(`um:draft:${table}:${id}`);
        if (draft && draft.savedAt > Date.parse(record.updated_at) + 1000 && JSON.stringify(draft.row) !== JSON.stringify(record)) setRestore(draft);
      } catch (e) {
        if (!cancelled) setLoadError((e as Error).message);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [table, id]);

  /* ---------- Editing ---------- */
  const markDirty = () => {
    version.current++;
    setSaveState("dirty");
  };

  const update = useCallback(
    (patch: Partial<Row>) => {
      setRow((r) => {
        if (!r) return r;
        const next = { ...r, ...patch } as Row;
        const tf = `${titleField[table]}_en` as keyof Row;
        if (!slugTouched && tf in patch) (next as { slug: string }).slug = slugify(String(patch[tf] ?? ""));
        return next;
      });
      markDirty();
    },
    [table, slugTouched],
  );

  const setGeometry = useCallback((g: Geometry | null) => {
    setGeometryState(g);
    markDirty();
  }, []);

  const setLinks = useCallback((l: LinkRef[]) => {
    setLinksState(l);
    markDirty();
  }, []);

  /* ---------- Local safety copy ---------- */
  useEffect(() => {
    if (!row || version.current === savedVersion.current) return;
    const t = window.setTimeout(() => {
      try {
        localStorage.setItem(draftKey, JSON.stringify({ row, geometry, links, savedAt: Date.now() } satisfies LocalDraft<Row>));
      } catch {
        /* storage full or blocked: the server autosave still runs */
      }
    }, LOCAL_DELAY);
    return () => window.clearTimeout(t);
  }, [row, geometry, links, draftKey]);

  /* ---------- Validation ---------- */
  const problems = (r: Row): string[] => {
    const rec = r as unknown as Record<string, string>;
    const tf = titleField[table];
    const out: string[] = [];
    if (!rec[`${tf}_en`]?.trim() && !rec[`${tf}_ar`]?.trim()) out.push(`Add a ${tf} in English or Arabic.`);
    if (table === "sites" && !rec.urban_makhzan_id?.trim()) out.push("Add the archive reference (e.g. NB-001).");
    return out;
  };

  /* ---------- Save ---------- */
  const save = useCallback(
    async (opts: { status?: StatusRow; explicit?: boolean } = {}) => {
      const current = latest.current.row;
      if (!current || saving.current) return false;
      const issues = problems(current);
      if (issues.length) {
        if (opts.explicit) {
          setError(issues.join(" "));
          setSaveState("error");
        }
        return false;
      }
      if (typeof navigator !== "undefined" && !navigator.onLine) {
        setSaveState("offline");
        return false;
      }

      saving.current = true;
      setSaveState("saving");
      setError(null);
      const v = version.current;
      try {
        const rec = { ...current } as Row & { slug: string; status: StatusRow; published_at?: string | null };
        if (!rec.slug) rec.slug = `${table.slice(0, -1)}-${rec.id.slice(0, 8)}`;
        rec.slug = slugify(rec.slug) || `${table.slice(0, -1)}-${rec.id.slice(0, 8)}`;
        if (await slugExists(table, rec.slug, rec.id)) throw new Error(`The address "${rec.slug}" is already used by another record. Change the slug.`);
        if (opts.status) rec.status = opts.status;
        if (rec.status === "published" && "published_at" in rec && !rec.published_at) rec.published_at = new Date().toISOString();

        const saved = await saveRecord(table, rec, table === "sites" ? latest.current.geometry : undefined);
        await syncLinks(table, saved.id, latest.current.links);

        // Merge server-managed fields only, so edits typed during the save are kept.
        setRow((r) =>
          r
            ? ({ ...r, slug: saved.slug, status: saved.status, updated_at: saved.updated_at, ...("published_at" in saved ? { published_at: (saved as { published_at: string | null }).published_at } : {}) } as Row)
            : r,
        );
        savedVersion.current = v;
        setLastSaved(new Date());
        if (!persisted) {
          setPersisted(true);
          localStorage.removeItem(`um:draft:${table}:new`);
          window.history.replaceState(null, "", `/admin/${table}/${saved.id}`);
        } else if (version.current === v) {
          localStorage.removeItem(draftKey);
        }
        setSaveState(version.current === v ? "saved" : "dirty");
        return true;
      } catch (e) {
        const message = (e as Error).message;
        const offline = /fetch|network/i.test(message);
        setSaveState(offline ? "offline" : "error");
        setError(offline ? "Connection lost. Your changes are kept on this device and will be saved when you are back online." : message);
        return false;
      } finally {
        saving.current = false;
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [table, persisted, draftKey],
  );

  /* ---------- Autosave ---------- */
  useEffect(() => {
    if (saveState !== "dirty") return;
    const t = window.setTimeout(() => void save(), AUTOSAVE_DELAY);
    return () => window.clearTimeout(t);
  }, [row, geometry, links, saveState, save]);

  useEffect(() => {
    const online = () => version.current !== savedVersion.current && void save();
    const beforeUnload = (e: BeforeUnloadEvent) => {
      if (version.current !== savedVersion.current) e.preventDefault();
    };
    window.addEventListener("online", online);
    window.addEventListener("beforeunload", beforeUnload);
    return () => {
      window.removeEventListener("online", online);
      window.removeEventListener("beforeunload", beforeUnload);
    };
  }, [save]);

  /* ---------- Restore / delete ---------- */
  const applyRestore = () => {
    if (!restore) return;
    setRow(restore.row);
    setGeometryState(restore.geometry);
    setLinksState(restore.links ?? []);
    setRestore(null);
    markDirty();
  };
  const discardRestore = () => {
    localStorage.removeItem(draftKey);
    setRestore(null);
  };

  const remove = async () => {
    if (!row) return;
    if (persisted) await deleteRecord(table, row.id);
    localStorage.removeItem(draftKey);
    version.current = savedVersion.current;
  };

  return {
    row,
    update,
    geometry,
    setGeometry,
    links,
    setLinks,
    save,
    saveState,
    lastSaved,
    error,
    restore,
    applyRestore,
    discardRestore,
    persisted,
    loading,
    loadError,
    remove,
    slugTouched,
    setSlugTouched,
  };
}

export type RecordEditor<T extends ContentTable> = ReturnType<typeof useRecordEditor<T>>;
