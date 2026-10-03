"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import type { ContentTable } from "@/types/content";
import type { RecordEditor } from "@/lib/admin/useRecordEditor";
import { tableLabel, titleField } from "@/lib/admin/defaults";
import { cn } from "@/lib/utils";
import { SyncIndicator, StatusBadge } from "./fields";

type Confirm = "publish" | "unpublish" | "delete" | null;

/** Things worth checking before publishing (warnings, not blockers). */
function checklist(table: ContentTable, row: Record<string, unknown>, hasGeometry: boolean): string[] {
  const tf = titleField[table];
  const out: string[] = [];
  if (!String(row[`${tf}_en`] ?? "").trim()) out.push(`No English ${tf}`);
  if (!String(row[`${tf}_ar`] ?? "").trim()) out.push(`No Arabic ${tf}`);
  if (!row.cover_media_id) out.push("No cover photo");
  if (table === "sites" && !hasGeometry) out.push("No location on the map — the site will not appear on the map");
  if (table === "sites" && !String(row.summary_en ?? "").trim() && !String(row.summary_ar ?? "").trim()) out.push("No summary");
  if (table === "articles" && !(row.body as { en?: string; ar?: string }[]).some((b) => b.en?.trim() || b.ar?.trim())) out.push("The article body is empty");
  if (table === "publications" && !row.pdf_file_id) out.push("No PDF to download");
  return out;
}

