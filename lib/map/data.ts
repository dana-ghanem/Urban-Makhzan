import type { Locale, Site } from "@/types/content";
import { cazas } from "@/lib/content/geography";
import { getSiteRelationCounts, getSites } from "@/lib/content/repository";
import { tr } from "@/lib/i18n";
import type { MapSite } from "./types";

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

/** Localised map payload, built on the server. Sites without geometry are not mapped. */
export async function getMapData(locale: Locale): Promise<MapSite[]> {
  const [sites, counts] = await Promise.all([getSites(), getSiteRelationCounts()]);
  return sites.map((s) => toMapSite(s, locale, counts[s.id])).filter((s): s is MapSite => s !== null);
}
