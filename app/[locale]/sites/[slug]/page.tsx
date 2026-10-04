import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLocale } from "@/lib/i18n/config";
import { tr } from "@/lib/i18n";
import { getAttachedMedia, getRelated, getSite, getSites } from "@/lib/content/repository";
import { toMapSite } from "@/lib/map/data";
import SiteView from "@/components/views/SiteView";
import AdminEditButton from "@/components/layout/AdminEditButton";
export async function generateMetadata({ params }: PageProps<"/[locale]/sites/[slug]">): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!isLocale(locale)) return {};
  const site = await getSite(slug);
  return site ? { title: tr(site.name, locale), description: tr(site.summary, locale) } : {};
}

/** Great-circle distance in km */
function distanceKm(a: [number, number], b: [number, number]) {
  const r = (d: number) => (d * Math.PI) / 180;
  const h = Math.sin(r(b[1] - a[1]) / 2) ** 2 + Math.cos(r(a[1])) * Math.cos(r(b[1])) * Math.sin(r(b[0] - a[0]) / 2) ** 2;
  return 6371 * 2 * Math.asin(Math.sqrt(h));
}

export default async function SitePage({ params }: PageProps<"/[locale]/sites/[slug]">) {
  const { locale, slug } = await params;
  if (!isLocale(locale)) notFound();
  const site = await getSite(slug);
  if (!site) notFound();

  const [media, related, allSites] = await Promise.all([getAttachedMedia("sites", site.id), getRelated("sites", site.id), getSites()]);
  const nearby = site.anchor
    ? allSites
        .filter((s) => s.id !== site.id && s.anchor)
        .map((s) => ({ s, d: distanceKm(site.anchor!, s.anchor!) }))
        .filter((x) => x.d < 40)
        .sort((a, b) => a.d - b.d)
        .slice(0, 4)
    : [];

  return (
    <>
      <SiteView locale={locale} site={site} media={media} related={related} nearby={nearby} mapSite={toMapSite(site, locale)} />
      <AdminEditButton table="sites" id={site.id} />
    </>
  );
}
