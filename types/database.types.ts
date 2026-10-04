/**
 * Row shapes of the Supabase tables (see supabase/schema.sql).
 * The admin edits these rows directly; public pages read them through
 * lib/content/mappers.ts.
 */

export type StatusRow = "draft" | "published";

export interface MediaRow {
  id: string;
  file_url: string;
  storage_path: string | null;
  file_type: "photo" | "video" | "pdf" | "drawing" | "3d";
  width: number | null;
  height: number | null;
  caption_en: string;
  caption_ar: string;
  credit: string;
  owner_table: "sites" | "articles" | "publications" | "projects" | null;
  owner_id: string | null;
  sort: number;
  created_at: string;
}

export interface SiteRow {
  id: string;
  urban_makhzan_id: string;
  slug: string;
  name_en: string;
  name_ar: string;
  locality_en: string;
  locality_ar: string;
  type: string;
  governorate: string;
  caza: string;
  periods: string[];
  condition: string;
  summary_en: string;
  summary_ar: string;
  history_en: string;
  history_ar: string;
  architecture_en: string;
  architecture_ar: string;
  documentation_en: string;
  documentation_ar: string;
  condition_notes_en: string;
  condition_notes_ar: string;
  sources: { label: string; url?: string }[];
  cover_media_id: string | null;
  status: StatusRow;
  created_at: string;
  updated_at: string;
}

/** sites_view adds the geometry as GeoJSON and a label anchor. */
export interface SiteViewRow extends SiteRow {
  geojson: GeoJSON.Geometry | null;
  anchor: GeoJSON.Point | null;
}

export interface ArticleRow {
  id: string;
  slug: string;
  title_en: string;
  title_ar: string;
  excerpt_en: string;
  excerpt_ar: string;
  author_en: string;
  author_ar: string;
  category: string;
  body: ({ type: "p" | "h2" | "quote"; en: string; ar: string } | { type: "image"; media_id: string })[];
  cover_media_id: string | null;
  published_at: string | null;
  status: StatusRow;
  /** Optional tag on the public map (GeoJSON) */
  map_location: GeoJSON.Geometry | null;
  /** Lower-case keywords; items sharing keywords are related */
  keywords: string[];
  created_at: string;
  updated_at: string;
}

export interface PublicationRow {
  id: string;
  slug: string;
  title_en: string;
  title_ar: string;
  subtitle_en: string;
  subtitle_ar: string;
  authors_en: string;
  authors_ar: string;
  kind_en: string;
  kind_ar: string;
  language_en: string;
  language_ar: string;
  abstract_en: string;
  abstract_ar: string;
  pages: number | null;
  tone: string;
  cover_media_id: string | null;
  pdf_file_id: string | null;
  /** Optional tag on the public map (GeoJSON) */
  map_location: GeoJSON.Geometry | null;
  /** Lower-case keywords; items sharing keywords are related */
  keywords: string[];
  published_at: string | null;
  status: StatusRow;
  created_at: string;
  updated_at: string;
}

export interface ProjectRow {
  id: string;
  slug: string;
  title_en: string;
  title_ar: string;
  location_text_en: string;
  location_text_ar: string;
  summary_en: string;
  summary_ar: string;
  context_en: string;
  context_ar: string;
  concept_en: string;
  concept_ar: string;
  phase_en: string;
  phase_ar: string;
  years: string;
  team: { name_en: string; name_ar: string; role_en: string; role_ar: string }[];
  /** Optional tag on the public map (GeoJSON) */
  map_location: GeoJSON.Geometry | null;
  /** Lower-case keywords; items sharing keywords are related */
  keywords: string[];
  cover_media_id: string | null;
  status: StatusRow;
  created_at: string;
  updated_at: string;
}

export interface RelatedLinkRow {
  id: string;
  source_table: "sites" | "articles" | "publications" | "projects";
  source_id: string;
  target_table: "sites" | "articles" | "publications" | "projects";
  target_id: string;
}

export interface AdminRow {
  id: string;
  name: string;
  email: string;
  role: "admin";
}

export type TableRow = {
  sites: SiteRow;
  articles: ArticleRow;
  publications: PublicationRow;
  projects: ProjectRow;
};
