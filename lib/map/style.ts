import type { ExpressionSpecification, LayerSpecification, StyleSpecification } from "maplibre-gl";
import type { Locale } from "@/types/content";

/**
 * Urban Makhzan base map style.
 *
 * Data: OpenStreetMap, served as vector tiles by OpenFreeMap (free, no API key,
 * no usage limits, OpenMapTiles schema). The style itself is ours, so the map
 * matches the site palette instead of a generic street map.
 *
 * Layers carry metadata { "um:group": "base" | "detail" }. "detail" layers are
 * revealed by the "Places & details" toggle.
 */

export const OPENFREEMAP_TILES = "https://tiles.openfreemap.org/planet";
export const GLYPHS = "https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf";
export const SPRITE = "https://tiles.openfreemap.org/sprites/ofm_f384/ofm";

/** Lebanon framing */
export const LEBANON_BOUNDS: [[number, number], [number, number]] = [
  [35.1, 33.05],
  [36.63, 34.7],
];
export const MAX_BOUNDS: [[number, number], [number, number]] = [
  [34.2, 32.55],
  [37.5, 35.25],
];

export const palette = {
  land: "#efebe2",
  landDim: "#e7e2d6",
  residential: "#e6e0d3",
  wood: "#dfe0cd",
  park: "#dbdec8",
  water: "#c6d0cf",
  waterLine: "#b5c2c1",
  roadMajor: "#d6c9a9",
  roadMajorCasing: "#c9bb98",
  roadMinor: "#f7f4ee",
  roadMinorCasing: "#ddd6c8",
  building: "#ddd6c9",
  buildingLine: "#cfc7b8",
  boundary: "#7c7769",
  label: "#3d3f40",
  labelSoft: "#6b685f",
  halo: "#f3f0e9",
};

/** Localised OSM name expression */
export function nameExpr(locale: Locale): ExpressionSpecification {
  return locale === "ar"
    ? ["coalesce", ["get", "name:ar"], ["get", "name"]]
    : ["coalesce", ["get", "name:en"], ["get", "name_en"], ["get", "name:latin"], ["get", "name"]];
}

const base = { "um:group": "base" };
const detail = { "um:group": "detail" };

