"use client";

import type { PublicationRow } from "@/types/database.types";
import { useRecordEditor } from "@/lib/admin/useRecordEditor";
import EditorFrame from "../EditorFrame";
import { Bilingual, Panel, Select, TextInput } from "../fields";
import { DateField, PdfField, SlugField } from "../formParts";
import MediaManager from "../MediaManager";
import RelatedPicker from "../RelatedPicker";
import MapTagField from "../MapTagField";
import KeywordsField from "../KeywordsField";

export default function PublicationForm({ id }: { id: string }) {
  const editor = useRecordEditor("publications", id);
  const { row, update } = editor;
  const r = row as PublicationRow | null;
  const bi = (field: string) => (lang: "en" | "ar", v: string) => update({ [`${field}_${lang}`]: v } as Partial<PublicationRow>);

  return (
    <EditorFrame table="publications" editor={editor}>
      {r && (
        <>
          <Panel title="Publication">
            <Bilingual label="Title" en={r.title_en} ar={r.title_ar} onChange={bi("title")} />
            <Bilingual label="Subtitle" en={r.subtitle_en} ar={r.subtitle_ar} onChange={bi("subtitle")} />
            <Bilingual label="Authors" en={r.authors_en} ar={r.authors_ar} onChange={bi("authors")} />
            <div className="grid gap-5 md:grid-cols-3">
              <SlugField value={r.slug} onChange={(v) => update({ slug: v })} path="publications" onTouch={() => editor.setSlugTouched(true)} />
              <DateField label="Publication date" value={r.published_at} onChange={(published_at) => update({ published_at })} />
              <TextInput label="Pages" type="number" value={r.pages?.toString() ?? ""} onChange={(v) => update({ pages: v ? Math.max(0, parseInt(v, 10)) || null : null })} />
            </div>
            <Bilingual label="Type" en={r.kind_en} ar={r.kind_ar} onChange={bi("kind")} hint="e.g. Research report, Book, Manual" />
            <Bilingual label="Language" en={r.language_en} ar={r.language_ar} onChange={bi("language")} hint="e.g. English, Arabic" />
            <Bilingual label="Abstract" en={r.abstract_en} ar={r.abstract_ar} onChange={bi("abstract")} multiline rows={8} />
          </Panel>

          <Panel title="PDF" description="The file visitors download.">
            <PdfField table="publications" ownerId={r.id} value={r.pdf_file_id} onChange={(pdf_file_id) => update({ pdf_file_id })} />
          </Panel>

          <Panel title="Cover" description="Upload the real cover. Without one, the website generates a typographic cover in the colour below.">
            <Select
              label="Generated cover colour"
              value={r.tone}
              onChange={(tone) => update({ tone })}
              options={[
                ["ink", "Charcoal"],
                ["olive", "Olive"],
                ["rust", "Rust"],
                ["sand", "Sand"],
              ]}
            />
            <MediaManager table="publications" ownerId={r.id} coverId={r.cover_media_id} onCoverChange={(cover_media_id) => update({ cover_media_id })} />
          </Panel>

          <Panel title="Keywords" description="Articles, publications and projects sharing keywords are shown to visitors as related.">
            <KeywordsField value={r.keywords ?? []} onChange={(keywords) => update({ keywords })} />
          </Panel>

          <Panel title="Tag on the map" description="Optional. Visitors tapping the tag on the map open this page, and the page gets a “View on map” button.">
            <MapTagField value={r.map_location} onChange={(map_location) => update({ map_location })} />
          </Panel>

          <Panel title="Related content" description="Sites and projects covered by this publication.">
            <RelatedPicker table="publications" selfId={r.id} value={editor.links} onChange={editor.setLinks} />
          </Panel>
        </>
      )}
    </EditorFrame>
  );
}
