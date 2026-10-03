"use client";

import { useState } from "react";
import type { Geometry } from "@/types/content";
import GeometryEditor from "./GeometryEditor";

/**
 * Optional tag on the public map for articles, publications and projects.
 * Visitors who tap the tag open this item; its page gets a "View on map" button.
 */
export default function MapTagField({ value, onChange }: { value: GeoJSON.Geometry | null; onChange: (g: Geometry | null) => void }) {
  const [open, setOpen] = useState(Boolean(value));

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
