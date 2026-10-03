"use client";

import "maplibre-gl/dist/maplibre-gl.css";
import { useEffect, useMemo, useRef, useState } from "react";
import type { GeoJSONSource, Map as MLMap, Marker } from "maplibre-gl";
import type { Geometry } from "@/types/content";
import { buildStyle, LEBANON_BOUNDS, MAX_BOUNDS } from "@/lib/map/style";
import { cn, normalize } from "@/lib/utils";

type Mode = "Point" | "LineString" | "Polygon";
type LngLat = [number, number];

const modeLabel: Record<Mode, string> = { Point: "Point", LineString: "Line", Polygon: "Area" };
const modeHelp: Record<Mode, string> = {
  Point: "Click the map to place the point. Drag it to adjust.",
  LineString: "Click to add points along the line (at least 2). Drag points to adjust.",
  Polygon: "Click to add the corners of the area (at least 3). Drag corners to adjust.",
};

function toVertices(g: Geometry | null): LngLat[] {
  if (!g) return [];
  if (g.type === "Point") return [g.coordinates];
  if (g.type === "LineString") return g.coordinates;
  const ring = g.coordinates[0] ?? [];
  return ring.length > 1 && ring[0][0] === ring.at(-1)![0] && ring[0][1] === ring.at(-1)![1] ? ring.slice(0, -1) : ring;
}

function toGeometry(mode: Mode, v: LngLat[]): Geometry | null {
  if (mode === "Point") return v[0] ? { type: "Point", coordinates: v[0] } : null;
  if (mode === "LineString") return v.length >= 2 ? { type: "LineString", coordinates: v } : null;
  return v.length >= 3 ? { type: "Polygon", coordinates: [[...v, v[0]]] } : null;
}

const round = (n: number) => Math.round(n * 1e6) / 1e6;

