/** Pure map helpers, usable on the server and in the browser (admin preview). */
import type { Article, Geometry, Locale, Project, Publication, Site } from "@/types/content";
import { cazas } from "@/lib/content/geography";
import { tr } from "@/lib/i18n";
import type { MapSite, MapTag } from "./types";

/** A label point for any geometry: the point itself, the middle of a line, the centre of an area. */
export function anchorOf(g: Geometry): [number, number] {
  if (g.type === "Point") return g.coordinates;
  if (g.type === "LineString") return g.coordinates[Math.floor(g.coordinates.length / 2)];
  const ring = g.coordinates[0].slice(0, -1);
  return [ring.reduce((a, p) => a + p[0], 0) / ring.length, ring.reduce((a, p) => a + p[1], 0) / ring.length];
}

export function toMapTag(kind: MapTag["kind"], item: Article | Publication | Project, locale: Locale): MapTag | null {
  if (!item.location) return null;
  const other: Locale = locale === "en" ? "ar" : "en";
  const summary = "excerpt" in item ? item.excerpt : "abstract" in item ? (item.subtitle.en || item.subtitle.ar ? item.subtitle : item.abstract) : item.summary;
  return {
    id: item.id,
    kind,
    slug: item.slug,
    title: tr(item.title, locale),
    titleAlt: item.title[other],
    summary: tr(summary, locale).slice(0, 240),
    cover: item.cover?.url ?? null,
    geometry: item.location,
    anchor: anchorOf(item.location),
  };
}

export function toMapSite(s: Site, locale: Locale, counts?: MapSite["counts"]): MapSite | null {
  if (!s.geometry || !s.anchor) return null;
  const other: Locale = locale === "en" ? "ar" : "en";
  return {
    id: s.id,
    slug: s.slug,
    um_id: s.um_id,
    name: tr(s.name, locale),
    nameAlt: `${s.name[other]} ${s.locality[other]}`,
    locality: tr(s.locality, locale),
    caza: cazas[s.caza] ? tr(cazas[s.caza].name, locale) : s.caza,
    type: s.type,
    condition: s.condition,
    governorate: s.governorate,
    periods: s.periods,
    geometry: s.geometry,
    anchor: s.anchor,
    cover: s.cover?.url ?? null,
    summary: tr(s.summary, locale),
    counts: counts ?? { articles: 0, publications: 0, projects: 0 },
  };
}
