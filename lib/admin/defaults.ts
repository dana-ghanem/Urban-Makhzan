import type { ContentTable } from "@/types/content";
import type { ArticleRow, ProjectRow, PublicationRow, SiteRow, TableRow } from "@/types/database.types";

/** Empty records for "New" forms. Every new record starts as a draft. */
export function emptyRecord<T extends ContentTable>(table: T, id: string): TableRow[T] {
  const now = new Date().toISOString();
  const base = { id, slug: "", status: "draft" as const, created_at: now, updated_at: now };
  const records: { [K in ContentTable]: TableRow[K] } = {
    sites: {
      ...base,
      urban_makhzan_id: "",
      name_en: "",
      name_ar: "",
      locality_en: "",
      locality_ar: "",
      type: "urban",
      governorate: "beirut",
      caza: "Beirut",
      periods: [],
      condition: "unassessed",
      summary_en: "",
      summary_ar: "",
      history_en: "",
      history_ar: "",
      architecture_en: "",
      architecture_ar: "",
      documentation_en: "",
      documentation_ar: "",
      condition_notes_en: "",
      condition_notes_ar: "",
      sources: [],
      cover_media_id: null,
    } satisfies SiteRow,
    articles: {
      ...base,
      title_en: "",
      title_ar: "",
      excerpt_en: "",
      excerpt_ar: "",
      author_en: "",
      author_ar: "",
      category: "essay",
      body: [{ type: "p", en: "", ar: "" }],
      cover_media_id: null,
      published_at: null,
      map_location: null,
      keywords: [],
    } satisfies ArticleRow,
    publications: {
      ...base,
      title_en: "",
      title_ar: "",
      subtitle_en: "",
      subtitle_ar: "",
      authors_en: "",
      authors_ar: "",
      kind_en: "",
      kind_ar: "",
      language_en: "",
      language_ar: "",
      abstract_en: "",
      abstract_ar: "",
      pages: null,
      tone: "ink",
      cover_media_id: null,
      pdf_file_id: null,
      published_at: null,
      map_location: null,
      keywords: [],
    } satisfies PublicationRow,
    projects: {
      ...base,
      title_en: "",
      title_ar: "",
      location_text_en: "",
      location_text_ar: "",
      summary_en: "",
      summary_ar: "",
      context_en: "",
      context_ar: "",
      concept_en: "",
      concept_ar: "",
      phase_en: "",
      phase_ar: "",
      years: "",
      team: [],
      cover_media_id: null,
      map_location: null,
      keywords: [],
    } satisfies ProjectRow,
  };
  return records[table] as TableRow[T];
}

export function slugify(text: string) {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

export const titleField: Record<ContentTable, "name" | "title"> = { sites: "name", articles: "title", publications: "title", projects: "title" };

export const tableLabel: Record<ContentTable, { one: string; many: string; publicPath: string }> = {
  sites: { one: "Site", many: "Sites", publicPath: "sites" },
  articles: { one: "Article", many: "Articles", publicPath: "articles" },
  publications: { one: "Publication", many: "Publications", publicPath: "publications" },
  projects: { one: "Project", many: "Projects", publicPath: "projects" },
};

/** Editor address. One static page per type, so any record — even one created offline — opens without the network. */
export const editHref = (table: ContentTable, id: string) => `/adchanges/${table}/edit?id=${id}`;
export const newHref = (table: ContentTable) => `/adchanges/${table}/edit`;