/** Shared chrome for every editor: Save draft / Publish (with confirmation), sync state, notices. */
export default function EditorFrame<T extends ContentTable>({ table, editor, children, wide }: { table: T; editor: RecordEditor<T>; children: React.ReactNode; wide?: boolean }) {
  const width = wide ? "max-w-[1640px]" : "max-w-6xl";
  const router = useRouter();
  const [confirm, setConfirm] = useState<Confirm>(null);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [working, setWorking] = useState(false);
  const { row, sync, online, lastSynced, error, inDatabase, publishedStatus, hasUnpublishedChanges, localNotice } = editor;
  const labels = tableLabel[table];

  useEffect(() => {
    if (!confirm) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setConfirm(null);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [confirm]);

  if (editor.loadError) {
    return (
      <div className="p-6 sm:p-10">
        <p className="text-rust">{editor.loadError}</p>
        <Link href={`/adchanges/${table}`} className="mt-4 inline-block text-sm underline">
          Back to {labels.many.toLowerCase()}
        </Link>
      </div>
    );
  }
  if (!row) return <div className="p-10 text-sm text-muted">Loading…</div>;

  const rec = row as unknown as Record<string, unknown>;
  const tf = titleField[table];
  const title = String(rec[`${tf}_en`] || rec[`${tf}_ar`] || `New ${labels.one.toLowerCase()}`);
  const isPublished = publishedStatus === "published";
  const syncing = sync === "syncing" || working;

  const run = async (action: () => Promise<boolean>) => {
    setWorking(true);
    const ok = await action();
    setWorking(false);
    return ok;
  };

  return (
    <div className="pb-24">
      <div className="sticky top-14 z-30 border-b border-line bg-paper/95 backdrop-blur lg:top-0">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3 sm:px-6">
          <div className="min-w-0 flex-1">
            <Link href={`/adchanges/${table}`} className="text-xs text-muted hover:text-ink">
              ← {labels.many}
            </Link>
            <div className="mt-0.5 flex items-center gap-2.5">
              <h1 className="truncate font-serif text-xl sm:text-2xl" dir="auto">
                {title}
              </h1>
              <StatusBadge status={isPublished ? "published" : "draft"} className="shrink-0" />
            </div>
          </div>
          <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
            <SyncIndicator state={sync} online={online} lastSynced={lastSynced} inDatabase={inDatabase} published={isPublished} />
            <span className="flex-1 sm:hidden" />
            {isPublished ? (
              <>
                <button onClick={() => setConfirm("unpublish")} disabled={syncing || !online} className="h-9 border border-line-strong bg-paper px-3 text-sm hover:border-ink disabled:opacity-50">
                  Unpublish
                </button>
                <button onClick={() => setConfirm("publish")} disabled={syncing || !online || !hasUnpublishedChanges} className="h-9 bg-ink px-3 text-sm text-paper hover:bg-olive disabled:opacity-40">
                  Publish changes
                </button>
              </>
            ) : (
              <>
                <button onClick={() => run(editor.saveDraft)} disabled={syncing} className="h-9 border border-line-strong bg-paper px-3 text-sm hover:border-ink disabled:opacity-50">
                  Save draft
                </button>
                <button onClick={() => setConfirm("publish")} disabled={syncing || !online} title={online ? undefined : "Publishing needs an internet connection"} className="h-9 bg-ink px-3 text-sm text-paper hover:bg-olive disabled:opacity-40">
                  Publish
                </button>
              </>
            )}
            <button onClick={() => setPreviewOpen(true)} className="h-9 border border-line-strong bg-paper px-3 text-sm hover:border-ink">
              Preview
            </button>
            {isPublished && (
              <a href={`/en/${labels.publicPath}/${row.slug}`} target="_blank" rel="noreferrer" className="h-9 px-2 text-sm leading-9 text-muted hover:text-ink">
                View ↗
              </a>
            )}
          </div>
        </div>
        {!online && <p className="border-t border-line bg-[#c48a2c]/10 px-4 py-2 text-xs text-[#8a5f17] sm:px-6">You are offline. Keep working — everything is saved on this computer and uploads automatically when the connection returns.</p>}
        {online && hasUnpublishedChanges && <p className="border-t border-line bg-[#c48a2c]/10 px-4 py-2 text-xs text-[#8a5f17] sm:px-6">These changes are saved on this device but not on the website yet. Click “Publish changes” when ready.</p>}
      </div>

      <div className="space-y-4 px-4 pt-4 sm:px-6 sm:pt-6">
        {localNotice && (
          <div className="flex flex-col gap-3 border border-[#c48a2c] bg-[#c48a2c]/10 p-4 text-sm sm:flex-row sm:items-center sm:justify-between">
            <p>
              Showing your newer changes from <strong>{new Date(localNotice).toLocaleString()}</strong>, saved on this device.
            </p>
            <button onClick={editor.discardLocal} className="h-9 shrink-0 border border-line-strong bg-paper px-3">
              Discard them and use the online version
            </button>
          </div>
        )}
        {error && <p className="border-s-2 border-rust bg-paper px-4 py-3 text-sm text-rust">{error}</p>}

        <div className={cn("mx-auto space-y-6", width)}>{children}</div>

        <div className={cn("mx-auto border-t border-line pt-6", width)}>
          <button onClick={() => setConfirm("delete")} className="text-sm text-rust hover:underline">
            Delete this {labels.one.toLowerCase()}
          </button>
        </div>
      </div>

      {previewOpen && <PreviewPanel table={table} id={row.id} published={isPublished} onClose={() => setPreviewOpen(false)} />}

      {confirm && (
        <ConfirmDialog
          kind={confirm}
          title={title}
          table={table}
          warnings={confirm === "publish" ? checklist(table, rec, Boolean(editor.geometry)) : []}
          busy={working}
          onCancel={() => setConfirm(null)}
          onConfirm={async () => {
            if (confirm === "delete") {
              setWorking(true);
              await editor.remove();
              router.replace(`/adchanges/${table}`);
              return;
            }
            const ok = await run(confirm === "publish" ? editor.publish : editor.unpublish);
            if (ok) setConfirm(null);
          }}
          error={error}
        />
      )}
    </div>
  );
}

/** Live preview of the record as visitors will see it, in either language, at desktop or phone width. */
function PreviewPanel({ table, id, published, onClose }: { table: ContentTable; id: string; published: boolean; onClose: () => void }) {
  const [lang, setLang] = useState<"en" | "ar">("en");
  const [device, setDevice] = useState<"desktop" | "phone">("desktop");
  const src = `/adchanges/preview?table=${table}&id=${id}&lang=${lang}`;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    document.documentElement.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.documentElement.style.overflow = "";
    };
  }, [onClose]);

  const seg = (active: boolean) => cn("h-8 px-3 text-sm", active ? "bg-paper text-ink" : "text-paper/80 hover:text-paper");

  return (
    <div className="fixed inset-0 z-[60] flex flex-col bg-ink" role="dialog" aria-modal="true" aria-label="Preview">
      <div className="flex flex-wrap items-center gap-2 border-b border-paper/15 px-3 py-2 text-paper sm:px-4">
        <p className="me-auto text-sm">
          <strong className="font-semibold">Preview</strong>
          <span className="ms-2 text-paper/60">{published ? "How visitors see this page (including your unpublished changes)" : "Not published yet — only you can see this"}</span>
        </p>
        <div className="flex border border-paper/30">
          <button onClick={() => setLang("en")} className={seg(lang === "en")}>
            English
          </button>
          <button onClick={() => setLang("ar")} className={cn(seg(lang === "ar"), "font-[family-name:var(--font-plex-ar)]")}>
            العربية
          </button>
        </div>
        <div className="hidden border border-paper/30 sm:flex">
          <button onClick={() => setDevice("desktop")} className={seg(device === "desktop")}>
            Desktop
          </button>
          <button onClick={() => setDevice("phone")} className={seg(device === "phone")}>
            Phone
          </button>
        </div>
        <a href={src} target="_blank" rel="noreferrer" className="hidden h-8 px-2 text-sm leading-8 text-paper/80 hover:text-paper sm:block">
          New tab ↗
        </a>
        <button onClick={onClose} className="h-8 bg-paper px-3 text-sm text-ink">
          Close
        </button>
      </div>
      <div className="flex min-h-0 flex-1 justify-center overflow-auto bg-[#2b2f32] p-0 sm:p-4">
        <iframe
          key={src}
          src={src}
          title="Preview"
          className={cn("h-full bg-paper", device === "phone" ? "w-[390px] max-w-full border-[10px] border-black sm:rounded-[28px]" : "w-full")}
        />
      </div>
    </div>
  );
}

