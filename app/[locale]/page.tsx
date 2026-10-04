import Link from "next/link";
import { notFound } from "next/navigation";
import { isLocale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n";
import { getArticles, getProjects, getPublications, getSites } from "@/lib/content/repository";
import EmptyState from "@/components/ui/EmptyState";
import ArticleCard from "@/components/cards/ArticleCard";
import PuzzleMap from "@/components/map/PuzzleMap";
import SuggestPlace from "@/components/home/SuggestPlace";
import { ConditionBar, DistrictStrip, FeaturedSite, ProjectRows, PublicationRow } from "@/components/home/HomeSections";
import { ArrowIcon } from "@/components/ui/Icons";

export default async function HomePage({ params }: PageProps<"/[locale]">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = getDictionary(locale);

  const [sites, articles, publications, projects] = await Promise.all([getSites(), getArticles(), getPublications(), getProjects()]);
  const empty = !sites.length && !articles.length && !publications.length && !projects.length;

  return (
    <>
      {/* Opening: headline and the puzzle map, side by side on every screen */}
      <section className="container-um grid grid-cols-[minmax(0,1fr)_minmax(0,40%)] items-start gap-x-4 pb-14 pt-6 sm:gap-x-8 sm:pt-10 lg:grid-cols-12 lg:gap-x-12 lg:pb-16 lg:pt-12">
        <p className="eyebrow col-span-2 flex items-center gap-2.5 text-muted lg:col-span-7">
          <span className="size-1.5 shrink-0 rounded-full bg-red" aria-hidden />
          {t.home.heroKicker}
        </p>
        <div className="col-start-1 mt-5 sm:mt-6 lg:col-span-7">
          <h1 className="display text-[1.9rem] leading-[1.1] xs:text-[2.25rem] sm:text-[4rem] lg:text-[5.5rem]">
            {t.home.heroParts.map((p, i) =>
              p.s === "country" ? (
                <span key={i} className="flag-text">
                  {p.t}
                </span>
              ) : p.s === "accent" ? (
                <em key={i} className="text-ink">
                  {p.t}
                </em>
              ) : (
                <span key={i}>{p.t}</span>
              ),
            )}
          </h1>
          <span className="accent-rule mt-6 sm:mt-8" />
        </div>
        {/* Lebanon as a puzzle: the pieces come together when the page opens */}
        <Link
          href={`/${locale}/map`}
          className="card group relative col-start-2 row-start-2 mt-5 block overflow-hidden p-1.5 transition-colors hover:border-line-strong sm:mt-6 sm:p-4 lg:col-span-5 lg:col-start-8 lg:row-span-3 lg:row-start-1 lg:mt-0 lg:w-full lg:max-w-[480px] lg:self-center lg:justify-self-end lg:p-5"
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
        <div className="col-span-2 lg:col-span-7">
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

      {/* Visitors point the team to places that should be documented */}
      <SuggestPlace locale={locale} />

      {/* Lebanon's districts, north to south */}
      <DistrictStrip locale={locale} sites={sites} />

      {empty && (
        <section className="container-um pt-16">
          <EmptyState title={t.home.emptyTitle} text={t.home.emptyText} />
        </section>
      )}

      {/* The latest documented place and the condition of everything documented */}
      {sites[0] && <FeaturedSite locale={locale} site={sites[0]} />}
      {sites.length > 0 && <ConditionBar locale={locale} sites={sites} />}

      {articles.length > 0 && (
        <section className="container-um pt-16 sm:pt-20">
          <div className="flex items-end justify-between gap-4 border-b-2 border-ink pb-3">
            <h2 className="display text-[1.75rem] sm:text-[2.25rem]">{t.nav.articles}</h2>
            <Link href={`/${locale}/articles`} className="nav-link eyebrow shrink-0 py-1">
              {t.common.viewAll}
            </Link>
          </div>
          <div className="mt-8 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            {articles.slice(0, 3).map((a) => (
              <ArticleCard key={a.id} article={a} locale={locale} />
            ))}
          </div>
        </section>
      )}

      {publications[0] && <PublicationRow locale={locale} pub={publications[0]} />}
      {projects.length > 0 && <ProjectRows locale={locale} projects={projects.slice(0, 3)} />}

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

