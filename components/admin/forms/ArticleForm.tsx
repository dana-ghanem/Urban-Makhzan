"use client";

import { useState } from "react";
import type { ArticleRow, MediaRow } from "@/types/database.types";
import { useRecordEditor } from "@/lib/admin/useRecordEditor";
import en from "@/lib/i18n/en";
import EditorFrame from "../EditorFrame";
import { Bilingual, Panel, Select } from "../fields";
import { DateField, SlugField } from "../formParts";
import BlockEditor from "../BlockEditor";
import MediaManager from "../MediaManager";
import RelatedPicker from "../RelatedPicker";
import MapTagField from "../MapTagField";

export default function ArticleForm({ id }: { id: string }) {
  const editor = useRecordEditor("articles", id);
  const { row, update } = editor;
  const r = row as ArticleRow | null;
  const [media, setMedia] = useState<MediaRow[]>([]);
  const bi = (field: string) => (lang: "en" | "ar", v: string) => update({ [`${field}_${lang}`]: v } as Partial<ArticleRow>);

  return (
    <EditorFrame table="articles" editor={editor}>
      {r && (
        <>
          <Panel title="Article">
            <Bilingual label="Title" en={r.title_en} ar={r.title_ar} onChange={bi("title")} />
            <div className="grid gap-5 md:grid-cols-3">
              <SlugField value={r.slug} onChange={(v) => update({ slug: v })} path="articles" onTouch={() => editor.setSlugTouched(true)} />
              <Select label="Category" value={r.category} onChange={(v) => update({ category: v })} options={Object.entries(en.labels.category) as [string, string][]} />
              <DateField label="Publication date" value={r.published_at} onChange={(published_at) => update({ published_at })} />
            </div>
            <Bilingual label="Author" en={r.author_en} ar={r.author_ar} onChange={bi("author")} />
            <Bilingual label="Excerpt" en={r.excerpt_en} ar={r.excerpt_ar} onChange={bi("excerpt")} multiline rows={3} hint="Shown on cards and under the title" />
          </Panel>

          <Panel title="Body" description="Each block holds the English and Arabic text side by side, so the two pages of the reading spread stay aligned. Photos are shared by both pages.">
            <BlockEditor value={r.body} onChange={(body) => update({ body })} media={media} />
          </Panel>

          <Panel title="Photos & videos" description="Upload the article's photos here, then place them in the body. Photos not placed in the body appear in the gallery.">
            <MediaManager table="articles" ownerId={r.id} coverId={r.cover_media_id} onCoverChange={(cover_media_id) => update({ cover_media_id })} onChange={setMedia} />
          </Panel>

          <Panel title="Tag on the map" description="Optional. Visitors tapping the tag on the map open this page, and the page gets a “View on map” button.">
            <MapTagField value={r.map_location} onChange={(map_location) => update({ map_location })} />
          </Panel>

          <Panel title="Related content" description="Link the places this article is about — they appear on a map under the article, with “View on map” buttons.">
            <RelatedPicker table="articles" selfId={r.id} value={editor.links} onChange={editor.setLinks} />
          </Panel>
        </>
      )}
    </EditorFrame>
  );
}