function ConfirmDialog({
  kind,
  title,
  table,
  warnings,
  busy,
  error,
  onCancel,
  onConfirm,
}: {
  kind: Exclude<Confirm, null>;
  title: string;
  table: ContentTable;
  warnings: string[];
  busy: boolean;
  error: string | null;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  const one = tableLabel[table].one.toLowerCase();
  const text = {
    publish: {
      heading: `Publish this ${one}?`,
      body: "It will be visible to everyone on the website, in English and Arabic, as soon as you confirm.",
      action: "Yes, publish",
    },
    unpublish: {
      heading: `Unpublish this ${one}?`,
      body: "It will be removed from the website and kept as a draft. You can publish it again later.",
      action: "Yes, unpublish",
    },
    delete: {
      heading: `Delete this ${one}?`,
      body: "It will be deleted permanently, with its uploaded photos, files and links. This cannot be undone.",
      action: "Yes, delete",
    },
  }[kind];

  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center bg-ink/50 p-0 sm:items-center sm:p-6" onClick={onCancel} role="dialog" aria-modal="true" aria-labelledby="confirm-title">
      <div className="slide-up w-full max-w-md border border-line-strong bg-paper p-5 shadow-2xl sm:p-6" onClick={(e) => e.stopPropagation()}>
        <h2 id="confirm-title" className="font-serif text-2xl">
          {text.heading}
        </h2>
        <p className="mt-1 truncate text-sm font-medium" dir="auto">
          “{title}”
        </p>
        <p className="mt-3 text-sm leading-relaxed text-ink-2">{text.body}</p>
        {warnings.length > 0 && (
          <div className="mt-4 border border-[#c48a2c] bg-[#c48a2c]/10 p-3 text-sm">
            <p className="font-semibold text-[#8a5f17]">Before you publish, note:</p>
            <ul className="mt-1.5 list-disc space-y-0.5 ps-5 text-ink-2">
              {warnings.map((w) => (
                <li key={w}>{w}</li>
              ))}
            </ul>
          </div>
        )}
        {error && <p className="mt-3 text-sm text-rust">{error}</p>}
        <div className="mt-6 flex flex-col-reverse gap-2 pb-[env(safe-area-inset-bottom)] sm:flex-row sm:justify-end">
          <button autoFocus onClick={onCancel} disabled={busy} className="h-11 border border-line-strong bg-paper px-4 text-sm hover:border-ink">
            Cancel
          </button>
          <button onClick={onConfirm} disabled={busy} className={cn("h-11 px-4 text-sm text-paper disabled:opacity-60", kind === "delete" ? "bg-rust" : "bg-ink hover:bg-olive")}>
            {busy ? "Working…" : text.action}
          </button>
        </div>
      </div>
    </div>
  );
}
