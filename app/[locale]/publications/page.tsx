import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLocale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n";
import { getPublications } from "@/lib/content/repository";
import PageHeader from "@/components/ui/PageHeader";
import PublicationCard from "@/components/cards/PublicationCard";
import EmptyState from "@/components/ui/EmptyState";

export async function generateMetadata({ params }: PageProps<"/[locale]/publications">): Promise<Metadata> {
  const { locale } = await params;
  return isLocale(locale) ? { title: getDictionary(locale).publications.title } : {};
}

export default async function PublicationsPage({ params }: PageProps<"/[locale]/publications">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = getDictionary(locale);
  const pubs = await getPublications();

  return (
    <>
      <PageHeader title={t.publications.title} intro={t.publications.intro} alt={{ text: getDictionary(locale === "en" ? "ar" : "en").publications.title, lang: locale === "en" ? "ar" : "en" }} count={pubs.length} countLabel={t.home.entries} kicker={t.pillars[2].question} />
      <div className="container-um pb-20 pt-10 sm:pb-28 sm:pt-14">
        {pubs.length === 0 ? (
          <EmptyState title={t.publications.empty} text={t.publications.emptyText} />
        ) : (
          <div className="grid grid-cols-2 gap-x-5 gap-y-14 sm:gap-x-8 md:grid-cols-3 lg:grid-cols-4">
            {pubs.map((p) => (
              <PublicationCard key={p.id} pub={p} locale={locale} />
            ))}
          </div>
        )}
      </div>
    </>
  );
}
