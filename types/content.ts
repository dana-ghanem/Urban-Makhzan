/**
 * Domain model for the Urban Makhzan archive, as used by the public pages.
 *
 * The database (supabase/schema.sql) stores bilingual fields as `<field>_en`
 * and `<field>_ar` columns; lib/content/mappers.ts turns rows into these
 * types. An empty string means "not written yet" in that language.
 */

export type Locale = "en" | "ar";

/** A string stored once per language. Media is never duplicated per language. */
export type L10n = { en: string; ar: string };

export type Status = "draft" | "published";

export type SiteType =
  | "archaeological"
  | "religious"
  | "urban"
  | "industrial"
  | "modern"
  | "landscape"
  | "fortification"
  | "infrastructure";

/** "unassessed" is the default until the team records a condition assessment. */
export type Condition = "unassessed" | "good" | "restored" | "at-risk" | "damaged" | "destroyed";

export type Period = "phoenician" | "roman" | "umayyad" | "crusader" | "mamluk" | "ottoman" | "mandate" | "modern";

export type Governorate = "beirut" | "mount-lebanon" | "north" | "akkar" | "bekaa" | "baalbek-hermel" | "south" | "nabatieh";

export type ContentTable = "sites" | "articles" | "publications" | "projects";

export type Geometry =
  | { type: "Point"; coordinates: [number, number] }
  | { type: "LineString"; coordinates: [number, number][] }
  | { type: "Polygon"; coordinates: [number, number][][] };

export type MediaType = "photo" | "video" | "pdf" | "drawing" | "3d";

/** media table — one upload, shown on both language versions. */
export interface Media {
  id: string;
  url: string;
  type: MediaType;
  width: number | null;
  height: number | null;
  caption: L10n;
  credit: string;
}

/** A citation for a stated fact. */
export interface Source {
  label: string;
  url?: string;
}

export interface Site {
  id: string;
  /** Archive reference, e.g. NB-001 */
  um_id: string;
  slug: string;
  name: L10n;
  locality: L10n;
  type: SiteType;
  governorate: Governorate;
  /** Caza (district) key, matching the geoBoundaries shapeName */
  caza: string;
  periods: Period[];
  condition: Condition;
  geometry: Geometry | null;
  /** Point used for cards, labels and fly-to (point on surface of the geometry) */
  anchor: [number, number] | null;
  summary: L10n;
  history: L10n;
  architecture: L10n;
  documentation: L10n;
  condition_notes: L10n;
  sources: Source[];
  cover: Media | null;
  status: Status;
  updated_at: string;
}

export type ArticleCategory = "field-notes" | "architecture" | "history" | "community";

/** Article body: text blocks pair both languages so the reading spread stays aligned. */
export type Block = { type: "p" | "h2" | "quote"; en: string; ar: string } | { type: "image"; media_id: string };

export interface Article {
  id: string;
  slug: string;
  title: L10n;
  excerpt: L10n;
  author: L10n;
  /** "" when the article has no category */
  category: ArticleCategory | "";
  cover: Media | null;
  body: Block[];
  published_at: string | null;
  status: Status;
  updated_at: string;
  /** Optional tag on the public map */
  location: Geometry | null;
  keywords: string[];
}

export interface Publication {
  id: string;
  slug: string;
  title: L10n;
  subtitle: L10n;
  authors: L10n;
  abstract: L10n;
  kind: L10n;
  language: L10n;
  pages: number | null;
  /** Uploaded cover image; when absent a typographic cover is generated */
  cover: Media | null;
  tone: "ink" | "olive" | "rust" | "sand";
  pdf: Media | null;
  published_at: string | null;
  status: Status;
  updated_at: string;
  /** Optional tag on the public map */
  location: Geometry | null;
  keywords: string[];
}

export interface TeamMember {
  name: L10n;
  role: L10n;
}

export interface Project {
  id: string;
  slug: string;
  title: L10n;
  location_text: L10n;
  summary: L10n;
  context: L10n;
  concept: L10n;
  phase: L10n;
  years: string;
  team: TeamMember[];
  cover: Media | null;
  status: Status;
  updated_at: string;
  /** Optional tag on the public map */
  location: Geometry | null;
  keywords: string[];
}

/** related_links junction table — every cross-content connection is one row. */
export interface RelatedLink {
  source_table: ContentTable;
  source_id: string;
  target_table: ContentTable;
  target_id: string;
}


/* ---------- Map reference layers (not part of the archive itself) ---------- */

export type PoiCategory = "museum" | "heritage" | "religious" | "university" | "hospital" | "culture" | "landmark" | "nature";
