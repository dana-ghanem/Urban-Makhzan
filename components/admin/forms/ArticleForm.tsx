"use client";

import Image from "next/image";
import { useState } from "react";
import type { ArticleRow, MediaRow } from "@/types/database.types";
import { useRecordEditor } from "@/lib/admin/useRecordEditor";
import en from "@/lib/i18n/en";
import { cn } from "@/lib/utils";
import EditorFrame from "../EditorFrame";
import { Select } from "../fields";
import { DateField, SlugField } from "../formParts";
import ArticleDocument from "../ArticleDocument";
import RelatedPicker from "../RelatedPicker";
import MapTagField from "../MapTagField";
import KeywordsField from "../KeywordsField";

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
  const photos = media.filter((m) => m.file_type === "photo");

  return (
    <EditorFrame table="articles" editor={editor} wide>
      {r && (
        <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_300px]">
          <ArticleDocument row={r} update={update} onMediaChange={setMedia} />

          <aside className="space-y-4 xl:sticky xl:top-[4.75rem]">
            <Side title="Settings">
              <SlugField value={r.slug} onChange={(v) => update({ slug: v })} path="articles" onTouch={() => editor.setSlugTouched(true)} />
              <Select label="Category" value={r.category} onChange={(v) => update({ category: v })} options={Object.entries(en.labels.category) as [string, string][]} />
              <DateField label="Publication date" value={r.published_at} onChange={(published_at) => update({ published_at })} />
            </Side>

            <Side title="Keywords">
              <KeywordsField value={r.keywords ?? []} onChange={(keywords) => update({ keywords })} hint="Tip: select a word or phrase in the text and press “# Mark as keyword”. Articles, publications and projects sharing keywords are shown as related." />
            </Side>

            <Side title="Cover photo">
              {photos.length === 0 ? (
                <p className="text-xs leading-relaxed text-muted">Shown on article cards. Add a photo in the text with “+ Photo / video”. The first one becomes the cover.</p>
              ) : (
                <div className="grid grid-cols-3 gap-2">
                  {photos.map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => update({ cover_media_id: m.id })}
                      aria-pressed={r.cover_media_id === m.id}
                      className={cn("relative aspect-square overflow-hidden border-2 bg-paper-3", r.cover_media_id === m.id ? "border-ink" : "border-transparent opacity-70 hover:opacity-100")}
                    >
                      <Image src={m.file_url} alt="" fill sizes="90px" className="object-cover" />
                    </button>
                  ))}
                </div>
              )}
              {r.cover_media_id && (
                <button type="button" onClick={() => update({ cover_media_id: null })} className="text-xs text-muted underline hover:text-ink">
                  No cover photo
                </button>
              )}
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