export function buildStyle(locale: Locale): StyleSpecification {
  const name = nameExpr(locale);
  const font = ["Noto Sans Regular"];
  const fontItalic = ["Noto Sans Italic"];

  const layers: LayerSpecification[] = [
    { id: "background", type: "background", paint: { "background-color": palette.land }, metadata: base },
    {
      id: "landcover-wood",
      type: "fill",
      source: "osm",
      "source-layer": "landcover",
      filter: ["match", ["get", "class"], ["wood", "forest"], true, false],
      paint: { "fill-color": palette.wood, "fill-opacity": ["interpolate", ["linear"], ["zoom"], 6, 0.5, 12, 0.8] },
      metadata: base,
    },
    {
      id: "landuse-residential",
      type: "fill",
      source: "osm",
      "source-layer": "landuse",
      filter: ["match", ["get", "class"], ["residential", "suburb", "neighbourhood", "commercial", "retail"], true, false],
      paint: { "fill-color": palette.residential, "fill-opacity": ["interpolate", ["linear"], ["zoom"], 8, 0.6, 13, 1] },
      metadata: base,
    },
    {
      id: "park",
      type: "fill",
      source: "osm",
      "source-layer": "park",
      paint: { "fill-color": palette.park, "fill-opacity": 0.7 },
      metadata: base,
    },
    {
      id: "waterway",
      type: "line",
      source: "osm",
      "source-layer": "waterway",
      filter: ["!=", ["get", "intermittent"], 1],
      paint: { "line-color": palette.waterLine, "line-width": ["interpolate", ["linear"], ["zoom"], 8, 0.5, 14, 2] },
      metadata: base,
    },
    {
      id: "water",
      type: "fill",
      source: "osm",
      "source-layer": "water",
      paint: { "fill-color": palette.water },
      metadata: base,
    },
    {
      id: "building",
      type: "fill",
      source: "osm",
      "source-layer": "building",
      minzoom: 13,
      paint: {
        "fill-color": palette.building,
        "fill-outline-color": palette.buildingLine,
        "fill-opacity": ["interpolate", ["linear"], ["zoom"], 13, 0, 14.5, 1],
      },
      metadata: base,
    },
    // Roads — minor roads only in detail mode
    {
      id: "road-minor-casing",
      type: "line",
      source: "osm",
      "source-layer": "transportation",
      minzoom: 12,
      filter: ["match", ["get", "class"], ["minor", "service", "tertiary"], true, false],
      layout: { "line-cap": "round", "line-join": "round" },
      paint: { "line-color": palette.roadMinorCasing, "line-width": ["interpolate", ["exponential", 1.5], ["zoom"], 12, 1, 18, 16] },
      metadata: detail,
    },
    {
      id: "road-minor",
      type: "line",
      source: "osm",
      "source-layer": "transportation",
      minzoom: 12,
      filter: ["match", ["get", "class"], ["minor", "service", "tertiary"], true, false],
      layout: { "line-cap": "round", "line-join": "round" },
      paint: { "line-color": palette.roadMinor, "line-width": ["interpolate", ["exponential", 1.5], ["zoom"], 12, 0.5, 18, 13] },
      metadata: detail,
    },
    {
      id: "road-secondary",
      type: "line",
      source: "osm",
      "source-layer": "transportation",
      minzoom: 9,
      filter: ["match", ["get", "class"], ["secondary"], true, false],
      layout: { "line-cap": "round", "line-join": "round" },
      paint: { "line-color": palette.roadMajor, "line-opacity": 0.7, "line-width": ["interpolate", ["exponential", 1.5], ["zoom"], 9, 0.4, 18, 14] },
      metadata: base,
    },
    {
      id: "road-major",
      type: "line",
      source: "osm",
      "source-layer": "transportation",
      filter: ["match", ["get", "class"], ["motorway", "trunk", "primary"], true, false],
      layout: { "line-cap": "round", "line-join": "round" },
      paint: { "line-color": palette.roadMajor, "line-width": ["interpolate", ["exponential", 1.5], ["zoom"], 6, 0.5, 10, 1.4, 18, 20] },
      metadata: base,
    },
    {
      id: "railway",
      type: "line",
      source: "osm",
      "source-layer": "transportation",
      minzoom: 11,
      filter: ["==", ["get", "class"], "rail"],
      paint: { "line-color": "#b3aa98", "line-width": 1, "line-dasharray": [3, 2] },
      metadata: detail,
    },
    {
      id: "boundary-country",
      type: "line",
      source: "osm",
      "source-layer": "boundary",
      filter: ["all", ["==", ["get", "admin_level"], 2], ["!=", ["get", "maritime"], 1]],
      paint: { "line-color": palette.boundary, "line-width": 1, "line-dasharray": [4, 2], "line-opacity": 0.6 },
      metadata: base,
    },
    // Labels
    {
      id: "water-label",
      type: "symbol",
      source: "osm",
      "source-layer": "water_name",
      filter: ["==", ["geometry-type"], "Point"],
      minzoom: 9,
      layout: { "text-field": name, "text-font": fontItalic, "text-size": 12 },
      paint: { "text-color": "#6f8584", "text-halo-color": palette.halo, "text-halo-width": 1 },
      metadata: detail,
    },
    {
      id: "road-label",
      type: "symbol",
      source: "osm",
      "source-layer": "transportation_name",
      minzoom: 13,
      layout: {
        "symbol-placement": "line",
        "text-field": name,
        "text-font": font,
        "text-size": ["interpolate", ["linear"], ["zoom"], 13, 10, 17, 13],
        "text-max-angle": 30,
      },
      paint: { "text-color": palette.labelSoft, "text-halo-color": palette.halo, "text-halo-width": 1.5 },
      metadata: detail,
    },
    {
      id: "place-village",
      type: "symbol",
      source: "osm",
      "source-layer": "place",
      minzoom: 10,
      filter: ["match", ["get", "class"], ["village", "suburb", "neighbourhood", "quarter", "hamlet"], true, false],
      layout: {
        "text-field": name,
        "text-font": font,
        "text-size": ["interpolate", ["linear"], ["zoom"], 10, 10.5, 15, 13],
        "text-max-width": 8,
      },
      paint: { "text-color": palette.labelSoft, "text-halo-color": palette.halo, "text-halo-width": 1.5 },
      metadata: detail,
    },
    {
      id: "place-town",
      type: "symbol",
      source: "osm",
      "source-layer": "place",
      minzoom: 9,
      filter: ["match", ["get", "class"], ["town", "city"], true, false],
      layout: { "text-field": name, "text-font": font, "text-size": ["interpolate", ["linear"], ["zoom"], 9, 11, 14, 15], "text-max-width": 8 },
      paint: { "text-color": palette.label, "text-halo-color": palette.halo, "text-halo-width": 1.5 },
      metadata: detail,
    },
    // OpenStreetMap points of interest (shops, hospitals, schools, museums…) when zoomed in
    {
      id: "osm-poi",
      type: "symbol",
      source: "osm",
      "source-layer": "poi",
      minzoom: 14,
      filter: ["all", ["==", ["geometry-type"], "Point"], ["<", ["get", "rank"], 20]],
      layout: {
        "icon-image": ["get", "class"],
        "icon-size": 0.85,
        "text-field": name,
        "text-font": fontItalic,
        "text-size": 11,
        "text-anchor": "top",
        "text-offset": [0, 0.9],
        "text-max-width": 8,
        "text-optional": true,
      },
      paint: { "text-color": palette.labelSoft, "text-halo-color": palette.halo, "text-halo-width": 1.2, "icon-opacity": 0.8 },
      metadata: detail,
    },
  ];

  return {
    version: 8,
    name: "Urban Makhzan",
    glyphs: GLYPHS,
    sprite: SPRITE,
    transition: { duration: 450, delay: 0 },
    sources: {
      osm: {
        type: "vector",
        url: OPENFREEMAP_TILES,
        attribution:
          '<a href="https://openfreemap.org" target="_blank">OpenFreeMap</a> <a href="https://www.openmaptiles.org/" target="_blank">© OpenMapTiles</a> Data from <a href="https://www.openstreetmap.org/copyright" target="_blank">OpenStreetMap</a>',
      },
    },
    layers,
  };
}
