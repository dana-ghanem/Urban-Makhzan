"use client";

import type { ContentTable, Geometry } from "@/types/content";
import type { MediaRow, TableRow } from "@/types/database.types";
import type { LinkRef } from "./api";

/**
 * On-device storage for the admin, in IndexedDB (written to disk, so it
 * survives a lost connection, a closed tab, a browser crash or a restart).
 *
 *  - drafts:  the latest version of every record being edited on this device
 *  - pending: photos and PDFs chosen while offline, uploaded when back online
 */

const DB_NAME = "urban-makhzan-admin";
const VERSION = 1;

export type LocalDraft = {
  key: string; // `${table}:${id}`
  table: ContentTable;
  id: string;
  row: TableRow[ContentTable];
  geometry: Geometry | null;
  links: LinkRef[];
  savedAt: number;
  /** True when this version has been stored in the database too */
  synced: boolean;
};

export type PendingFile = {
  key: string; // random id
  table: ContentTable;
  ownerId: string;
  fileType: MediaRow["file_type"];
  name: string;
  type: string;
  blob: Blob;
  addedAt: number;
};

let dbPromise: Promise<IDBDatabase> | null = null;

function open(): Promise<IDBDatabase> {
  dbPromise ??= new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains("drafts")) db.createObjectStore("drafts", { keyPath: "key" });
      if (!db.objectStoreNames.contains("pending")) db.createObjectStore("pending", { keyPath: "key" }).createIndex("owner", ["table", "ownerId"]);
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
  return dbPromise;
}

function run<T>(store: "drafts" | "pending", mode: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest): Promise<T> {
  return open().then(
    (db) =>
      new Promise<T>((resolve, reject) => {
        const tx = db.transaction(store, mode);
        const req = fn(tx.objectStore(store));
        tx.oncomplete = () => resolve(req.result as T);
        tx.onerror = () => reject(tx.error);
        tx.onabort = () => reject(tx.error);
      }),
  );
}

export const draftKey = (table: ContentTable, id: string) => `${table}:${id}`;

export const getDraft = (table: ContentTable, id: string) => run<LocalDraft | undefined>("drafts", "readonly", (s) => s.get(draftKey(table, id)));
export const putDraft = (d: LocalDraft) => run<IDBValidKey>("drafts", "readwrite", (s) => s.put(d));
export const deleteDraft = (table: ContentTable, id: string) => run<undefined>("drafts", "readwrite", (s) => s.delete(draftKey(table, id)));
export const allDrafts = () => run<LocalDraft[]>("drafts", "readonly", (s) => s.getAll());

/** Keep a file on this computer until it can be uploaded. Returns its key. */
export async function addPending(p: Omit<PendingFile, "key" | "addedAt"> & { key?: string }) {
  const key = p.key ?? crypto.randomUUID();
  await run<IDBValidKey>("pending", "readwrite", (s) => s.put({ ...p, key, addedAt: Date.now() }));
  return key;
}
export const listPending = (table: ContentTable, ownerId: string) => run<PendingFile[]>("pending", "readonly", (s) => s.index("owner").getAll([table, ownerId]));
export const allPending = () => run<PendingFile[]>("pending", "readonly", (s) => s.getAll());
export const deletePending = (key: string) => run<undefined>("pending", "readwrite", (s) => s.delete(key));

/** Ask the browser not to clear this site's storage under disk pressure. */
export function requestPersistentStorage() {
  navigator.storage?.persist?.().catch(() => {});
}
