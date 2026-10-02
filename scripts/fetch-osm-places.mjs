/**
 * Builds the map's reference layers from OpenStreetMap (Overpass API):
 *   public/geo/pois.geojson    notable places shown by "Places & details"
 *   public/geo/cities.geojson  every city, town, village and neighbourhood, ranked for progressive labelling
 * Only features inside Lebanon are kept. Run: node scripts/fetch-osm-places.mjs
 */
import fs from "node:fs";

const ENDPOINTS = ["https://overpass-api.de/api/interpreter", "https://overpass.kumi.systems/api/interpreter", "https://overpass.private.coffee/api/interpreter"];
const AREA = 'area["ISO3166-1"="LB"][admin_level=2]->.lb;';

async function overpass(body) {
  let lastError;
  for (let attempt = 0; attempt < 6; attempt++) {
    try {
      return await query(ENDPOINTS[attempt % ENDPOINTS.length], body);
    } catch (e) {
      lastError = e;
      console.warn(String(e.message).slice(0, 80), "— retrying");
      await new Promise((r) => setTimeout(r, 4000));
    }
  }
  throw lastError;
}

async function query(endpoint, body) {
  const res = await fetch(endpoint, { method: "POST", body: "data=" + encodeURIComponent(`[out:json][timeout:180];${AREA}${body}`), headers: { "Content-Type": "application/x-www-form-urlencoded", "User-Agent": "UrbanMakhzan/0.1" } });
  if (!res.ok) throw new Error(`Overpass ${res.status} at ${endpoint}`);
  return (await res.json()).elements;
}

const coords = (e) => (e.type === "node" ? [e.lon, e.lat] : [e.center.lon, e.center.lat]);
const round = (n) => Math.round(n * 1e5) / 1e5;

// Notable places only: those linked to Wikidata, so the layer stays readable at country scale.
const poiQuery = `(
  nwr["amenity"="hospital"]["wikidata"](area.lb);
  nwr["tourism"="museum"]["wikidata"](area.lb);
  nwr["amenity"="university"]["wikidata"](area.lb);
  nwr["amenity"="place_of_worship"]["wikidata"](area.lb);
  nwr["historic"~"^(castle|archaeological_site|monument|fort|ruins)$"]["wikidata"](area.lb);
  nwr["amenity"~"^(theatre|arts_centre)$"]["wikidata"](area.lb);
  nwr["natural"~"^(cave_entrance|waterfall)$"]["wikidata"](area.lb);
  nwr["leisure"="nature_reserve"]["wikidata"](area.lb);
);
out center tags;`;

function category(t) {
  if (t.amenity === "hospital") return "hospital";
  if (t.tourism === "museum") return "museum";
  if (t.amenity === "university") return "university";
  if (t.amenity === "place_of_worship") return "religious";
  if (t.historic) return "heritage";
  if (t.amenity === "theatre" || t.amenity === "arts_centre") return "culture";
  if (t.natural || t.leisure === "nature_reserve") return "nature";
  return "landmark";
}

const pois = (await overpass(poiQuery))
  .filter((e) => e.tags?.name)
  .map((e) => ({
    type: "Feature",
    geometry: { type: "Point", coordinates: coords(e).map(round) },
    properties: {
      id: `${e.type}/${e.id}`,
      category: category(e.tags),
      name_en: e.tags["name:en"] || e.tags["name:fr"] || e.tags.name,
      name_ar: e.tags["name:ar"] || e.tags.name,
    },
  }));

// Every populated place. Rank drives the zoom level at which a label appears:
// 1 cities, 2 towns, 3 villages, 4 neighbourhoods/hamlets.
const placeRank = { city: 1, town: 2, village: 3, suburb: 4, neighbourhood: 4, quarter: 4, hamlet: 4 };
const places = (await overpass(`(node["place"~"^(city|town|village|suburb|neighbourhood|quarter|hamlet)$"](area.lb););out body;`))
  .filter((e) => e.tags?.name)
  .map((e) => {
    const pop = parseInt(String(e.tags.population || "0").replace(/D/g, ""), 10) || 0;
    let rank = placeRank[e.tags.place] ?? 4;
    if (rank === 3 && pop >= 20000) rank = 2;
    return {
      type: "Feature",
      geometry: { type: "Point", coordinates: [round(e.lon), round(e.lat)] },
      properties: { name_en: e.tags["name:en"] || e.tags["name:fr"] || e.tags["name:latin"] || e.tags.name, name_ar: e.tags["name:ar"] || e.tags.name, rank, place: e.tags.place, population: pop },
    };
  })
  // Larger places first so they win label collisions.
  .sort((a, b) => a.properties.rank - b.properties.rank || b.properties.population - a.properties.population);

const missing = [...pois, ...places].filter((f) => f.geometry.coordinates.some((c) => typeof c !== "number" || Number.isNaN(c)));
if (missing.length) throw new Error(`${missing.length} features have no coordinates — check the Overpass "out" statements`);

fs.writeFileSync("public/geo/pois.geojson", JSON.stringify({ type: "FeatureCollection", features: pois }));
fs.writeFileSync("public/geo/cities.geojson", JSON.stringify({ type: "FeatureCollection", features: places }));
const byCat = pois.reduce((a, f) => ((a[f.properties.category] = (a[f.properties.category] || 0) + 1), a), {});
console.log("pois", pois.length, byCat, "places", places.length, places.reduce((a, f) => ((a[f.properties.rank] = (a[f.properties.rank] || 0) + 1), a), {}));
