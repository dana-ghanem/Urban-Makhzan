"use client";

import type { SiteRow } from "@/types/database.types";
import { useRecordEditor } from "@/lib/admin/useRecordEditor";
import { cazas } from "@/lib/content/geography";
import en from "@/lib/i18n/en";
import EditorFrame from "../EditorFrame";
import { Bilingual, Panel, Select, TextInput } from "../fields";
import { ChipSelect, SlugField, SourcesEditor } from "../formParts";
import GeometryEditor from "../GeometryEditor";
import MediaManager from "../MediaManager";
import RelatedPicker from "../RelatedPicker";

const entries = (o: Record<string, string>) => Object.entries(o) as [string, string][];

export default function SiteForm({ id }: { id: string }) {
  const editor = useRecordEditor("sites", id);
  const { row, update } = editor;
  const r = row as SiteRow | null;
  const bi = (field: string) => (lang: "en" | "ar", v: string) => update({ [`${field}_${lang}`]: v } as Partial<SiteRow>);

  return (
    <EditorFrame table="sites" editor={editor}>
      {r && (
        <>
          <Panel title="Identity" description="How the place is named and classified. Names appear on the map in the visitor's language.">
            <Bilingual label="Name" en={r.name_en} ar={r.name_ar} onChange={bi("name")} />
            <div className="grid gap-5 md:grid-cols-2">
              <TextInput label="Archive reference" value={r.urban_makhzan_id} onChange={(v) => update({ urban_makhzan_id: v.toUpperCase() })} placeholder="e.g. NB-001" hint="Unique" mono dir="ltr" />
              <SlugField value={r.slug} onChange={(v) => update({ slug: v })} path="sites" onTouch={() => editor.setSlugTouched(true)} />
            </div>
            <Bilingual label="Locality" en={r.locality_en} ar={r.locality_ar} onChange={bi("locality")} hint="Town or neighbourhood" />
            <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
              <Select label="Heritage type" value={r.type} onChange={(v) => update({ type: v })} options={entries(en.labels.type)} />
              <Select label="Condition" value={r.condition} onChange={(v) => update({ condition: v })} options={entries(en.labels.condition)} />
              <Select
                label="Governorate"
                value={r.governorate}
                onChange={(v) => update({ governorate: v, caza: Object.entries(cazas).find(([, c]) => c.governorate === v)?.[0] ?? "" })}
                options={entries(en.labels.governorate)}
              />
              <Select
                label="District (caza)"
                value={r.caza}
                onChange={(v) => update({ caza: v })}
                options={Object.entries(cazas)
                  .filter(([, c]) => c.governorate === r.governorate)
                  .map(([k, c]) => [k, c.name.en])}
              />
            </div>
            <ChipSelect label="Periods" options={entries(en.labels.period)} value={r.periods} onChange={(v) => update({ periods: v })} />
          </Panel>

          <Panel title="Location on the map" description="Draw a point for a building, a line for a wall or road, or an area for a district or site. You can also import a GeoJSON file exported from QGIS (EPSG:4326).">
            <GeometryEditor value={editor.geometry} onChange={editor.setGeometry} />
          </Panel>

          <Panel title="Texts" description="Write in one or both languages. Empty sections show “Not yet documented” on the website.">
            <Bilingual label="Summary" en={r.summary_en} ar={r.summary_ar} onChange={bi("summary")} multiline rows={3} hint="Shown on map cards" />
            <Bilingual label="History" en={r.history_en} ar={r.history_ar} onChange={bi("history")} multiline rows={6} />
            <Bilingual label="Architecture" en={r.architecture_en} ar={r.architecture_ar} onChange={bi("architecture")} multiline rows={6} />
            <Bilingual label="Documentation" en={r.documentation_en} ar={r.documentation_ar} onChange={bi("documentation")} multiline rows={4} hint="Surveys, drawings, interviews held" />
            <Bilingual label="Condition & risk" en={r.condition_notes_en} ar={r.condition_notes_ar} onChange={bi("condition_notes")} multiline rows={4} hint="Explain the assessment" />
          </Panel>

          <Panel title="Photos & videos" description="Uploaded once and shown on both the English and Arabic pages. The cover appears on cards, the map and the profile header.">
            <MediaManager table="sites" ownerId={r.id} coverId={r.cover_media_id} onCoverChange={(cover_media_id) => update({ cover_media_id })} />
          </Panel>

          <Panel title="Sources">
            <SourcesEditor value={r.sources} onChange={(sources) => update({ sources })} />
          </Panel>

          <Panel title="Related content" description="Articles, publications and projects about this place.">
            <RelatedPicker table="sites" selfId={r.id} value={editor.links} onChange={editor.setLinks} />
          </Panel>
        </>
      )}
    </EditorFrame>
  );
}
