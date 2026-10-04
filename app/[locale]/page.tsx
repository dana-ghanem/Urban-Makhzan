import Link from "next/link";
import { notFound } from "next/navigation";
import { isLocale } from "@/lib/i18n/config";
import { formatNumber, getDictionary } from "@/lib/i18n";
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
import PuzzleMap from "@/components/map/PuzzleMap";
import { ArrowIcon, ArticleIcon, LayersIcon, MapIcon, PinIcon } from "@/components/ui/Icons";

export default async function HomePage({ params }: PageProps<"/[locale]">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = getDictionary(locale);

  const [sites, articles, publications, projects] = await Promise.all([getSites(), getArticles(), getPublications(), getProjects()]);
  const mapSites = sites.map((s) => toMapSite(s, locale)).filter((s): s is MapSite => s !== null);
  const empty = !sites.length && !articles.length && !publications.length && !projects.length;
  const [leadArticle, ...moreArticles] = articles;

  const stats = [
    { value: PLACE_COUNT, label: t.home.placesNamed, icon: MapIcon, href: `/${locale}/map` },
    { value: LANDMARK_COUNT, label: t.home.landmarks, icon: LayersIcon, href: `/${locale}/map` },
    { value: sites.length, label: t.home.mapStats.sites, icon: PinIcon, href: `/${locale}/map` },
    { value: articles.length + publications.length + projects.length, label: `${t.nav.articles}, ${t.nav.publications}, ${t.nav.projects}`, icon: ArticleIcon, href: `/${locale}/articles` },
  ];

  return (
    <>
      {/* Opening: headline and the puzzle map, side by side on every screen */}
      <section className="container-um grid grid-cols-[minmax(0,1fr)_minmax(0,40%)] items-start gap-x-4 pb-14 pt-8 sm:gap-x-8 sm:pt-20 lg:grid-cols-12 lg:gap-x-14 lg:pb-20 lg:pt-24">
        <p className="eyebrow col-span-2 flex items-center gap-2.5 text-muted lg:col-span-8">
          <span className="size-1.5 shrink-0 rounded-full bg-red" aria-hidden />
          {t.home.heroKicker}
        </p>
        <div className="col-start-1 mt-5 sm:mt-6 lg:col-span-8">
          <h1 className="display text-[1.9rem] leading-[1.1] xs:text-[2.25rem] sm:text-[4rem] lg:text-[5.5rem]">
            {t.home.heroLead} <em className="text-red">{t.home.heroAccent}</em> {t.home.heroTail}
          </h1>
          <span className="accent-rule mt-6 sm:mt-8" />
        </div>
        {/* Lebanon as a puzzle: the pieces come together when the page opens */}
        <Link
          href={`/${locale}/map`}
          className="card group relative col-start-2 row-start-2 mt-5 block overflow-hidden p-1.5 transition-colors hover:border-line-strong sm:mt-6 sm:p-4 lg:col-span-4 lg:col-start-9 lg:row-span-3 lg:row-start-1 lg:mt-0 lg:w-full lg:max-w-[380px] lg:self-center lg:justify-self-end lg:p-5"
        >
          <PuzzleMap locale={locale} className="block h-auto w-full" />
          <div className="puzzle-after mt-4 hidden items-end justify-between gap-4 border-t hairline pt-4 sm:flex">
            <span>
              <span className="eyebrow flex items-center gap-2 text-muted">
                <span className="size-1.5 rounded-full bg-red" aria-hidden />
                {t.nav.map}
              </span>
              <span className="display mt-1.5 block text-[1.25rem]">{t.home.mapTitle}</span>
            </span>
            <span className="arrow-circle shrink-0">
              <ArrowIcon size={14} className="arrow" />
            </span>
          </div>
        </Link>
        <div className="col-span-2 lg:col-span-8">
          <p className="mt-6 max-w-xl text-[1rem] leading-relaxed text-ink-2 sm:mt-8 sm:text-[1.1875rem]">{t.home.heroText}</p>
          <div className="mt-7 flex flex-col gap-3 xs:flex-row sm:mt-9">
            <Link href={`/${locale}/map`} className="btn btn-dark group justify-center">
              {t.home.exploreMap} <ArrowIcon size={16} className="arrow" />
            </Link>
            <Link href={`/${locale}/projects`} className="btn btn-outline justify-center">
              {t.home.exploreWork}
            </Link>
          </div>
        </div>
      </section>

      {/* The map of Lebanon, framed */}
      <section className="container-um">
        <div className="relative h-[62vh] min-h-[420px] overflow-hidden rounded-md border hairline bg-paper-2 sm:h-[70vh]">
          <MapPreview locale={locale} sites={mapSites} />
          <div className="pointer-events-none absolute start-4 top-4 z-10 hidden rounded-md sm:block bg-paper/92 px-4 py-3 shadow-sm backdrop-blur sm:start-6 sm:top-6">
            <p className="eyebrow text-muted">{t.nav.map}</p>
            <p className="display mt-1 text-[1.25rem]">{t.home.mapTitle}</p>
          </div>
          <Link href={`/${locale}/map`} className="btn btn-dark group absolute bottom-4 start-4 z-10 shadow-sm sm:bottom-6 sm:start-6">
            {t.home.openMap} <ArrowIcon size={16} className="arrow" />
          </Link>
        </div>
        <ul className="mt-4 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {stats.map(({ value, label, icon: Icon, href }) => (
            <li key={label}>
              <Link href={href} className="card group flex h-full flex-col p-4 transition-colors hover:border-line-strong sm:p-6">
                <span className="flex items-center justify-between">
                  <span className="grid size-9 place-items-center rounded-full border hairline text-ink-2">
                    <Icon size={17} />
                  </span>
                  <ArrowIcon size={15} className="arrow text-faint group-hover:text-ink" />
                </span>
                <span className="num mt-6 block text-[2.25rem] sm:text-[2.75rem]" dir="ltr">
                  {formatNumber(value, "en")}
                </span>
                <span className="mt-2 block text-[0.8125rem] leading-snug text-muted">{label}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {empty && (
        <section className="container-um pt-20">
          <EmptyState title={t.home.emptyTitle} text={t.home.emptyText} />
        </section>
      )}

      {leadArticle && (
        <section className="container-um pt-24 sm:pt-32">
          <SectionHeader index={t.pillars[1].question} title={t.home.latestArticles} link={{ href: `/${locale}/articles`, label: t.common.viewAll }} />
          <div className="mt-12">
            <ArticleCard article={leadArticle} locale={locale} size="lg" />
          </div>
          {moreArticles.length > 0 && (
            <div className="mt-16 grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
              {moreArticles.slice(0, 3).map((a) => (
                <ArticleCard key={a.id} article={a} locale={locale} />
              ))}
            </div>
          )}
        </section>
      )}

      {sites.length > 0 && (
        <section className="container-um pt-24 sm:pt-32">
          <SectionHeader index={t.pillars[0].question} title={t.home.featuredSites} text={t.home.featuredSitesText} link={{ href: `/${locale}/map`, label: t.common.viewAll }} />
          <div className="mt-12 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
            {sites.slice(0, 4).map((s) => (
              <SiteCard key={s.id} site={s} locale={locale} />
            ))}
          </div>
        </section>
      )}

      {publications.length > 0 && (
        <section className="container-um pt-24 sm:pt-32">
          <SectionHeader index={t.pillars[2].question} title={t.nav.publications} link={{ href: `/${locale}/publications`, label: t.common.viewAll }} />
          <div className="mt-12 grid grid-cols-2 gap-x-5 gap-y-14 sm:gap-x-8 md:grid-cols-4">
            {publications.slice(0, 4).map((p) => (
              <PublicationCard key={p.id} pub={p} locale={locale} />
            ))}
          </div>
        </section>
      )}

      {projects.length > 0 && (
        <section className="container-um pt-24 sm:pt-32">
          <SectionHeader index={t.pillars[3].question} title={t.nav.projects} link={{ href: `/${locale}/projects`, label: t.common.viewAll }} />
          <div className="mt-12 grid gap-x-8 gap-y-14 md:grid-cols-2">
            {projects.slice(0, 2).map((p) => (
              <ProjectCard key={p.id} project={p} locale={locale} />
            ))}
          </div>
        </section>
      )}

      {/* About, on black */}
      <section className="pt-24 sm:pt-32">
        <div className="relative overflow-hidden bg-ink text-paper">
          <div className="container-um relative grid gap-12 py-20 sm:py-28 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <p className="eyebrow flex items-center gap-2.5 text-paper/50">
                <span className="size-1.5 rounded-full bg-red" aria-hidden />
                {t.home.aboutKicker}
              </p>
              <h2 className="display mt-6 text-[2.25rem] sm:text-[3.25rem]">{t.home.aboutTitle}</h2>
              <span className="accent-rule mt-6" />
              <p className="mt-6 max-w-md text-[1.0625rem] leading-relaxed text-paper/70">{t.home.aboutText}</p>
              <Link href={`/${locale}/about`} className="btn btn-ghost-light group mt-9">
                {t.home.aboutCta} <ArrowIcon size={16} className="arrow" />
              </Link>
            </div>
            <ol className="grid gap-px self-end overflow-hidden rounded-md border border-paper/10 bg-paper/10 sm:grid-cols-2 lg:col-span-7">
              {t.about.methodSteps.map((s, i) => (
                <li key={s.title} className="bg-ink p-6 sm:p-8">
                  <p className="num text-[1.75rem] text-red" dir="ltr">
                    0{i + 1}
                  </p>
                  <p className="display mt-4 text-[1.5rem]">{s.title}</p>
                  <p className="mt-2 text-[0.9375rem] leading-relaxed text-paper/60">{s.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>
    </>
  );
}

