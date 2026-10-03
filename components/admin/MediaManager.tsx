"use client";

import Image from "next/image";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import type { ContentTable } from "@/types/content";
import type { MediaRow } from "@/types/database.types";
import { deleteMedia, isNetworkError, listMedia, MAX_UPLOAD_BYTES, updateMedia, uploadMedia } from "@/lib/admin/api";
import { addPending, deletePending, listPending, type PendingFile } from "@/lib/admin/localStore";
import { useOnline } from "@/lib/admin/useRecordEditor";
import { cn } from "@/lib/utils";

type Props = {
  table: ContentTable;
  ownerId: string;
  coverId: string | null;
  onCoverChange: (id: string | null) => void;
  /** Called whenever the attached media changes (e.g. for the article body picker) */
  onChange?: (media: MediaRow[]) => void;
  allowDrawings?: boolean;
};

const VISUAL: MediaRow["file_type"][] = ["photo", "video", "drawing"];

/**
 * Photos and videos attached to a record — all optional. Each file is uploaded
 * once and shown on both the English and Arabic pages; only captions differ.
 * Files chosen while offline are kept on this computer and uploaded
 * automatically when the connection returns.
 */
export default function MediaManager({ table, ownerId, coverId, onCoverChange, onChange, allowDrawings }: Props) {
  const online = useOnline();
  const [items, setItems] = useState<MediaRow[]>([]);
  const [pending, setPending] = useState<(PendingFile & { preview: string })[]>([]);
  const [uploading, setUploading] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const input = useRef<HTMLInputElement>(null);
  const flushing = useRef(false);
  const notify = useRef(onChange);
  const cover = useRef({ coverId, onCoverChange });
  useLayoutEffect(() => {
    notify.current = onChange;
    cover.current = { coverId, onCoverChange };
  });

  const set = useCallback((next: MediaRow[] | ((prev: MediaRow[]) => MediaRow[])) => {
    setItems((prev) => {
      const value = typeof next === "function" ? next(prev) : next;
      queueMicrotask(() => notify.current?.(value));
      return value;
    });
  }, []);

  const loadPending = useCallback(async () => {
    const list = await listPending(table, ownerId).catch(() => []);
    setPending((old) => {
      old.forEach((p) => URL.revokeObjectURL(p.preview));
      return list.map((p) => ({ ...p, preview: URL.createObjectURL(p.blob) }));
    });
    return list;
  }, [table, ownerId]);

  /* Upload anything waiting on this computer */
  const flush = useCallback(async () => {
    if (flushing.current) return;
    if (!navigator.onLine) {
      await loadPending();
      return;
    }
    flushing.current = true;
    try {
      const list = await listPending(table, ownerId).catch(() => []);
      for (const p of list) {
        try {
          const m = await uploadMedia(new File([p.blob], p.name, { type: p.type }), { table, id: ownerId }, p.fileType === "photo" && p.type.startsWith("video/") ? "video" : p.fileType);
          await deletePending(p.key);
          set((prev) => [...prev, m]);
          if (!cover.current.coverId && m.file_type === "photo") cover.current.onCoverChange(m.id);
        } catch (e) {
          if (isNetworkError(e)) break;
          setError(`${p.name}: ${(e as Error).message}`);
        }
      }
    } finally {
      flushing.current = false;
      await loadPending();
    }
  }, [table, ownerId, set, loadPending]);

  useEffect(() => {
    let cancelled = false;
    listMedia(table, ownerId)
      .then((m) => !cancelled && set(m))
      .catch((e) => !cancelled && !isNetworkError(e) && setError((e as Error).message));
    return () => {
      cancelled = true;
    };
  }, [table, ownerId, set]);

  // Show files waiting on this computer, and upload them whenever the connection is back.
  useEffect(() => {
    const t = window.setTimeout(() => void flush(), 0);
    return () => window.clearTimeout(t);
  }, [online, flush]);

  async function choose(files: FileList | null) {
    if (!files?.length) return;
    setError(null);
    const list = [...files].filter((f) => f.type.startsWith("image/") || f.type.startsWith("video/"));
    const tooBig = list.filter((f) => f.type.startsWith("video/") && f.size > MAX_UPLOAD_BYTES);
    if (tooBig.length) setError(`${tooBig.map((f) => f.name).join(", ")}: videos must be under 50 MB. Compress them or use shorter clips.`);
    const ok = list.filter((f) => !tooBig.includes(f));

    for (const f of ok) {
      const fileType: MediaRow["file_type"] = f.type.startsWith("video/") ? "video" : "photo";
      if (!navigator.onLine) {
        await addPending({ table, ownerId, fileType, name: f.name, type: f.type, blob: f });
        continue;
      }
      setUploading((u) => [...u, f.name]);
      try {
        const m = await uploadMedia(f, { table, id: ownerId }, fileType);
        set((prev) => [...prev, m]);
        if (!cover.current.coverId && m.file_type === "photo") cover.current.onCoverChange(m.id);
      } catch (e) {
        if (isNetworkError(e)) await addPending({ table, ownerId, fileType, name: f.name, type: f.type, blob: f });
        else setError(`${f.name}: ${(e as Error).message}`);
      }
      setUploading((u) => u.filter((n) => n !== f.name));
    }
    await loadPending();
    if (input.current) input.current.value = "";
  }

  const patch = (id: string, p: Partial<MediaRow>) => set((prev) => prev.map((m) => (m.id === id ? { ...m, ...p } : m)));
  const persist = (id: string, p: Partial<MediaRow>) => updateMedia(id, p).catch((e) => setError((e as Error).message));

  async function move(index: number, delta: number) {
    const j = index + delta;
    if (j < 0 || j >= items.length) return;
    const next = [...items];
    [next[index], next[j]] = [next[j], next[index]];
    set(next.map((m, i) => ({ ...m, sort: i })));
    await Promise.all([persist(next[index].id, { sort: index }), persist(next[j].id, { sort: j })]);
  }

  async function remove(m: MediaRow) {
    await deleteMedia(m).catch((e) => setError((e as Error).message));
    set((prev) => prev.filter((x) => x.id !== m.id));
    if (coverId === m.id) onCoverChange(null);
  }

  const visual = items.filter((m) => VISUAL.includes(m.file_type));

  return (
    <div className="space-y-4">
      <div
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          void choose(e.dataTransfer.files);
        }}
        className="flex flex-col items-center gap-2 border border-dashed border-line-strong bg-paper-2/50 px-4 py-6 text-center text-sm"
      >
        <p className="text-muted">Drag photos or videos here, or</p>
        <button type="button" onClick={() => input.current?.click()} className="h-9 bg-ink px-4 text-paper">
          Choose files
        </button>
        <p className="text-xs text-faint">Optional. Photos: JPG, PNG, WebP (resized automatically). Videos: MP4, WebM or MOV, up to 50 MB.</p>
        <input ref={input} type="file" accept="image/*,video/mp4,video/webm,video/quicktime" multiple hidden onChange={(e) => void choose(e.target.files)} />
      </div>
      {uploading.length > 0 && <p className="text-sm text-muted">Uploading {uploading.join(", ")}…</p>}
      {error && <p className="text-sm text-rust">{error}</p>}

      {pending.length > 0 && (
        <div className="border border-[#c48a2c] bg-[#c48a2c]/10 p-3">
          <p className="text-sm font-medium text-[#8a5f17]">
            {pending.length} file{pending.length > 1 ? "s" : ""} saved on this computer, {online ? "uploading…" : "will upload when you are back online"}
          </p>
          <ul className="mt-2 flex flex-wrap gap-2">
            {pending.map((p) => (
              <li key={p.key} className="relative size-20 overflow-hidden bg-paper-3">
                {p.type.startsWith("video/") ? (
                  <video src={p.preview} muted className="size-full object-cover" />
                ) : (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={p.preview} alt={p.name} className="size-full object-cover" />
                )}
                <button
                  type="button"
                  onClick={async () => {
                    await deletePending(p.key);
                    await loadPending();
                  }}
                  className="absolute end-1 top-1 bg-paper/90 px-1 text-xs text-rust"
                  aria-label={`Remove ${p.name}`}
                >
                  ✕
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      {visual.length > 0 && (
        <ul className="space-y-3">
          {visual.map((m) => {
            const i = items.indexOf(m);
            const isCover = coverId === m.id;
            return (
              <li key={m.id} className={cn("grid gap-3 border bg-paper p-3 sm:grid-cols-[140px_1fr]", isCover ? "border-ink" : "border-line")}>
                <div className="relative aspect-[4/3] bg-paper-3">
                  {m.file_type === "video" ? (
                    <video src={m.file_url} controls preload="metadata" playsInline className="size-full bg-ink object-contain" />
                  ) : (
                    <Image src={m.file_url} alt="" fill sizes="140px" className={m.file_type === "drawing" ? "object-contain p-1" : "object-cover"} />
                  )}
                  {isCover && <span className="absolute start-1.5 top-1.5 bg-ink px-1.5 py-0.5 text-[0.625rem] font-semibold uppercase tracking-wider text-paper">Cover</span>}
                  {m.file_type === "video" && <span className="absolute end-1.5 top-1.5 bg-ink px-1.5 py-0.5 text-[0.625rem] font-semibold uppercase tracking-wider text-paper">Video</span>}
                </div>
                <div className="min-w-0 space-y-2">
                  <div className="grid gap-2 md:grid-cols-2">
                    <input
                      value={m.caption_en}
                      onChange={(e) => patch(m.id, { caption_en: e.target.value })}
                      onBlur={(e) => persist(m.id, { caption_en: e.target.value })}
                      placeholder="Caption in English (optional)"
                      className="h-9 w-full border border-line-strong px-2.5 text-sm outline-none focus:border-ink"
                    />
                    <input
                      value={m.caption_ar}
                      onChange={(e) => patch(m.id, { caption_ar: e.target.value })}
                      onBlur={(e) => persist(m.id, { caption_ar: e.target.value })}
                      placeholder="التعليق بالعربية (اختياري)"
                      dir="rtl"
                      lang="ar"
                      className="h-9 w-full border border-line-strong px-2.5 font-[family-name:var(--font-plex-ar)] text-sm outline-none focus:border-ink"
                    />
                  </div>
                  <input
                    value={m.credit}
                    onChange={(e) => patch(m.id, { credit: e.target.value })}
                    onBlur={(e) => persist(m.id, { credit: e.target.value })}
                    placeholder="Credit: photographer or source (optional)"
                    className="h-9 w-full border border-line-strong px-2.5 text-sm outline-none focus:border-ink"
                  />
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">
                    {!isCover && m.file_type === "photo" && (
                      <button type="button" onClick={() => onCoverChange(m.id)} className="underline">
                        Set as cover
                      </button>
                    )}
                    {isCover && (
                      <button type="button" onClick={() => onCoverChange(null)} className="underline">
                        Remove as cover
                      </button>
                    )}
                    {allowDrawings && m.file_type !== "video" && (
                      <label className="inline-flex items-center gap-1.5">
                        <input
                          type="checkbox"
                          checked={m.file_type === "drawing"}
                          onChange={(e) => {
                            const file_type = e.target.checked ? "drawing" : "photo";
                            patch(m.id, { file_type });
                            void persist(m.id, { file_type });
                          }}
                        />
                        Drawing
                      </label>
                    )}
                    <button type="button" onClick={() => move(i, -1)} disabled={i === 0} className="disabled:opacity-30" aria-label="Move up">
                      ↑
                    </button>
                    <button type="button" onClick={() => move(i, 1)} disabled={i === items.length - 1} className="disabled:opacity-30" aria-label="Move down">
                      ↓
                    </button>
                    <span className="flex-1" />
                    <button type="button" onClick={() => remove(m)} className="text-rust underline">
                      Delete
                    </button>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
