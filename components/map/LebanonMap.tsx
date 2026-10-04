"use client";

import "maplibre-gl/dist/maplibre-gl.css";
import { useEffect, useRef, useState } from "react";
import type { FilterSpecification, GeoJSONSource, LngLatBoundsLike, Map as MLMap, MapGeoJSONFeature, PaddingOptions, Popup } from "maplibre-gl";
import type { Locale, PoiCategory } from "@/types/content";
import type { MapSite, MapTag } from "@/lib/map/types";
import { regions } from "@/lib/content/geography";
import { buildStyle, LEBANON_BOUNDS, MAX_BOUNDS, palette } from "@/lib/map/style";
import { poiCategories, poiSvg, svgToImage } from "@/lib/map/icons";
import { conditionColor } from "@/components/ui/ConditionBadge";
import { cn } from "@/lib/utils";

export type MapController = {
  resetView: () => void;
  focusSite: (id: string) => void;
  zoomIn: () => void;
  zoomOut: () => void;
};

type Props = {
  locale: Locale;
  sites: MapSite[];
  /** Articles, publications and projects tagged on the map */
  tags?: MapTag[];
  tagLabels?: Record<MapTag["kind"], string>;
  /** Only these site ids are shown (filters). Undefined = all. */
  visibleIds?: string[];
  selectedId?: string | null;
  onSelect?: (id: string | null) => void;
  /** "Places & details" mode */
  details?: boolean;
  variant?: "explorer" | "preview" | "mini";
  /** Fit the map to this site on load (mini maps) */
  focusId?: string;
  /** Extra padding when centring the selected site (e.g. space for an info card) */
  selectPadding?: Partial<PaddingOptions>;
  /** Padding when framing Lebanon (e.g. space under floating controls) */
  framePadding?: Partial<PaddingOptions>;
  controllerRef?: React.RefObject<MapController | null>;
  poiLabels?: Record<PoiCategory, string>;
  /** Open zoomed on this point with a pin (from search: a town or landmark) */
  initialAt?: { lon: number; lat: number; zoom: number };
  className?: string;
};

const DETAIL_PROPS: Record<string, string[]> = {
  fill: ["fill-opacity"],
  line: ["line-opacity"],
  symbol: ["text-opacity", "icon-opacity"],
  circle: ["circle-opacity", "circle-stroke-opacity"],
};

const cooperativeText = {
  en: {
    "CooperativeGesturesHandler.WindowsHelpText": "Use Ctrl + scroll to zoom the map",
    "CooperativeGesturesHandler.MacHelpText": "Use ⌘ + scroll to zoom the map",
    "CooperativeGesturesHandler.MobileHelpText": "Use two fingers to move the map",
  },
  ar: {
    "CooperativeGesturesHandler.WindowsHelpText": "استخدم Ctrl مع التمرير لتكبير الخريطة",
    "CooperativeGesturesHandler.MacHelpText": "استخدم ⌘ مع التمرير لتكبير الخريطة",
    "CooperativeGesturesHandler.MobileHelpText": "استخدم إصبعين لتحريك الخريطة",
  },
};

const NO_TAGS: MapTag[] = [];

/** Sites and tags in one shape, for drawing and lookups. */
type Item = { id: string; geometry: MapSite["geometry"]; anchor: [number, number]; name: string; sub: string; color: string; tag: boolean };

function toItems(sites: MapSite[], tags: MapTag[], tagLabels?: Record<MapTag["kind"], string>): Item[] {
  return [
    ...sites.map((s) => ({ id: s.id, geometry: s.geometry, anchor: s.anchor, name: s.name, sub: `${s.locality} · ${s.um_id}`, color: conditionColor[s.condition], tag: false })),
    ...tags.map((t) => ({ id: t.id, geometry: t.geometry, anchor: t.anchor, name: t.title, sub: tagLabels?.[t.kind] ?? "", color: "#1e2124", tag: true })),
  ];
}

