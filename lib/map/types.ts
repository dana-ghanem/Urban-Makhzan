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
