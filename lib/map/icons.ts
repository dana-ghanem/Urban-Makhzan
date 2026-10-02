import type { PoiCategory } from "@/types/content";

/**
 * Pictograms for reference places, drawn at 2x (48px) and registered with
 * MapLibre at pixelRatio 2. Square, monochrome markers keep them visually
 * secondary to the round, condition-coloured archive markers.
 */

const glyphs: Record<PoiCategory, string> = {
  museum: "M5 9.5 12 5.5l7 4M6.5 10v6.5M10 10v6.5M14 10v6.5M17.5 10v6.5M5 18h14",
  heritage: "M6.5 18v-6.5a5.5 5.5 0 0 1 11 0V18M5 18h14M10 18v-5.5a2 2 0 0 1 4 0V18",
  religious: "M6.5 18v-5a5.5 5.5 0 0 1 11 0v5M5 18h14M12 4.5v3",
  university: "M4 10 12 6l8 4-8 4zM7.5 12v3.5c1.3 1 2.8 1.5 4.5 1.5s3.2-.5 4.5-1.5V12",
  hospital: "M12 6.5v11M6.5 12h11",
  culture: "M9.5 16.5V7.5l8-2v9M9.5 16.5a2 2 0 1 1-4 0 2 2 0 0 1 4 0ZM17.5 14.5a2 2 0 1 1-4 0 2 2 0 0 1 4 0Z",
  landmark: "M8.5 19V5.5l8.5 3.5-8.5 3.5",
  nature: "M12 19.5v-4M12 4.5 7.5 11h2.5l-3 4.5h10l-3-4.5h2.5Z",
};

export const poiColors: Record<PoiCategory, string> = {
  museum: "#1e2124",
  heritage: "#1e2124",
  religious: "#1e2124",
  university: "#1e2124",
  hospital: "#b0472c",
  culture: "#1e2124",
  landmark: "#1e2124",
  nature: "#4f6a45",
};

export function poiSvg(category: PoiCategory) {
  const stroke = poiColors[category];
  const width = category === "hospital" ? 3 : 1.6;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24">
<rect x="1.5" y="1.5" width="21" height="21" fill="#f7f4ee" stroke="${stroke}" stroke-width="1.1"/>
<path d="${glyphs[category]}" fill="none" stroke="${stroke}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>
</svg>`;
}

export const poiCategories = Object.keys(glyphs) as PoiCategory[];

/** Load an SVG string as an image MapLibre can register. */
export function svgToImage(svg: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image(48, 48);
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  });
}
