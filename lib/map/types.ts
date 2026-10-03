import type { Condition, Geometry, Governorate, Period, SiteType } from "@/types/content";

/** Lean, already-localised site records sent to the browser for the map. */
export type MapSite = {
  id: string;
  slug: string;
  um_id: string;
  name: string;
  /** Name in the other language, for bilingual search */
  nameAlt: string;
  locality: string;
  caza: string;
  type: SiteType;
  condition: Condition;
  governorate: Governorate;
  periods: Period[];
  geometry: Geometry;
  anchor: [number, number];
  cover: string | null;
  summary: string;
  counts: { articles: number; publications: number; projects: number };
};

/** An article, publication or project tagged on the map. */
export type MapTag = {
  id: string;
  kind: "articles" | "publications" | "projects";
  slug: string;
  title: string;
  /** Title in the other language, for bilingual search */
  titleAlt: string;
  summary: string;
  cover: string | null;
  geometry: Geometry;
  anchor: [number, number];
};
