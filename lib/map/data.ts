import type { Locale } from "@/types/content";
import { getArticles, getProjects, getPublications, getSiteRelationCounts, getSites } from "@/lib/content/repository";
import { anchorOf, toMapSite, toMapTag } from "./data-client";
import type { MapSite, MapTag } from "./types";

export { anchorOf, toMapSite, toMapTag };

/** Localised map payload, built on the server. Sites without geometry are not mapped. */
export async function getMapData(locale: Locale): Promise<{ sites: MapSite[]; tags: MapTag[] }> {
  const [sites, counts, articles, publications, projects] = await Promise.all([getSites(), getSiteRelationCounts(), getArticles(), getPublications(), getProjects()]);
  const tags = [
    ...articles.map((a) => toMapTag("articles", a, locale)),
    ...publications.map((p) => toMapTag("publications", p, locale)),
    ...projects.map((p) => toMapTag("projects", p, locale)),
  ].filter((t): t is MapTag => t !== null);
  return { sites: sites.map((s) => toMapSite(s, locale, counts[s.id])).filter((s): s is MapSite => s !== null), tags };
}
