import Link from "next/link";
import { notFound } from "next/navigation";
import { isLocale } from "@/lib/i18n/config";
import { formatDate, formatNumber, getDictionary, tr } from "@/lib/i18n";
import { getArticles, getProjects, getPublications, getSites } from "@/lib/content/repository";
import { toMapSite } from "@/lib/map/data";
import type { MapSite } from "@/lib/map/types";
import { LANDMARK_COUNT, PLACE_COUNT } from "@/lib/map/places";
import SectionHeader from "@/components/ui/SectionHeader";
import EmptyState from "@/components/ui/EmptyState";
import SiteCard from "@/components/cards/SiteCard";
import ArticleCard from "@/components/cards/ArticleCard";
import PublicationCard from "@/components/cards/PublicationCard";
import ProjectCard from "@/components/cards/ProjectCard";
import MapPreview from "@/components/map/MapPreview";
import { WriteToUsButton } from "@/components/contact/WriteToUs";
import { ArrowIcon } from "@/components/ui/Icons";

export default async function HomePage({ params }: PageProps<"/[locale]">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = getDictionary(locale);

  const [sites, articles, publications, projects] = await Promise.all([getSites(), getArticles(), getPublications(), getProjects()]);
  const mapSites = sites.map((s) => toMapSite(s, locale)).filter((s): s is MapSite => s !== null);
  const empty = !sites.length && !articles.length && !publications.length && !projects.length;
  const [leadArticle, ...moreArticles] = articles;

  const stats: [number, string][] = [
    [PLACE_COUNT, t.home.placesNamed],
    [LANDMARK_COUNT, t.home.landmarks],
    [sites.length, t.home.mapStats.sites],
    [articles.length + publications.length + projects.length, `${t.nav.articles}, ${t.nav.publications}, ${t.nav.projects}`],
  ];

  return (
    <>
      {/* Statement */}
      <section className="container-um pb-12 pt-16 sm:pb-16 sm:pt-28 lg:pt-36">
        <p className="text-sm text-muted">{t.home.heroKicker}</p>
        <h1 className="display mt-6 max-w-[17ch] text-[2.6rem] sm:text-[4.5rem] lg:text-[6rem]">{t.home.heroTitle}</h1>
        <div className="mt-10 grid gap-8 md:grid-cols-12 md:items-end">
          <p className="max-w-xl text-[1.125rem] leading-relaxed text-ink-2 md:col-span-7 sm:text-[1.25rem]">{t.home.heroText}</p>
          <div className="flex flex-col gap-3 xs:flex-row md:col-span-5 md:justify-end">
            <Link href={`/${locale}/map`} className="btn btn-dark group justify-center">
              {t.home.exploreMap} <ArrowIcon size={16} className="arrow" />
            </Link>
            <Link href={`/${locale}/projects`} className="btn btn-outline justify-center">
              {t.home.exploreWork}
            </Link>
          </div>
        </div>
      </section>

      {/* The map of Lebanon, full width */}
      <section className="container-um">
        <div className="relative h-[62vh] min-h-[420px] overflow-hidden bg-paper-2 sm:h-[72vh]">
          <MapPreview locale={locale} sites={mapSites} />
          <Link href={`/${locale}/map`} className="btn btn-light group absolute bottom-4 start-4 z-10 shadow-sm sm:bottom-6 sm:start-6">
            {t.home.openMap} <ArrowIcon size={16} className="arrow" />
          </Link>
        </div>
        <dl className="grid grid-cols-2 border-b hairline lg:grid-cols-4">
          {stats.map(([value, label]) => (
            <div key={label} className="border-t hairline py-6 pe-4 lg:border-t-0">
              <dt className="sr-only">{label}</dt>
              <dd>
                <span className="num block text-[2.25rem] sm:text-[3rem]" dir="ltr">
                  {formatNumber(value, "en")}
                </span>
                <span className="mt-2 block text-sm text-muted">{label}</span>
              </dd>
            </div>
          ))}
        </dl>
      </section>

      {empty && (
        <section className="container-um pt-20">
          <EmptyState title={t.home.emptyTitle} text={t.home.emptyText} />
        </section>
      )}

      {sites.length > 0 && (
        <section className="container-um pt-24 sm:pt-32">
          <SectionHeader title={t.home.featuredSites} text={t.home.featuredSitesText} link={{ href: `/${locale}/map`, label: t.common.viewAll }} />
          <div className="mt-10 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
            {sites.slice(0, 4).map((s) => (
              <SiteCard key={s.id} site={s} locale={locale} />
            ))}
          </div>
        </section>
      )}

      {leadArticle && (
        <section className="container-um pt-24 sm:pt-32">
          <SectionHeader title={t.home.latestArticles} link={{ href: `/${locale}/articles`, label: t.common.viewAll }} />
          <div className="mt-10 grid gap-12 lg:grid-cols-12 lg:gap-10">
            <ArticleCard article={leadArticle} locale={locale} size="lg" className={moreArticles.length ? "lg:col-span-7" : "lg:col-span-8"} />
            {moreArticles.length > 0 && (
              <ul className="divide-y divide-line border-y hairline lg:col-span-5">
                {moreArticles.slice(0, 4).map((a) => (
                  <li key={a.id}>
                    <Link href={`/${locale}/articles/${a.slug}`} className="group block py-5">
                      <span className="text-sm text-muted">
                        {t.labels.category[a.category] ?? a.category}
                        {a.published_at && ` · ${formatDate(a.published_at, locale)}`}
                      </span>
                      <span className="link-underline mt-1 block text-[1.25rem] font-medium leading-snug tracking-tight">{tr(a.title, locale)}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      )}

      {publications.length > 0 && (
        <section className="container-um pt-24 sm:pt-32">
          <SectionHeader title={t.nav.publications} link={{ href: `/${locale}/publications`, label: t.common.viewAll }} />
          <div className="mt-10 grid grid-cols-2 gap-x-6 gap-y-12 md:grid-cols-4">
            {publications.slice(0, 4).map((p) => (
              <PublicationCard key={p.id} pub={p} locale={locale} />
            ))}
          </div>
        </section>
      )}

      {projects.length > 0 && (
        <section className="container-um pt-24 sm:pt-32">
          <SectionHeader title={t.nav.projects} link={{ href: `/${locale}/projects`, label: t.common.viewAll }} />
          <div className="mt-10 grid gap-x-8 gap-y-14 md:grid-cols-2">
            {projects.slice(0, 2).map((p) => (
              <ProjectCard key={p.id} project={p} locale={locale} />
            ))}
          </div>
        </section>
      )}

      {/* About */}
      <section className="container-um pt-24 sm:pt-32">
        <div className="grid gap-10 border-t hairline pt-6 md:grid-cols-12">
          <p className="text-sm text-muted md:col-span-4">{t.home.aboutKicker}</p>
          <div className="md:col-span-8">
            <p className="display text-[1.75rem] sm:text-[2.5rem]">{t.home.aboutText}</p>
            <ol className="mt-12 grid gap-8 sm:grid-cols-2">
              {t.about.methodSteps.map((s, i) => (
                <li key={s.title}>
                  <p className="num text-sm text-muted" dir="ltr">
                    0{i + 1}
                  </p>
                  <p className="mt-2 text-[1.25rem] font-medium tracking-tight">{s.title}</p>
                  <p className="mt-1.5 text-[0.9375rem] leading-relaxed text-muted">{s.text}</p>
                </li>
              ))}
            </ol>
            <Link href={`/${locale}/about`} className="group mt-10 inline-flex items-center gap-2 text-[0.9375rem]">
              <span className="link-underline">{t.home.aboutCta}</span>
              <ArrowIcon size={16} className="arrow" />
            </Link>
          </div>
        </div>
      </section>

      {/* Write to us */}
      <section className="container-um py-24 sm:py-32">
        <div className="bg-paper-2 px-6 py-14 sm:px-14 sm:py-20">
          <h2 className="display max-w-3xl text-[2.25rem] sm:text-[3.5rem]">{t.about.contactText}</h2>
          <WriteToUsButton className="btn btn-dark mt-8">{t.write.title}</WriteToUsButton>
        </div>
      </section>
    </>
  );
}
