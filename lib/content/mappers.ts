import type { Article, ArticleCategory, Condition, Geometry, Governorate, Media, Period, Project, Publication, Site, SiteType } from "@/types/content";
import type { ArticleRow, MediaRow, ProjectRow, PublicationRow, SiteViewRow } from "@/types/database.types";

/** Row → domain mapping. The only place that knows about `_en` / `_ar` columns. */

type MediaIndex = Map<string, Media>;

export const l10n = (row: object, field: string) => {
  const r = row as Record<string, unknown>;
  return { en: String(r[`${field}_en`] ?? ""), ar: String(r[`${field}_ar`] ?? "") };
};

export function toMedia(r: MediaRow): Media {
  return { id: r.id, url: r.file_url, type: r.file_type, width: r.width, height: r.height, caption: l10n(r, "caption"), credit: r.credit };
}

const media = (idx: MediaIndex, id: string | null) => (id ? (idx.get(id) ?? null) : null);

const geometry = (g: GeoJSON.Geometry | null | undefined): Geometry | null =>
  g && (g.type === "Point" || g.type === "LineString" || g.type === "Polygon") ? (g as Geometry) : null;

export function toSite(r: SiteViewRow, idx: MediaIndex): Site {
  const g = r.geojson as Geometry | null;
  return {
    id: r.id,
    um_id: r.urban_makhzan_id,
    slug: r.slug,
    name: l10n(r, "name"),
    locality: l10n(r, "locality"),
    type: r.type as SiteType,
    governorate: r.governorate as Governorate,
    caza: r.caza,
    periods: (r.periods ?? []) as Period[],
    condition: r.condition as Condition,
    geometry: g && ["Point", "LineString", "Polygon"].includes(g.type) ? g : null,
    anchor: r.anchor ? (r.anchor.coordinates as [number, number]) : null,
    summary: l10n(r, "summary"),
    history: l10n(r, "history"),
    architecture: l10n(r, "architecture"),
    documentation: l10n(r, "documentation"),
    condition_notes: l10n(r, "condition_notes"),
    sources: Array.isArray(r.sources) ? r.sources : [],
    cover: media(idx, r.cover_media_id),
    status: r.status,
    updated_at: r.updated_at,
  };
}

export function toArticle(r: ArticleRow, idx: MediaIndex): Article {
  return {
    id: r.id,
    slug: r.slug,
    title: l10n(r, "title"),
    excerpt: l10n(r, "excerpt"),
    author: l10n(r, "author"),
    // Categories that no longer exist (e.g. the former "essay") show as no category.
    category: (["field-notes", "architecture", "history", "community"] as const).includes(r.category as ArticleCategory) ? (r.category as ArticleCategory) : "",
    cover: media(idx, r.cover_media_id),
    body: Array.isArray(r.body) ? r.body : [],
    location: geometry(r.map_location),
    keywords: Array.isArray(r.keywords) ? r.keywords : [],
    published_at: r.published_at,
    status: r.status,
    updated_at: r.updated_at,
  };
}

export function toPublication(r: PublicationRow, idx: MediaIndex): Publication {
  return {
    id: r.id,
    slug: r.slug,
    title: l10n(r, "title"),
    subtitle: l10n(r, "subtitle"),
    authors: l10n(r, "authors"),
    abstract: l10n(r, "abstract"),
    kind: l10n(r, "kind"),
    language: l10n(r, "language"),
    pages: r.pages,
    cover: media(idx, r.cover_media_id),
    tone: (["ink", "olive", "rust", "sand"].includes(r.tone) ? r.tone : "ink") as Publication["tone"],
    pdf: media(idx, r.pdf_file_id),
    location: geometry(r.map_location),
    keywords: Array.isArray(r.keywords) ? r.keywords : [],
    published_at: r.published_at,
    status: r.status,
    updated_at: r.updated_at,
  };
}

export function toProject(r: ProjectRow, idx: MediaIndex): Project {
  return {
    id: r.id,
    slug: r.slug,
    title: l10n(r, "title"),
    location_text: l10n(r, "location_text"),
    summary: l10n(r, "summary"),
    context: l10n(r, "context"),
    concept: l10n(r, "concept"),
    phase: l10n(r, "phase"),
    years: r.years,
    team: (Array.isArray(r.team) ? r.team : []).map((m) => ({ name: { en: m.name_en ?? "", ar: m.name_ar ?? "" }, role: { en: m.role_en ?? "", ar: m.role_ar ?? "" } })),
    cover: media(idx, r.cover_media_id),
    location: geometry(r.map_location),
    keywords: Array.isArray(r.keywords) ? r.keywords : [],
    status: r.status,
    updated_at: r.updated_at,
  };
}
