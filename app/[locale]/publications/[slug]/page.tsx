import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLocale } from "@/lib/i18n/config";
import { tr } from "@/lib/i18n";
import { getPublication, getRelatedWithKeywords } from "@/lib/content/repository";
import PublicationView from "@/components/views/PublicationView";
import AdminEditButton from "@/components/layout/AdminEditButton";
export async function generateMetadata({ params }: PageProps<"/[locale]/publications/[slug]">): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!isLocale(locale)) return {};
  const p = await getPublication(slug);
  return p ? { title: tr(p.title, locale), description: tr(p.abstract, locale).slice(0, 160) } : {};
}

export default async function PublicationPage({ params }: PageProps<"/[locale]/publications/[slug]">) {
  const { locale, slug } = await params;
  if (!isLocale(locale)) notFound();
  const pub = await getPublication(slug);
  if (!pub) notFound();
  return (
    <>
      <PublicationView locale={locale} pub={pub} related={await getRelatedWithKeywords("publications", pub.id, pub.keywords)} />
      <AdminEditButton table="publications" id={pub.id} />
    </>
  );
}
