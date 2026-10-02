"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { ContentTable } from "@/types/content";
import type { RecordEditor } from "@/lib/admin/useRecordEditor";
import { tableLabel, titleField } from "@/lib/admin/defaults";
import { useAdmin } from "./AdminShell";
import { SaveIndicator, StatusBadge } from "./fields";

/** Shared chrome for every editor: workflow buttons, save state, restore prompt, errors. */
export default function EditorFrame<T extends ContentTable>({ table, editor, children }: { table: T; editor: RecordEditor<T>; children: React.ReactNode }) {
  const router = useRouter();
  const admin = useAdmin();
  const [confirmDelete, setConfirmDelete] = useState(false);
  const { row, saveState, lastSaved, error, restore, persisted } = editor;
  const labels = tableLabel[table];

  if (editor.loadError) {
    return (
      <div className="p-6 sm:p-10">
        <p className="text-rust">{editor.loadError}</p>
        <Link href={`/admin/${table}`} className="mt-4 inline-block text-sm underline">
          Back to {labels.many.toLowerCase()}
        </Link>
      </div>
    );
  }
  if (!row) return <div className="p-10 text-sm text-muted">Loading…</div>;

  const rec = row as unknown as Record<string, string>;
  const tf = titleField[table];
  const title = rec[`${tf}_en`] || rec[`${tf}_ar`] || `New ${labels.one.toLowerCase()}`;
  const canPublish = admin?.role === "admin" || admin?.role === "reviewer";
  const busy = saveState === "saving";

  return (
    <div className="pb-24">
      <div className="sticky top-14 z-30 border-b border-line bg-paper/95 backdrop-blur lg:top-0">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3 sm:px-6">
          <div className="min-w-0 flex-1">
            <Link href={`/admin/${table}`} className="text-xs text-muted hover:text-ink">
              ← {labels.many}
            </Link>
            <div className="mt-0.5 flex items-center gap-2.5">
              <h1 className="truncate font-serif text-xl sm:text-2xl" dir="auto">
                {title}
              </h1>
              <StatusBadge status={row.status} className="shrink-0" />
            </div>
          </div>
          <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
            <SaveIndicator state={saveState} lastSaved={lastSaved} />
            <span className="flex-1 sm:hidden" />
            <button onClick={() => editor.save({ explicit: true })} disabled={busy} className="h-9 border border-line-strong bg-paper px-3 text-sm hover:border-ink disabled:opacity-50">
              Save
            </button>
            {row.status === "draft" && !canPublish && (
              <button onClick={() => editor.save({ status: "review", explicit: true })} disabled={busy} className="h-9 bg-ink px-3 text-sm text-paper hover:bg-olive disabled:opacity-50">
                Submit for review
              </button>
            )}
            {canPublish && row.status !== "published" && (
              <button onClick={() => editor.save({ status: "published", explicit: true })} disabled={busy} className="h-9 bg-ink px-3 text-sm text-paper hover:bg-olive disabled:opacity-50">
                Publish
              </button>
            )}
            {canPublish && row.status === "published" && (
              <button onClick={() => editor.save({ status: "draft", explicit: true })} disabled={busy} className="h-9 border border-line-strong bg-paper px-3 text-sm hover:border-ink disabled:opacity-50">
                Unpublish
              </button>
            )}
            {row.status === "published" && (
              <a href={`/en/${labels.publicPath}/${row.slug}`} target="_blank" rel="noreferrer" className="h-9 px-2 text-sm leading-9 text-muted hover:text-ink">
                View ↗
              </a>
            )}
          </div>
        </div>
        {row.status === "review" && !canPublish && <p className="border-t border-line bg-[#c48a2c]/10 px-4 py-2 text-xs text-[#8a5f17] sm:px-6">Waiting for a reviewer to publish.</p>}
      </div>

      <div className="space-y-4 px-4 pt-4 sm:px-6 sm:pt-6">
        {restore && (
          <div className="flex flex-col gap-3 border border-[#c48a2c] bg-[#c48a2c]/10 p-4 text-sm sm:flex-row sm:items-center sm:justify-between">
            <p>
              Unsaved changes from <strong>{new Date(restore.savedAt).toLocaleString()}</strong> were found on this device (for example after a refresh or a lost connection).
            </p>
            <div className="flex shrink-0 gap-2">
              <button onClick={editor.applyRestore} className="h-9 bg-ink px-3 text-paper">
                Restore them
              </button>
              <button onClick={editor.discardRestore} className="h-9 border border-line-strong bg-paper px-3">
                Discard
              </button>
            </div>
          </div>
        )}
        {error && <p className="border-s-2 border-rust bg-paper px-4 py-3 text-sm text-rust">{error}</p>}

        <div className="mx-auto max-w-6xl space-y-6">{children}</div>

        <div className="mx-auto max-w-6xl border-t border-line pt-6">
          {!confirmDelete ? (
            <button onClick={() => setConfirmDelete(true)} className="text-sm text-rust hover:underline">
              Delete this {labels.one.toLowerCase()}
            </button>
          ) : (
            <div className="flex flex-wrap items-center gap-3 text-sm">
              <span>Delete permanently, including its uploaded files and links?</span>
              <button
                onClick={async () => {
                  await editor.remove();
                  router.replace(`/admin/${table}`);
                }}
                className="h-9 bg-rust px-3 text-paper"
              >
                Yes, delete
              </button>
              <button onClick={() => setConfirmDelete(false)} className="h-9 border border-line-strong bg-paper px-3">
                Cancel
              </button>
            </div>
          )}
          {!persisted && <p className="mt-2 text-xs text-faint">This record is saved automatically as a draft once it has a title.</p>}
        </div>
      </div>
    </div>
  );
}
