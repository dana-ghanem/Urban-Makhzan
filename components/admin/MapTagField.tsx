"use client";

import { useEffect, useState } from "react";
import type { Geometry } from "@/types/content";
import GeometryEditor from "./GeometryEditor";

const shapeName: Record<string, string> = { Point: "point", LineString: "line", Polygon: "area" };

/**
 * Optional tag on the public map for articles, publications and projects.
 * Visitors who tap the tag open this item; its page gets a "View on map" button.
 * `compact` shows a button and opens the map in a large window (for side panels).
 */
export default function MapTagField({ value, onChange, compact }: { value: GeoJSON.Geometry | null; onChange: (g: Geometry | null) => void; compact?: boolean }) {
  const [open, setOpen] = useState(Boolean(value) && !compact);
  const [windowOpen, setWindowOpen] = useState(false);

  useEffect(() => {
    if (!windowOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setWindowOpen(false);
    window.addEventListener("keydown", onKey);
    document.documentElement.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.documentElement.style.overflow = "";
    };
  }, [windowOpen]);

  if (compact) {
    return (
      <div className="space-y-2">
        {value ? (
          <p className="flex items-center gap-2 text-sm">
            <span className="size-2.5 rounded-full border-2 border-sand bg-ink" />
            Tagged on the map ({shapeName[value.type] ?? "shape"})
          </p>
        ) : (
          <p className="text-xs leading-relaxed text-muted">Optional. Place it on the map so visitors can find it from the place it is about.</p>
        )}
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => setWindowOpen(true)} className="h-9 border border-line-strong bg-paper px-3 text-sm hover:border-ink">
            {value ? "Edit the map tag" : "+ Add a tag on the map"}
          </button>
          {value && (
            <button type="button" onClick={() => onChange(null)} className="h-9 px-2 text-sm text-rust underline">
              Remove
            </button>
          )}
        </div>

        {windowOpen && (
          <div className="fixed inset-0 z-[60] flex items-stretch justify-center bg-ink/60 sm:p-6" onClick={() => setWindowOpen(false)} role="dialog" aria-modal="true" aria-label="Tag on the map">
            <div className="flex w-full max-w-5xl flex-col overflow-y-auto bg-paper p-4 shadow-2xl sm:p-6" onClick={(e) => e.stopPropagation()}>
              <div className="mb-4 flex items-start justify-between gap-4">
                <div>
                  <h2 className="font-serif text-2xl">Tag on the map</h2>
                  <p className="mt-1 text-sm text-muted">Place a point, draw a line or an area. Changes are saved with the article.</p>
                </div>
                <button type="button" onClick={() => setWindowOpen(false)} className="h-10 shrink-0 bg-ink px-4 text-sm text-paper">
                  Done
                </button>
              </div>
              <GeometryEditor value={(value as Geometry | null) ?? null} onChange={onChange} />
            </div>
          </div>
        )}
      </div>
    );
  }

  if (!open) {
    return (
      <div className="flex flex-col items-start gap-2">
        <button type="button" onClick={() => setOpen(true)} className="h-10 border border-line-strong bg-paper px-4 text-sm hover:border-ink">
          + Add a tag on the map
        </button>
        <p className="text-xs text-muted">Optional. Place this on the map so visitors can find it from the place it is about.</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <GeometryEditor value={(value as Geometry | null) ?? null} onChange={onChange} />
      <button
        type="button"
        onClick={() => {
          onChange(null);
          setOpen(false);
        }}
        className="text-sm text-rust underline"
      >
        Remove the map tag
      </button>
    </div>
  );
}
