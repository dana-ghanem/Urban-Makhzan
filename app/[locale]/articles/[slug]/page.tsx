import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { Media } from "@/types/content";
import { isLocale } from "@/lib/i18n/config";
import { tr } from "@/lib/i18n";
import { getArticle, getAttachedMedia, getMediaByIds, getRelatedWithKeywords } from "@/lib/content/repository";
import { toMapSite } from "@/lib/map/data";
import type { MapSite } from "@/lib/map/types";
import ArticleView from "@/components/views/ArticleView";
import AdminEditButton from "@/components/layout/AdminEditButton";

export async function generateMetadata({ params }: PageProps<"/[locale]/articles/[slug]">): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!isLocale(locale)) return {};
  const a = await getArticle(slug);
  return a ? { title: tr(a.title, locale), description: tr(a.excerpt, locale) } : {};
}

export default async function ArticlePage({ params }: PageProps<"/[locale]/articles/[slug]">) {
  const { locale, slug } = await params;
  if (!isLocale(locale)) notFound();
  const article = await getArticle(slug);
  if (!article) notFound();

  const bodyMediaIds = article.body.flatMap((b) => (b.type === "image" ? [b.media_id] : []));
  const [bodyMedia, attached, related] = await Promise.all([getMediaByIds(bodyMediaIds), getAttachedMedia("articles", article.id), getRelatedWithKeywords("articles", article.id, article.keywords)]);
  const gallery = attached.filter((m) => !bodyMediaIds.includes(m.id) && m.id !== article.cover?.id);
  const mapSites = related.sites.map((s) => toMapSite(s, locale)).filter((s): s is MapSite => s !== null);

  return (
    <>
      <ArticleView locale={locale} article={article} bodyMedia={Object.fromEntries(bodyMedia) as Record<string, Media>} gallery={gallery} related={related} mapSites={mapSites} />
      <AdminEditButton table="articles" id={article.id} />
    </>
  );
}
