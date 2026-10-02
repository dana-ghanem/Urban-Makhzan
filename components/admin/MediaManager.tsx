"use client";

import Image from "next/image";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { ContentTable } from "@/types/content";
import type { MediaRow } from "@/types/database.types";
import { deleteMedia, listMedia, updateMedia, uploadMedia } from "@/lib/admin/api";
import { cn } from "@/lib/utils";

type Props = {
  table: ContentTable;
  ownerId: string;
  coverId: string | null;
  onCoverChange: (id: string | null) => void;
  /** Called whenever the attached media changes (e.g. for the article image picker) */
  onChange?: (media: MediaRow[]) => void;
  allowDrawings?: boolean;
};

/**
 * Photos and drawings attached to a record. Each file is uploaded once and
 * used by both language versions; only captions are per language.
 */
export default function MediaManager({ table, ownerId, coverId, onCoverChange, onChange, allowDrawings }: Props) {
  const [items, setItems] = useState<MediaRow[]>([]);
  const [uploading, setUploading] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const input = useRef<HTMLInputElement>(null);
  const notify = useRef(onChange);
  useLayoutEffect(() => {
    notify.current = onChange;
  });

  const set = (next: MediaRow[]) => {
    setItems(next);
    notify.current?.(next);
  };

  useEffect(() => {
    let cancelled = false;
    listMedia(table, ownerId)
      .then((m) => {
        if (cancelled) return;
        setItems(m);
        notify.current?.(m);
      })
      .catch((e) => !cancelled && setError((e as Error).message));
    return () => {
      cancelled = true;
    };
  }, [table, ownerId]);

  async function upload(files: FileList | null) {
    if (!files?.length) return;
    setError(null);
    const list = [...files].filter((f) => f.type.startsWith("image/"));
    setUploading(list.map((f) => f.name));
    const added: MediaRow[] = [];
    for (const f of list) {
      try {
        added.push(await uploadMedia(f, { table, id: ownerId }, "photo"));
      } catch (e) {
        setError(`${f.name}: ${(e as Error).message}`);
      }
      setUploading((u) => u.filter((n) => n !== f.name));
    }
    const next = [...items, ...added];
    set(next);
    if (!coverId && added[0]) onCoverChange(added[0].id);
    if (input.current) input.current.value = "";
  }

  const patch = (id: string, p: Partial<MediaRow>) => set(items.map((m) => (m.id === id ? { ...m, ...p } : m)));

  const persist = (id: string, p: Partial<MediaRow>) => updateMedia(id, p).catch((e) => setError((e as Error).message));

  async function move(index: number, delta: number) {
    const j = index + delta;
    if (j < 0 || j >= items.length) return;
    const next = [...items];
    [next[index], next[j]] = [next[j], next[index]];
    const withSort = next.map((m, i) => ({ ...m, sort: i }));
    set(withSort);
    await Promise.all([persist(withSort[index].id, { sort: index }), persist(withSort[j].id, { sort: j })]);
  }

  async function remove(m: MediaRow) {
    await deleteMedia(m).catch((e) => setError((e as Error).message));
    set(items.filter((x) => x.id !== m.id));
    if (coverId === m.id) onCoverChange(null);
  }

  const visual = items.filter((m) => m.file_type === "photo" || m.file_type === "drawing");

  return (
    <div className="space-y-4">
      <div
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          void upload(e.dataTransfer.files);
        }}
        className="flex flex-col items-center gap-2 border border-dashed border-line-strong bg-paper-2/50 px-4 py-6 text-center text-sm"
      >
        <p className="text-muted">Drag photos here, or</p>
        <button type="button" onClick={() => input.current?.click()} className="h-9 bg-ink px-4 text-paper">
          Choose files
        </button>
        <p className="text-xs text-faint">JPG, PNG or WebP. Large photos are resized automatically before upload.</p>
        <input ref={input} type="file" accept="image/*" multiple hidden onChange={(e) => void upload(e.target.files)} />
      </div>
      {uploading.length > 0 && <p className="text-sm text-muted">Uploading {uploading.join(", ")}…</p>}
      {error && <p className="text-sm text-rust">{error}</p>}

      {visual.length > 0 && (
        <ul className="space-y-3">
          {visual.map((m) => {
            const i = items.indexOf(m);
            const isCover = coverId === m.id;
            return (
              <li key={m.id} className={cn("grid gap-3 border bg-paper p-3 sm:grid-cols-[140px_1fr]", isCover ? "border-ink" : "border-line")}>
                <div className="relative aspect-[4/3] bg-paper-3">
                  <Image src={m.file_url} alt="" fill sizes="140px" className={m.file_type === "drawing" ? "object-contain p-1" : "object-cover"} />
                  {isCover && <span className="absolute start-1.5 top-1.5 bg-ink px-1.5 py-0.5 text-[0.625rem] font-semibold uppercase tracking-wider text-paper">Cover</span>}
                </div>
                <div className="min-w-0 space-y-2">
                  <div className="grid gap-2 md:grid-cols-2">
                    <input
                      value={m.caption_en}
                      onChange={(e) => patch(m.id, { caption_en: e.target.value })}
                      onBlur={(e) => persist(m.id, { caption_en: e.target.value })}
                      placeholder="Caption (English)"
                      className="h-9 w-full border border-line-strong px-2.5 text-sm outline-none focus:border-ink"
                    />
                    <input
                      value={m.caption_ar}
                      onChange={(e) => patch(m.id, { caption_ar: e.target.value })}
                      onBlur={(e) => persist(m.id, { caption_ar: e.target.value })}
                      placeholder="التعليق (عربي)"
                      dir="rtl"
                      lang="ar"
                      className="h-9 w-full border border-line-strong px-2.5 font-[family-name:var(--font-plex-ar)] text-sm outline-none focus:border-ink"
                    />
                  </div>
                  <input
                    value={m.credit}
                    onChange={(e) => patch(m.id, { credit: e.target.value })}
                    onBlur={(e) => persist(m.id, { credit: e.target.value })}
                    placeholder="Credit (photographer / source)"
                    className="h-9 w-full border border-line-strong px-2.5 text-sm outline-none focus:border-ink"
                  />
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">
                    {!isCover && (
                      <button type="button" onClick={() => onCoverChange(m.id)} className="underline">
                        Set as cover
                      </button>
                    )}
                    {allowDrawings && (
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
