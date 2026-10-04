import type { Metadata } from "next";
import { notFound } from "next/navigation";
import MapExplorer from "@/components/map/MapExplorer";
import { isLocale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n";
import { getMapData } from "@/lib/map/data";
import type { Period } from "@/types/content";

const PERIODS: Period[] = ["phoenician", "roman", "umayyad", "crusader", "mamluk", "ottoman", "mandate", "modern"];

export async function generateMetadata({ params }: PageProps<"/[locale]/map">): Promise<Metadata> {
  const { locale } = await params;
  return isLocale(locale) ? { title: getDictionary(locale).nav.map } : {};
}

export default async function MapPage({ params, searchParams }: PageProps<"/[locale]/map">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const sp = await searchParams;
  const t = getDictionary(locale);
  const { sites, tags } = await getMapData(locale);
  // ?at=lon,lat,zoom opens the map on a town or landmark chosen in the search.
  const at = typeof sp.at === "string" ? sp.at.split(",").map(Number) : [];
  const initialAt = at.length >= 2 && at.every(Number.isFinite) ? { lon: at[0], lat: at[1], zoom: at[2] ?? 13 } : undefined;

  return (
    <div className="map-page">
      <MapExplorer
        locale={locale}
        t={t}
        sites={sites}
        tags={tags}
        initialTag={typeof sp.tag === "string" ? sp.tag : undefined}
        initialSlug={typeof sp.site === "string" ? sp.site : undefined}
        initialDetails={sp.details === "1" || Boolean(initialAt)}
        initialAt={initialAt}
        initialPeriod={PERIODS.find((p) => p === sp.period)}
      />
    </div>
  );
}
