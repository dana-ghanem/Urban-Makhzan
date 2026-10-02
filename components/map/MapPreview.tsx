"use client";

import { useRouter } from "next/navigation";
import type { Locale } from "@/types/content";
import type { MapSite } from "@/lib/map/types";
import LebanonMap from "./LebanonMap";

/** Embedded map: clicking a place opens it on the full map. With focusId it frames one place. */
export default function MapPreview({ locale, sites, focusId, className }: { locale: Locale; sites: MapSite[]; focusId?: string; className?: string }) {
  const router = useRouter();
  return (
    <LebanonMap
      locale={locale}
      sites={sites}
      variant={focusId ? "mini" : "preview"}
      focusId={focusId}
      selectedId={focusId ?? null}
      onSelect={(id) => {
        const slug = sites.find((s) => s.id === id)?.slug;
        if (slug) router.push(`/${locale}/map?site=${slug}`);
      }}
      className={className}
    />
  );
}
