import type { Governorate, L10n } from "@/types/content";

/**
 * Reference geography for the map (not archive content).
 * Cities, towns and points of interest come from OpenStreetMap, see
 * scripts/fetch-osm-places.mjs → public/geo/*.geojson.
 */

/** Cazas (districts), keyed by the geoBoundaries ADM2 shapeName. */
export const cazas: Record<string, { name: L10n; governorate: Governorate }> = {
  Beirut: { name: { en: "Beirut", ar: "بيروت" }, governorate: "beirut" },
  Baabda: { name: { en: "Baabda", ar: "بعبدا" }, governorate: "mount-lebanon" },
  "El Metn": { name: { en: "Metn", ar: "المتن" }, governorate: "mount-lebanon" },
  Aley: { name: { en: "Aley", ar: "عاليه" }, governorate: "mount-lebanon" },
  Chouf: { name: { en: "Chouf", ar: "الشوف" }, governorate: "mount-lebanon" },
  Kesrouan: { name: { en: "Keserwan", ar: "كسروان" }, governorate: "mount-lebanon" },
  Jbail: { name: { en: "Byblos (Jbeil)", ar: "جبيل" }, governorate: "mount-lebanon" },
  Batroun: { name: { en: "Batroun", ar: "البترون" }, governorate: "north" },
  Koura: { name: { en: "Koura", ar: "الكورة" }, governorate: "north" },
  Tripoli: { name: { en: "Tripoli", ar: "طرابلس" }, governorate: "north" },
  Zgharta: { name: { en: "Zgharta", ar: "زغرتا" }, governorate: "north" },
  Bcharre: { name: { en: "Bsharri", ar: "بشري" }, governorate: "north" },
  "Minieh-Dinnieh": { name: { en: "Miniyeh-Danniyeh", ar: "المنية-الضنية" }, governorate: "north" },
  Akkar: { name: { en: "Akkar", ar: "عكار" }, governorate: "akkar" },
  Hermel: { name: { en: "Hermel", ar: "الهرمل" }, governorate: "baalbek-hermel" },
  Baalbek: { name: { en: "Baalbek", ar: "بعلبك" }, governorate: "baalbek-hermel" },
  Zahle: { name: { en: "Zahle", ar: "زحلة" }, governorate: "bekaa" },
  "West Bekaa": { name: { en: "West Bekaa", ar: "البقاع الغربي" }, governorate: "bekaa" },
  Rachaya: { name: { en: "Rashaya", ar: "راشيا" }, governorate: "bekaa" },
  Saida: { name: { en: "Sidon (Saida)", ar: "صيدا" }, governorate: "south" },
  Jezzine: { name: { en: "Jezzine", ar: "جزين" }, governorate: "south" },
  Sour: { name: { en: "Tyre (Sour)", ar: "صور" }, governorate: "south" },
  Nabatiye: { name: { en: "Nabatieh", ar: "النبطية" }, governorate: "nabatieh" },
  Marjaayoun: { name: { en: "Marjayoun", ar: "مرجعيون" }, governorate: "nabatieh" },
  Hasbaya: { name: { en: "Hasbaya", ar: "حاصبيا" }, governorate: "nabatieh" },
  "Bent Jbail": { name: { en: "Bint Jbeil", ar: "بنت جبيل" }, governorate: "nabatieh" },
};

/** Cartographic labels for seas, valleys and mountain regions (not present as points in OSM). */
export const regions: { name: L10n; coordinates: [number, number]; rank: 1 | 2 }[] = [
  { name: { en: "Mediterranean Sea", ar: "البحر الأبيض المتوسط" }, coordinates: [35.22, 33.95], rank: 1 },
  { name: { en: "Mount Lebanon", ar: "جبل لبنان" }, coordinates: [35.87, 34.07], rank: 1 },
  { name: { en: "Bekaa Valley", ar: "سهل البقاع" }, coordinates: [36.03, 33.93], rank: 1 },
  { name: { en: "Anti-Lebanon", ar: "السلسلة الشرقية" }, coordinates: [36.33, 33.78], rank: 2 },
  { name: { en: "Chouf", ar: "الشوف" }, coordinates: [35.63, 33.64], rank: 2 },
  { name: { en: "Akkar", ar: "عكار" }, coordinates: [36.16, 34.59], rank: 2 },
];
