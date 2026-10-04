import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLocale } from "@/lib/i18n/config";
import { tr } from "@/lib/i18n";
import { getAttachedMedia, getProject, getRelatedWithKeywords } from "@/lib/content/repository";
import { toMapSite } from "@/lib/map/data";
import type { MapSite } from "@/lib/map/types";
import ProjectView from "@/components/views/ProjectView";
import AdminEditButton from "@/components/layout/AdminEditButton";
export async function generateMetadata({ params }: PageProps<"/[locale]/projects/[slug]">): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!isLocale(locale)) return {};
  const p = await getProject(slug);
  return p ? { title: tr(p.title, locale), description: tr(p.summary, locale) } : {};
}

export default async function ProjectPage({ params }: PageProps<"/[locale]/projects/[slug]">) {
  const { locale, slug } = await params;
  if (!isLocale(locale)) notFound();
  const project = await getProject(slug);
  if (!project) notFound();
  const [media, related] = await Promise.all([getAttachedMedia("projects", project.id), getRelatedWithKeywords("projects", project.id, project.keywords)]);
  const mapSites = related.sites.map((s) => toMapSite(s, locale)).filter((s): s is MapSite => s !== null);
  return (
    <>
      <ProjectView locale={locale} project={project} media={media} related={related} mapSites={mapSites} />
      <AdminEditButton table="projects" id={project.id} />
    </>
  );
}