function siteBounds(site: Item): LngLatBoundsLike {
  const g = site.geometry;
  const pts = g.type === "Point" ? [g.coordinates] : g.type === "LineString" ? g.coordinates : g.coordinates[0];
  const lngs = pts.map((p) => p[0]);
  const lats = pts.map((p) => p[1]);
  return [
    [Math.min(...lngs), Math.min(...lats)],
    [Math.max(...lngs), Math.max(...lats)],
  ];
}

export default function LebanonMap({
  locale,
  sites,
  tags = NO_TAGS,
  tagLabels,
  visibleIds,
  selectedId = null,
  onSelect,
  details = false,
  variant = "explorer",
  focusId,
  selectPadding,
  framePadding,
  controllerRef,
  poiLabels,
  initialAt,
  className,
}: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MLMap | null>(null);
  const [ready, setReady] = useState(false);

  // Keep the latest props reachable from map event handlers without re-creating the map.
  const items = toItems(sites, tags, tagLabels);
  const latest = useRef({ items, onSelect, selectPadding, framePadding, variant, poiLabels });
  useEffect(() => {
    latest.current = { items, onSelect, selectPadding, framePadding, variant, poiLabels };
  });

  /* ---------- Create the map once ---------- */
  useEffect(() => {
    let cancelled = false;
    let map: MLMap | undefined;
    let hoverPopup: Popup | undefined;
    let poiPopup: Popup | undefined;
    let resizeObserver: ResizeObserver | undefined;

    (async () => {
      const mod = await import("maplibre-gl");
      const maplibregl = (mod as unknown as { default?: typeof mod }).default ?? mod;
      if (cancelled || !containerRef.current) return;

      // Arabic shaping for map labels (served locally, loaded only when needed).
      if (maplibregl.getRTLTextPluginStatus() === "unavailable") {
        maplibregl.setRTLTextPlugin("/vendor/mapbox-gl-rtl-text.js", true).catch(() => {});
      }

      const { variant: v, framePadding: fp } = latest.current;
      map = new maplibregl.Map({
        container: containerRef.current,
        style: buildStyle(locale),
        bounds: LEBANON_BOUNDS,
        fitBoundsOptions: { padding: { top: 24, bottom: 24, left: 24, right: 24, ...fp } },
        maxBounds: MAX_BOUNDS,
        minZoom: 6.5,
        maxZoom: 18,
        dragRotate: false,
        pitchWithRotate: false,
        touchPitch: false,
        cooperativeGestures: v !== "explorer",
        attributionControl: { compact: true },
        locale: cooperativeText[locale],
      });
      map.touchZoomRotate.disableRotation();
      mapRef.current = map;
      // Keep the map filling its frame when the layout around it changes size.
      resizeObserver = new ResizeObserver(() => map?.resize());
      resizeObserver.observe(containerRef.current);
      if (process.env.NODE_ENV !== "production") (window as unknown as { __umMap?: MLMap }).__umMap = map;
      if (v !== "mini") map.addControl(new maplibregl.ScaleControl({ maxWidth: 90, unit: "metric" }), locale === "ar" ? "bottom-right" : "bottom-left");

      const m = map;
      m.on("load", async () => {
        if (cancelled) return;
        const { items: allItems } = latest.current;

        // Lebanon focus: dim everything outside the border, outline the country, draw cazas.
        m.addSource("mask", { type: "geojson", data: "/geo/lebanon-mask.geojson" });
        m.addSource("outline", { type: "geojson", data: "/geo/lebanon-outline.geojson" });
        m.addSource("cazas", { type: "geojson", data: "/geo/caza-lines.geojson" });
        m.addLayer({ id: "mask", type: "fill", source: "mask", paint: { "fill-color": palette.halo, "fill-opacity": 0.62 } });
        m.addLayer({ id: "cazas", type: "line", source: "cazas", minzoom: 8, paint: { "line-color": "#a9a291", "line-width": 0.7, "line-dasharray": [3, 3], "line-opacity": 0.8 } });
        m.addLayer({ id: "outline", type: "line", source: "outline", paint: { "line-color": "#34383b", "line-width": ["interpolate", ["linear"], ["zoom"], 7, 1, 12, 2] } });

        // Archive geometries
        m.addSource("um-shapes", { type: "geojson", promoteId: "id", data: shapesData(allItems) });
        m.addSource("um-anchors", { type: "geojson", promoteId: "id", data: anchorsData(allItems) });

        const selected: ["boolean", ["feature-state", string], boolean] = ["boolean", ["feature-state", "selected"], false];
        const hovered: ["boolean", ["feature-state", string], boolean] = ["boolean", ["feature-state", "hover"], false];

        m.addLayer({
          id: "um-polygons",
          type: "fill",
          source: "um-shapes",
          filter: ["==", ["geometry-type"], "Polygon"],
          paint: { "fill-color": ["get", "color"], "fill-opacity": ["case", selected, 0.32, hovered, 0.26, 0.16] },
        });
        m.addLayer({
          id: "um-polygons-line",
          type: "line",
          source: "um-shapes",
          filter: ["==", ["geometry-type"], "Polygon"],
          paint: { "line-color": ["get", "color"], "line-width": ["case", selected, 2.5, 1.4], "line-dasharray": [2, 1] },
        });
        m.addLayer({
          id: "um-lines-casing",
          type: "line",
          source: "um-shapes",
          filter: ["==", ["geometry-type"], "LineString"],
          layout: { "line-cap": "round", "line-join": "round" },
          paint: { "line-color": palette.halo, "line-width": ["interpolate", ["linear"], ["zoom"], 8, 4, 16, 10] },
        });
        m.addLayer({
          id: "um-lines",
          type: "line",
          source: "um-shapes",
          filter: ["==", ["geometry-type"], "LineString"],
          layout: { "line-cap": "round", "line-join": "round" },
          paint: { "line-color": ["get", "color"], "line-width": ["interpolate", ["linear"], ["zoom"], 8, ["case", selected, 3.5, 2], 16, ["case", selected, 7, 5]] },
        });

        // Reference places (detail mode)
        await Promise.all(
          poiCategories.map(async (c) => {
            if (!m.hasImage(`poi-${c}`)) m.addImage(`poi-${c}`, await svgToImage(poiSvg(c)), { pixelRatio: 2 });
          }),
        );
        if (cancelled) return;
        m.addSource("pois", {
          type: "geojson",
          // Notable places from OpenStreetMap (scripts/fetch-osm-places.mjs)
          data: "/geo/pois.geojson",
        });
        const nameProp = locale === "ar" ? "name_ar" : "name_en";
        m.addLayer({
          id: "pois",
          type: "symbol",
          source: "pois",
          metadata: { "um:group": "detail" },
          layout: {
            "icon-image": ["concat", "poi-", ["get", "category"]],
            "icon-size": ["interpolate", ["linear"], ["zoom"], 7, 0.75, 12, 1],
            "icon-allow-overlap": true,
            "text-field": ["step", ["zoom"], "", 9.5, ["get", nameProp]],
            "text-font": ["Noto Sans Italic"],
            "text-size": 11,
            "text-anchor": "left",
            "text-offset": [1.1, 0],
            "text-max-width": 9,
            "text-optional": true,
          },
          paint: { "text-color": "#5b5850", "text-halo-color": palette.halo, "text-halo-width": 1.4 },
        });

        // Cities and towns from OpenStreetMap, ranked by population; region labels are cartographic.
        m.addSource("cities", { type: "geojson", data: "/geo/cities.geojson" });
        m.addSource("regions", {
          type: "geojson",
          data: {
            type: "FeatureCollection",
            features: regions.map((r) => ({ type: "Feature", geometry: { type: "Point", coordinates: r.coordinates }, properties: { name: r.name[locale], rank: r.rank, water: Boolean(r.water) } })),
          },
        });
        const latin = locale === "en";
        // City dots appear together with their labels (same zoom thresholds).
        for (const [rank, minzoom] of [
          [1, 0],
          [2, 8],
          [3, 9.6],
          [4, 12],
        ] as const) {
          m.addLayer({
            id: `city-dots-${rank}`,
            type: "circle",
            source: "cities",
            minzoom,
            filter: ["==", ["get", "rank"], rank],
            paint: {
              "circle-radius": rank === 1 ? 3 : rank === 2 ? 2.4 : 1.8,
              "circle-color": "#34383b",
              "circle-opacity": ["interpolate", ["linear"], ["zoom"], 11, 1, 12.5, 0],
            },
          });
        }
        for (const [rank, minzoom] of [
          [4, 12],
          [3, 9.6],
          [2, 8],
          [1, 0],
        ] as const) {
          m.addLayer({
            id: `city-labels-${rank}`,
            type: "symbol",
            source: "cities",
            minzoom,
            filter: ["==", ["get", "rank"], rank],
            layout: {
              "text-field": ["get", nameProp],
              "text-font": [rank === 1 ? "Noto Sans Bold" : "Noto Sans Regular"],
              "text-size": ["interpolate", ["linear"], ["zoom"], 7, rank === 1 ? 13 : rank === 2 ? 11.5 : 10.5, 13, rank === 1 ? 18 : rank === 2 ? 15 : rank === 3 ? 13 : 12],
              "text-anchor": "bottom",
              "text-offset": [0, -0.45],
              // Within a rank, more populous places are placed first.
              "symbol-sort-key": ["-", 0, ["get", "population"]],
              "text-letter-spacing": latin && rank === 1 ? 0.04 : 0,
              "text-transform": latin && rank === 1 ? "uppercase" : "none",
            },
            paint: { "text-color": rank >= 3 ? "#56544c" : palette.label, "text-halo-color": palette.halo, "text-halo-width": 1.6 },
          });
        }
        // Regions (Mount Lebanon, Bekaa, Chouf, Akkar) look exactly like the main cities: dot and bold name.
        m.addLayer({
          id: "region-dots",
          type: "circle",
          source: "regions",
          maxzoom: 11,
          filter: ["!", ["get", "water"]],
          paint: { "circle-radius": 3, "circle-color": "#34383b", "circle-opacity": ["interpolate", ["linear"], ["zoom"], 10, 1, 11, 0] },
        });
        m.addLayer({
          id: "region-labels",
          type: "symbol",
          source: "regions",
          maxzoom: 11,
          filter: ["!", ["get", "water"]],
          layout: {
            "text-field": ["get", "name"],
            "text-font": ["Noto Sans Bold"],
            "text-size": ["interpolate", ["linear"], ["zoom"], 7, 13, 13, 18],
            "text-anchor": "bottom",
            "text-offset": [0, -0.45],
            "text-letter-spacing": latin ? 0.04 : 0,
            "text-transform": latin ? "uppercase" : "none",
            "text-max-width": 8,
          },
          paint: { "text-color": palette.label, "text-halo-color": palette.halo, "text-halo-width": 1.6 },
        });
        // The sea keeps a soft label: it is water, not a place.
        m.addLayer({
          id: "sea-label",
          type: "symbol",
          source: "regions",
          maxzoom: 11,
          filter: ["get", "water"],
          layout: { "text-field": ["get", "name"], "text-font": ["Noto Sans Italic"], "text-size": 13, "text-letter-spacing": latin ? 0.25 : 0, "text-transform": latin ? "uppercase" : "none", "text-max-width": 7 },
          paint: { "text-color": "#8d8879", "text-halo-color": palette.halo, "text-halo-width": 1 },
        });
        // Region names sit beneath city names, so cities always win label collisions.
        for (const id of ["sea-label", "region-labels", "region-dots"]) m.moveLayer(id, "city-dots-1");

        // Archive markers — always on top
        m.addLayer({
          id: "um-ring",
          type: "circle",
          source: "um-anchors",
          paint: {
            "circle-radius": ["interpolate", ["linear"], ["zoom"], 7, 11, 14, 17],
            "circle-color": "transparent",
            "circle-stroke-width": 2,
            "circle-stroke-color": ["get", "color"],
            "circle-stroke-opacity": ["case", selected, 1, 0],
          },
        });
        m.addLayer({
          id: "um-points",
          type: "circle",
          source: "um-anchors",
          paint: {
            "circle-radius": ["interpolate", ["linear"], ["zoom"], 7, ["case", hovered, 7.5, 5.5], 14, ["case", hovered, 11, 9]],
            "circle-color": ["get", "color"],
            "circle-stroke-width": ["interpolate", ["linear"], ["zoom"], 7, 1.5, 14, 2.5],
            // Tags on articles, publications and projects get a sand ring.
            "circle-stroke-color": ["case", ["boolean", ["get", "tag"], false], "#c6b791", "#f7f4ee"],
          },
        });
        m.addLayer({
          id: "um-labels",
          type: "symbol",
          source: "um-anchors",
          minzoom: 10.5,
          layout: {
            "text-field": ["get", "name"],
            "text-font": ["Noto Sans Bold"],
            "text-size": 12,
            "text-anchor": locale === "ar" ? "right" : "left",
            "text-offset": [locale === "ar" ? -1.1 : 1.1, 0],
            "text-max-width": 10,
            "text-optional": true,
          },
          paint: { "text-color": "#1e2124", "text-halo-color": palette.halo, "text-halo-width": 1.8 },
        });

        // Interaction
        const clickable = ["um-points", "um-polygons", "um-lines"];
        const canHover = window.matchMedia("(hover: hover)").matches;
        hoverPopup = new maplibregl.Popup({ closeButton: false, closeOnClick: false, offset: 14, className: "um-tooltip", maxWidth: "260px" });
        poiPopup = new maplibregl.Popup({ closeButton: false, offset: 14, className: "um-tooltip", maxWidth: "260px" });
        let hoverId: string | null = null;

        const setHover = (id: string | null) => {
          if (hoverId === id) return;
          for (const src of ["um-anchors", "um-shapes"]) {
            if (hoverId) m.setFeatureState({ source: src, id: hoverId }, { hover: false });
            if (id) m.setFeatureState({ source: src, id }, { hover: true });
          }
          hoverId = id;
        };

        for (const layer of clickable) {
          m.on("mousemove", layer, (e) => {
            m.getCanvas().style.cursor = "pointer";
            const f = e.features?.[0] as MapGeoJSONFeature | undefined;
            const id = f?.properties?.id as string | undefined;
            setHover(id ?? null);
            const item = latest.current.items.find((s) => s.id === id);
            if (canHover && item) {
              hoverPopup!
                .setLngLat(item.anchor)
                .setHTML(`<strong>${escapeHtml(item.name)}</strong><span>${escapeHtml(item.sub)}</span>`)
                .addTo(m);
            }
          });
          m.on("mouseleave", layer, () => {
            m.getCanvas().style.cursor = "";
            setHover(null);
            hoverPopup?.remove();
          });
        }

        m.on("mousemove", "pois", () => (m.getCanvas().style.cursor = "pointer"));
        m.on("mouseleave", "pois", () => (m.getCanvas().style.cursor = ""));

        m.on("click", (e) => {
          const hits = m.queryRenderedFeatures(e.point, { layers: clickable.filter((l) => m.getLayer(l)) });
          if (hits.length) {
            hoverPopup?.remove();
            latest.current.onSelect?.(hits[0].properties.id as string);
            return;
          }
          const poiHits = m.getLayoutProperty("pois", "visibility") === "none" ? [] : m.queryRenderedFeatures(e.point, { layers: ["pois"] });
          if (poiHits.length) {
            const p = poiHits[0];
            poiPopup!
              .setLngLat((p.geometry as GeoJSON.Point).coordinates as [number, number])
              .setHTML(`<strong>${escapeHtml(String(p.properties[nameProp] ?? ""))}</strong><span>${escapeHtml(latest.current.poiLabels?.[p.properties.category as PoiCategory] ?? "")}</span>`)
              .addTo(m);
            return;
          }
          if (latest.current.variant === "explorer") latest.current.onSelect?.(null);
        });

        setReady(true);
      });
    })();

    return () => {
      cancelled = true;
      resizeObserver?.disconnect();
      hoverPopup?.remove();
      poiPopup?.remove();
      map?.remove();
      mapRef.current = null;
      setReady(false);
    };
    // The map is created once per locale; other props are applied by the effects below.
     
  }, [locale]);

  /* ---------- Controller (imperative API for buttons outside the map) ---------- */
  useEffect(() => {
    if (!controllerRef) return;
    controllerRef.current = {
      resetView: () => mapRef.current?.fitBounds(LEBANON_BOUNDS, { padding: { top: 24, bottom: 24, left: 24, right: 24, ...latest.current.framePadding }, duration: 900 }),
      focusSite: (id) => focus(id, true),
      zoomIn: () => mapRef.current?.zoomIn(),
      zoomOut: () => mapRef.current?.zoomOut(),
    };
  });

  function focus(id: string, animate: boolean) {
    const map = mapRef.current;
    const site = latest.current.items.find((s) => s.id === id);
    if (!map || !site) return;
    const pad = { top: 60, bottom: 60, left: 60, right: 60, ...latest.current.selectPadding };
    const maxZoom = latest.current.variant === "mini" ? 14 : 15;
    if (site.geometry.type === "Point") {
      map.easeTo({ center: site.anchor, zoom: Math.max(map.getZoom(), latest.current.variant === "mini" ? 13 : 12.5), padding: pad, duration: animate ? 900 : 0 });
    } else {
      map.fitBounds(siteBounds(site), { padding: pad, maxZoom, duration: animate ? 900 : 0 });
    }
  }

  /* ---------- Keep archive sources in sync with the sites prop ---------- */
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !ready) return;
    const all = toItems(sites, tags, tagLabels);
    (map.getSource("um-shapes") as GeoJSONSource | undefined)?.setData(shapesData(all));
    (map.getSource("um-anchors") as GeoJSONSource | undefined)?.setData(anchorsData(all));
  }, [sites, tags, tagLabels, ready]);

  /* ---------- Filters ---------- */
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !ready) return;
    const idFilter: FilterSpecification | null = visibleIds ? ["in", ["get", "id"], ["literal", visibleIds]] : null;
    const withIds = (f: FilterSpecification | null): FilterSpecification | null => (idFilter ? (f ? (["all", f, idFilter] as FilterSpecification) : idFilter) : f);
    map.setFilter("um-polygons", withIds(["==", ["geometry-type"], "Polygon"]));
    map.setFilter("um-polygons-line", withIds(["==", ["geometry-type"], "Polygon"]));
    map.setFilter("um-lines", withIds(["==", ["geometry-type"], "LineString"]));
    map.setFilter("um-lines-casing", withIds(["==", ["geometry-type"], "LineString"]));
    for (const l of ["um-points", "um-ring", "um-labels"]) map.setFilter(l, withIds(null));
  }, [visibleIds, ready]);

  /* ---------- Selection ---------- */
  const prevSelected = useRef<string | null>(null);
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !ready) return;
    for (const src of ["um-anchors", "um-shapes"]) {
      if (prevSelected.current) map.setFeatureState({ source: src, id: prevSelected.current }, { selected: false });
      if (selectedId) map.setFeatureState({ source: src, id: selectedId }, { selected: true });
    }
    prevSelected.current = selectedId;
    if (selectedId) focus(selectedId, true);
     
  }, [selectedId, ready]);

  /* ---------- Opened from search: fly to the place and pin it ---------- */
  const atLon = initialAt?.lon;
  const atLat = initialAt?.lat;
  const atZoom = initialAt?.zoom;
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !ready || atLon === undefined || atLat === undefined) return;
    let marker: { remove: () => void } | null = null;
    let cancelled = false;
    map.flyTo({ center: [atLon, atLat], zoom: atZoom ?? 13, duration: 1400, essential: true });
    import("maplibre-gl").then((mod) => {
      if (cancelled) return;
      const lib = (mod as unknown as { default?: typeof mod }).default ?? mod;
      const el = document.createElement("div");
      el.className = "um-search-pin";
      marker = new lib.Marker({ element: el }).setLngLat([atLon, atLat]).addTo(map);
    });
    return () => {
      cancelled = true;
      marker?.remove();
    };
  }, [ready, atLon, atLat, atZoom]);

  /* ---------- Focus (mini maps) ---------- */
  useEffect(() => {
    if (!ready || !focusId) return;
    focus(focusId, false);
     
  }, [focusId, ready]);

  /* ---------- Places & details ---------- */
  const original = useRef<Map<string, unknown>>(new Map());
  const firstDetails = useRef(true);
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !ready) return;
    const animate = !firstDetails.current;
    firstDetails.current = false;
    const layers = map.getStyle().layers.filter((l) => (l.metadata as Record<string, string> | undefined)?.["um:group"] === "detail");
    const timers: number[] = [];

    for (const layer of layers) {
      const props = DETAIL_PROPS[layer.type] ?? [];
      for (const p of props) {
        const key = `${layer.id}:${p}`;
        if (!original.current.has(key)) original.current.set(key, map.getPaintProperty(layer.id, p) ?? 1);
      }
      if (details) {
        // Fade in: make visible at 0, then animate to the original opacity.
        if (animate) props.forEach((p) => map.setPaintProperty(layer.id, p, 0));
        map.setLayoutProperty(layer.id, "visibility", "visible");
        const show = () => props.forEach((p) => map.setPaintProperty(layer.id, p, original.current.get(`${layer.id}:${p}`)));
        if (animate) timers.push(window.requestAnimationFrame(show));
        else show();
      } else {
        // Fade out, then hide so invisible labels don't block others.
        props.forEach((p) => map.setPaintProperty(layer.id, p, 0));
        if (animate) timers.push(window.setTimeout(() => map.getLayer(layer.id) && map.setLayoutProperty(layer.id, "visibility", "none"), 460));
        else map.setLayoutProperty(layer.id, "visibility", "none");
      }
    }
    // Archive labels appear earlier when details are on.
    map.setLayerZoomRange("um-labels", details ? 8.2 : 10.5, 24);
    return () => timers.forEach((t) => (window.clearTimeout(t), window.cancelAnimationFrame(t)));
  }, [details, ready]);

  return <div ref={containerRef} className={cn("h-full w-full bg-paper-2", className)} />;
}

function escapeHtml(s: string) {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
}

function shapesData(items: Item[]): GeoJSON.FeatureCollection {
  return {
    type: "FeatureCollection",
    features: items
      .filter((s) => s.geometry.type !== "Point")
      .map((s) => ({ type: "Feature", geometry: s.geometry, properties: { id: s.id, color: s.color, tag: s.tag } })),
  };
}

function anchorsData(items: Item[]): GeoJSON.FeatureCollection {
  return {
    type: "FeatureCollection",
    features: items.map((s) => ({
      type: "Feature",
      geometry: { type: "Point", coordinates: s.anchor },
      properties: { id: s.id, name: s.name, color: s.color, shape: s.geometry.type, tag: s.tag },
    })),
  };
}
