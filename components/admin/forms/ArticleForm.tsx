"use client";

import Image from "next/image";
import { useState } from "react";
import type { ArticleRow, MediaRow } from "@/types/database.types";
import { useRecordEditor } from "@/lib/admin/useRecordEditor";
import en from "@/lib/i18n/en";
import EditorFrame from "../EditorFrame";
import { Select } from "../fields";
import { DateField, SlugField } from "../formParts";
import ArticleDocument from "../ArticleDocument";
import RelatedPicker from "../RelatedPicker";
import MapTagField from "../MapTagField";
import KeywordsField from "../KeywordsField";
import { uploadMedia } from "@/lib/admin/api";

/** A small titled box in the settings column. */
function Side({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="border border-line bg-paper p-4">
      <h2 className="mb-3 text-xs font-semibold uppercase tracking-wider text-ink-2">{title}</h2>
      <div className="space-y-4">{children}</div>
    </section>
  );
}

/**
 * Article editor, laid out like a word processor: the two pages (English and
 * Arabic) in the middle, the article's settings in a column on the right.
 */
export default function ArticleForm({ id }: { id: string }) {
  const editor = useRecordEditor("articles", id);
  const { row, update } = editor;
  const r = row as ArticleRow | null;
  const [media, setMedia] = useState<MediaRow[]>([]);
  // Cover photos uploaded on their own (not placed in the text)
  const [coverUploads, setCoverUploads] = useState<MediaRow[]>([]);
  const [coverBusy, setCoverBusy] = useState<string | null>(null);
  const photos = [...media, ...coverUploads.filter((c) => !media.some((m) => m.id === c.id))].filter((m) => m.file_type === "photo");
  const cover = photos.find((m) => m.id === r?.cover_media_id);

  const uploadCover = async (file: File | undefined) => {
    if (!file || !r) return;
    if (!navigator.onLine) {
      setCoverBusy("You are offline. Connect to upload a cover photo.");
      return;
    }
    setCoverBusy("Uploading…");
    try {
      const m = await uploadMedia(file, { table: "articles", id: r.id });
      setCoverUploads((list) => [...list, m]);
      update({ cover_media_id: m.id });
      setCoverBusy(null);
    } catch (e) {
      setCoverBusy((e as Error).message);
    }
  };

  return (
    <EditorFrame table="articles" editor={editor} wide>
      {r && (
        <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_300px]">
          <ArticleDocument row={r} update={update} onMediaChange={setMedia} />

          <aside className="space-y-4 xl:sticky xl:top-[4.75rem]">
            <Side title="Settings">
              <SlugField value={r.slug} onChange={(v) => update({ slug: v })} path="articles" onTouch={() => editor.setSlugTouched(true)} />
              <Select label="Category" value={r.category} onChange={(v) => update({ category: v })} options={[["", "No category"], ...(Object.entries(en.labels.category) as [string, string][])]} />
              <DateField label="Publication date" value={r.published_at} onChange={(published_at) => update({ published_at })} />
            </Side>

            <Side title="Keywords">
              <KeywordsField value={r.keywords ?? []} onChange={(keywords) => update({ keywords })} hint="Tip: select a word or phrase in the text and press “# Mark as keyword”. Articles, publications and projects sharing keywords are shown as related." />
            </Side>

            <Side title="Cover photo">
              <p className="text-xs leading-relaxed text-muted">Shown on article cards and at the top of the article. Choose any photo, or upload one only for the cover.</p>
              {cover ? (
                <div className="relative aspect-[4/3] overflow-hidden bg-paper-3">
                  <Image src={cover.file_url} alt="" fill sizes="300px" className="object-cover" />
                  <span className="absolute start-2 top-2 rounded-full bg-red px-2.5 py-1 text-[0.6875rem] font-medium text-paper">✓ Cover</span>
                  <button
                    type="button"
                    onClick={() => update({ cover_media_id: null })}
                    className="absolute end-2 top-2 grid size-8 place-items-center rounded-full bg-ink/85 text-lg leading-none text-paper hover:bg-red"
                    title="Remove the cover (the photo stays in the article)"
                    aria-label="Remove the cover"
                  >
                    ×
                  </button>
                </div>
              ) : (
                <p className="grid aspect-[4/3] place-items-center border border-dashed border-line-strong bg-paper text-xs text-faint">No cover photo</p>
              )}
              {photos.length > 1 || (photos.length === 1 && !cover) ? (
                <div>
                  <p className="mb-1.5 text-xs text-muted">Or choose another:</p>
                  <div className="grid grid-cols-4 gap-1.5">
                    {photos
                      .filter((m) => m.id !== r.cover_media_id)
                      .map((m) => (
                        <button key={m.id} type="button" onClick={() => update({ cover_media_id: m.id })} className="relative aspect-square overflow-hidden border border-line bg-paper-3 opacity-80 hover:border-ink hover:opacity-100" title="Use as cover">
                          <Image src={m.file_url} alt="" fill sizes="70px" className="object-cover" />
                        </button>
                      ))}
                  </div>
                </div>
              ) : null}
              <label className="flex h-10 cursor-pointer items-center justify-center gap-2 border border-line-strong bg-paper text-sm hover:border-ink">
                <input type="file" accept="image/*" className="sr-only" onChange={(e) => void uploadCover(e.target.files?.[0]).finally(() => (e.target.value = ""))} />
                + Upload a cover photo
              </label>
              {coverBusy && <p className="text-xs text-muted">{coverBusy}</p>}
              {editor.publishedStatus === "published" && <p className="text-xs leading-relaxed text-[#8a5f17]">This article is published: a new cover goes live when you press “Publish changes”.</p>}
            </Side>

            <Side title="Tag on the map">
              <MapTagField compact value={r.map_location} onChange={(map_location) => update({ map_location })} />
            </Side>

            <Side title="Related content">
              <RelatedPicker table="articles" selfId={r.id} value={editor.links} onChange={editor.setLinks} />
            </Side>
          </aside>
        </div>
      )}
    </EditorFrame>
  );
}
