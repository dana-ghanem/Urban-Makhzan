"use client";

import type { ProjectRow } from "@/types/database.types";
import { useRecordEditor } from "@/lib/admin/useRecordEditor";
import EditorFrame from "../EditorFrame";
import { Bilingual, Panel, TextInput } from "../fields";
import { SlugField, TeamEditor } from "../formParts";
import MediaManager from "../MediaManager";
import RelatedPicker from "../RelatedPicker";
import MapTagField from "../MapTagField";
import KeywordsField from "../KeywordsField";

export default function ProjectForm({ id }: { id: string }) {
  const editor = useRecordEditor("projects", id);
  const { row, update } = editor;
  const r = row as ProjectRow | null;
  const bi = (field: string) => (lang: "en" | "ar", v: string) => update({ [`${field}_${lang}`]: v } as Partial<ProjectRow>);

  return (
    <EditorFrame table="projects" editor={editor}>
      {r && (
        <>
          <Panel title="Project">
            <Bilingual label="Title" en={r.title_en} ar={r.title_ar} onChange={bi("title")} />
            <div className="grid gap-5 md:grid-cols-2">
              <SlugField value={r.slug} onChange={(v) => update({ slug: v })} path="projects" onTouch={() => editor.setSlugTouched(true)} />
              <TextInput label="Years" value={r.years} onChange={(years) => update({ years })} placeholder="e.g. 2025 to now" />
            </div>
            <Bilingual label="Location" en={r.location_text_en} ar={r.location_text_ar} onChange={bi("location_text")} hint="e.g. Nabatieh, Lebanon" />
            <Bilingual label="Phase" en={r.phase_en} ar={r.phase_ar} onChange={bi("phase")} hint="e.g. Ongoing, Completed" />
            <Bilingual label="Summary" en={r.summary_en} ar={r.summary_ar} onChange={bi("summary")} multiline rows={3} />
            <Bilingual label="Context" en={r.context_en} ar={r.context_ar} onChange={bi("context")} multiline rows={6} />
            <Bilingual label="Concept" en={r.concept_en} ar={r.concept_ar} onChange={bi("concept")} multiline rows={6} />
          </Panel>

          <Panel title="Team">
            <TeamEditor value={r.team} onChange={(team) => update({ team })} />
          </Panel>

          <Panel title="Photos, videos & drawings" description="Tick “Drawing” for plans, sections and elevations. They appear in their own section.">
            <MediaManager table="projects" ownerId={r.id} coverId={r.cover_media_id} onCoverChange={(cover_media_id) => update({ cover_media_id })} allowDrawings />
          </Panel>

          <Panel title="Keywords" description="Articles, publications and projects sharing keywords are shown to visitors as related.">
            <KeywordsField value={r.keywords ?? []} onChange={(keywords) => update({ keywords })} />
          </Panel>

          <Panel title="Tag on the map" description="Optional. Visitors tapping the tag on the map open this page, and the page gets a “View on map” button.">
            <MapTagField value={r.map_location} onChange={(map_location) => update({ map_location })} />
          </Panel>

          <Panel title="Related content" description="Link the project's site(s) so it can be found from the map.">
            <RelatedPicker table="projects" selfId={r.id} value={editor.links} onChange={editor.setLinks} />
          </Panel>
        </>
      )}
    </EditorFrame>
  );
}