/** Draw a site's point, line or area on the OpenStreetMap base map. */
export default function GeometryEditor({ value, onChange }: { value: Geometry | null; onChange: (g: Geometry | null) => void }) {
  const container = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MLMap | null>(null);
  const markers = useRef<Marker[]>([]);
  const maplib = useRef<typeof import("maplibre-gl") | null>(null);
  const [ready, setReady] = useState(false);
  const [mode, setMode] = useState<Mode>(value?.type ?? "Point");
  const [vertices, setVertices] = useState<LngLat[]>(() => toVertices(value));
  const [places, setPlaces] = useState<{ name: string; ar: string; c: LngLat; rank: number }[]>([]);
  const [query, setQuery] = useState("");
  const [coordText, setCoordText] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const latest = useRef({ mode, vertices });
  latest.current = { mode, vertices };

  const commit = (m: Mode, v: LngLat[]) => {
    setVertices(v);
    onChange(toGeometry(m, v));
  };

  /* Create the map */
  useEffect(() => {
    let map: MLMap | undefined;
    let cancelled = false;
    (async () => {
      const mod = await import("maplibre-gl");
      const ml = (mod as unknown as { default?: typeof mod }).default ?? mod;
      maplib.current = ml;
      if (cancelled || !container.current) return;
      map = new ml.Map({
        container: container.current,
        style: buildStyle("en"),
        bounds: LEBANON_BOUNDS,
        fitBoundsOptions: { padding: 20 },
        maxBounds: MAX_BOUNDS,
        dragRotate: false,
        touchPitch: false,
        cooperativeGestures: true,
        attributionControl: { compact: true },
      });
      map.addControl(new ml.NavigationControl({ showCompass: false }), "top-right");
      mapRef.current = map;
      map.on("load", () => {
        const m = map!;
        m.addSource("outline", { type: "geojson", data: "/geo/lebanon-outline.geojson" });
        m.addLayer({ id: "outline", type: "line", source: "outline", paint: { "line-color": "#34383b", "line-width": 1.2 } });
        m.addSource("places", { type: "geojson", data: "/geo/cities.geojson" });
        m.addLayer({
          id: "places",
          type: "symbol",
          source: "places",
          filter: ["<=", ["get", "rank"], 3],
          layout: { "text-field": ["get", "name_en"], "text-font": ["Noto Sans Regular"], "text-size": ["match", ["get", "rank"], 1, 14, 2, 12, 11] },
          paint: { "text-color": "#3d3f40", "text-halo-color": "#f3f0e9", "text-halo-width": 1.5 },
        });
        m.addSource("draft", { type: "geojson", data: { type: "FeatureCollection", features: [] } });
        m.addLayer({ id: "draft-fill", type: "fill", source: "draft", filter: ["==", ["geometry-type"], "Polygon"], paint: { "fill-color": "#9e4a2f", "fill-opacity": 0.18 } });
        m.addLayer({ id: "draft-line", type: "line", source: "draft", paint: { "line-color": "#9e4a2f", "line-width": 2.5, "line-dasharray": [2, 1] } });
        m.on("click", (e) => {
          const { mode: md, vertices: v } = latest.current;
          const p: LngLat = [round(e.lngLat.lng), round(e.lngLat.lat)];
          commit(md, md === "Point" ? [p] : [...v, p]);
        });
        m.getCanvas().style.cursor = "crosshair";
        const v = latest.current.vertices;
        if (v.length) fitTo(v);
        setReady(true);
      });
    })();
    fetch("/geo/cities.geojson")
      .then((r) => r.json())
      .then((j: GeoJSON.FeatureCollection<GeoJSON.Point>) =>
        setPlaces(j.features.filter((f) => typeof f.geometry.coordinates[0] === "number").map((f) => ({ name: f.properties?.name_en, ar: f.properties?.name_ar, c: f.geometry.coordinates as LngLat, rank: f.properties?.rank }))),
      )
      .catch(() => {});
    return () => {
      cancelled = true;
      markers.current.forEach((mk) => mk.remove());
      map?.remove();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function fitTo(v: LngLat[]) {
    const m = mapRef.current;
    if (!m || !v.length) return;
    if (v.length === 1) m.easeTo({ center: v[0], zoom: Math.max(m.getZoom(), 15), duration: 600 });
    else {
      const lngs = v.map((p) => p[0]);
      const lats = v.map((p) => p[1]);
      m.fitBounds(
        [
          [Math.min(...lngs), Math.min(...lats)],
          [Math.max(...lngs), Math.max(...lats)],
        ],
        { padding: 60, maxZoom: 17, duration: 600 },
      );
    }
  }

  /* Draw the shape and draggable vertices */
  useEffect(() => {
    const m = mapRef.current;
    const ml = maplib.current;
    if (!m || !ready || !ml) return;
    const g = toGeometry(mode, vertices);
    const lineForDraft: GeoJSON.Feature[] = mode === "Polygon" && vertices.length === 2 ? [{ type: "Feature", properties: {}, geometry: { type: "LineString", coordinates: vertices } }] : [];
    (m.getSource("draft") as GeoJSONSource).setData({ type: "FeatureCollection", features: [...(g && g.type !== "Point" ? [{ type: "Feature" as const, properties: {}, geometry: g }] : []), ...lineForDraft] });

    markers.current.forEach((mk) => mk.remove());
    markers.current = vertices.map((p, i) => {
      const el = document.createElement("div");
      el.className = mode === "Point" ? "size-5 rounded-full border-[3px] border-[#f7f4ee] bg-[#9e4a2f] shadow" : "size-3.5 border-2 border-[#9e4a2f] bg-[#f7f4ee] shadow";
      el.title = "Drag to move · double-click to remove";
      el.addEventListener("dblclick", (e) => {
        e.stopPropagation();
        const { mode: md, vertices: v } = latest.current;
        commit(md, v.filter((_, j) => j !== i));
      });
      el.addEventListener("click", (e) => e.stopPropagation());
      const marker = new ml.Marker({ element: el, draggable: true }).setLngLat(p).addTo(m);
      marker.on("dragend", () => {
        const ll = marker.getLngLat();
        const { mode: md, vertices: v } = latest.current;
        commit(
          md,
          v.map((q, j) => (j === i ? [round(ll.lng), round(ll.lat)] : q)),
        );
      });
      return marker;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [vertices, mode, ready]);

  const matches = useMemo(() => {
    const n = normalize(query.trim());
    if (n.length < 2) return [];
    return places.filter((p) => normalize(`${p.name} ${p.ar}`).includes(n)).sort((a, b) => a.rank - b.rank).slice(0, 8);
  }, [query, places]);

  function changeMode(m: Mode) {
    setMode(m);
    const v = m === "Point" ? vertices.slice(0, 1) : vertices;
    commit(m, v);
  }

  function applyCoordinates() {
    const nums = coordText.match(/-?\d+(\.\d+)?/g)?.map(Number);
    if (!nums || nums.length < 2) return setMessage("Type latitude and longitude, e.g. 33.8938, 35.5018");
    // Accept either "lat, lng" (as copied from Google Maps) or "lng, lat"; Lebanon's latitudes are 33–35.
    const [a, b] = nums;
    const p: LngLat = a >= 32 && a <= 35.5 && b >= 34.5 ? [round(b), round(a)] : [round(a), round(b)];
    setMessage(null);
    const next = mode === "Point" ? [p] : [...vertices, p];
    commit(mode, next);
    fitTo(next);
    setCoordText("");
  }

  async function importFile(file: File | undefined) {
    if (!file) return;
    try {
      const json = JSON.parse(await file.text());
      const geom: GeoJSON.Geometry | undefined = json.type === "FeatureCollection" ? json.features?.[0]?.geometry : json.type === "Feature" ? json.geometry : json;
      if (!geom) throw new Error("No geometry found in the file.");
      let g: Geometry | null = null;
      if (geom.type === "Point" || geom.type === "LineString" || geom.type === "Polygon") g = geom as Geometry;
      if (geom.type === "MultiPolygon") g = { type: "Polygon", coordinates: geom.coordinates[0] as [number, number][][] };
      if (geom.type === "MultiLineString") g = { type: "LineString", coordinates: geom.coordinates[0] as [number, number][] };
      if (!g) throw new Error(`Unsupported geometry type: ${geom.type}`);
      const v = toVertices(g).map(([x, y]) => [round(x), round(y)] as LngLat);
      if (!v.every(([x, y]) => x > 34 && x < 37.5 && y > 32.5 && y < 35.5))
        throw new Error("The coordinates are not in Lebanon in longitude/latitude (WGS84). In QGIS, export as GeoJSON with CRS EPSG:4326.");
      setMode(g.type);
      commit(g.type, v);
      fitTo(v);
      setMessage(`Imported ${modeLabel[g.type].toLowerCase()} with ${v.length} points from ${file.name}.`);
    } catch (e) {
      setMessage((e as Error).message);
    }
  }

  const geometry = toGeometry(mode, vertices);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <div className="flex border border-line-strong" role="tablist" aria-label="Shape">
          {(Object.keys(modeLabel) as Mode[]).map((m) => (
            <button key={m} type="button" role="tab" aria-selected={mode === m} onClick={() => changeMode(m)} className={cn("h-9 px-3 text-sm", mode === m ? "bg-ink text-paper" : "bg-paper hover:bg-paper-2")}>
              {modeLabel[m]}
            </button>
          ))}
        </div>
        <button type="button" onClick={() => commit(mode, vertices.slice(0, -1))} disabled={!vertices.length} className="h-9 border border-line-strong bg-paper px-3 text-sm disabled:opacity-40">
          Undo
        </button>
        <button type="button" onClick={() => commit(mode, [])} disabled={!vertices.length} className="h-9 border border-line-strong bg-paper px-3 text-sm disabled:opacity-40">
          Clear
        </button>
        <label className="h-9 cursor-pointer border border-line-strong bg-paper px-3 text-sm leading-9">
          Import GeoJSON
          <input type="file" accept=".geojson,.json,application/geo+json,application/json" hidden onChange={(e) => void importFile(e.target.files?.[0])} />
        </label>
      </div>

      <div className="grid gap-2 sm:grid-cols-2">
        <div className="relative">
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Jump to a town or village…" className="h-10 w-full border border-line-strong bg-paper px-3 text-sm outline-none focus:border-ink" />
          {matches.length > 0 && (
            <ul className="absolute inset-x-0 top-full z-20 max-h-64 overflow-y-auto border border-line-strong bg-paper shadow-lg">
              {matches.map((p) => (
                <li key={`${p.name}-${p.c.join()}`}>
                  <button
                    type="button"
                    onClick={() => {
                      mapRef.current?.easeTo({ center: p.c, zoom: p.rank <= 2 ? 13.5 : 15, duration: 700 });
                      setQuery("");
                    }}
                    className="flex w-full justify-between gap-3 px-3 py-2 text-start text-sm hover:bg-paper-2"
                  >
                    <span>{p.name}</span>
                    <span className="font-[family-name:var(--font-plex-ar)] text-muted" dir="rtl">
                      {p.ar}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
        <form
          className="flex gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            applyCoordinates();
          }}
        >
          <input value={coordText} onChange={(e) => setCoordText(e.target.value)} placeholder="Coordinates, e.g. 33.8938, 35.5018" className="h-10 min-w-0 flex-1 border border-line-strong bg-paper px-3 font-mono text-sm outline-none focus:border-ink" />
          <button className="h-10 shrink-0 border border-line-strong bg-paper px-3 text-sm">Add</button>
        </form>
      </div>

      <div ref={container} className="h-[360px] w-full border border-line-strong bg-paper-2 sm:h-[460px]" />

      <div className="flex flex-wrap items-start justify-between gap-2 text-xs text-muted">
        <p>{modeHelp[mode]}</p>
        <p className={geometry ? "text-[#3b5f40]" : "text-rust"}>{geometry ? `${modeLabel[mode]} with ${vertices.length} point${vertices.length > 1 ? "s" : ""}, saved with the record` : "No location yet, so this site won't appear on the map"}</p>
      </div>
      {message && <p className="text-sm text-ink-2">{message}</p>}
    </div>
  );
}
