import Link from "next/link";
import { notFound } from "next/navigation";
import { isLocale } from "@/lib/i18n/config";
import { formatDate, getDictionary, tr } from "@/lib/i18n";
import { getArticles, getProjects, getPublications, getSites } from "@/lib/content/repository";
import { toMapSite } from "@/lib/map/data";
import type { MapSite } from "@/lib/map/types";
import Hero from "@/components/home/Hero";
import SectionHeader from "@/components/ui/SectionHeader";
import SiteCard from "@/components/cards/SiteCard";
import ArticleCard from "@/components/cards/ArticleCard";
import PublicationCover from "@/components/cards/PublicationCover";
import Photo from "@/components/ui/Photo";
import EmptyState from "@/components/ui/EmptyState";
import MapPreview from "@/components/map/MapPreview";
import { ArrowIcon, ArticleIcon, BookIcon, InfoIcon, MapIcon, ProjectIcon } from "@/components/ui/Icons";

const pillarIcons = { map: MapIcon, articles: ArticleIcon, publications: BookIcon, projects: ProjectIcon, about: InfoIcon };

export default async function HomePage({ params }: PageProps<"/[locale]">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = getDictionary(locale);

  const [sites, articles, publications, projects] = await Promise.all([getSites(), getArticles(), getPublications(), getProjects()]);
  const mapSites = sites.map((s) => toMapSite(s, locale)).filter((s): s is MapSite => s !== null);

  const slides = sites
    .filter((s) => s.cover)
    .slice(0, 3)
    .map((s) => ({ src: s.cover!.url, place: `${tr(s.name, locale)} — ${tr(s.locality, locale)}`, href: `/${locale}/sites/${s.slug}` }));

  const featuredSites = sites.slice(0, 4);
  const [leadArticle, ...moreArticles] = articles;
  const latestPub = publications[0];
  const featuredProject = projects[0];
  const periodCount = new Set(sites.flatMap((s) => s.periods)).size;
  const governorateCount = new Set(sites.map((s) => s.governorate)).size;
  const archiveEmpty = !sites.length && !articles.length && !publications.length && !projects.length;
  let n = 0;
  const idx = () => String(++n).padStart(2, "0");

  return (
    <>
      <Hero
        slides={slides}
        kicker={t.home.heroKicker}
        title={t.home.heroTitle}
        text={t.home.heroText}
        primary={{ href: `/${locale}/map`, label: t.home.exploreMap }}
        secondary={{ href: `/${locale}/projects`, label: t.home.exploreWork }}
      />

      {/* Index of the archive: Where? What? Who? */}
      <nav aria-label={t.nav.menu} className="border-b hairline bg-paper">
        <ul className="container-um grid grid-cols-2 md:grid-cols-5">
          {t.pillars.map((p, i) => {
            const Icon = pillarIcons[p.key as keyof typeof pillarIcons];
            return (
              <li key={p.key} className={i === 4 ? "col-span-2 md:col-span-1" : ""}>
                <Link
                  href={`/${locale}/${p.key}`}
                  className="group flex h-full items-start gap-3 border-b hairline py-5 pe-3 transition-colors hover:bg-paper-2 md:flex-col md:border-b-0 md:border-e md:px-5 md:py-7 md:first:ps-0 md:last:border-e-0"
                >
                  <Icon size={22} className="mt-0.5 shrink-0 text-olive" />
                  <span>
                    <span className="block font-serif text-lg leading-tight">{p.title}</span>
                    <span className="mt-1 block text-[0.8125rem] text-muted">{p.question}</span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {archiveEmpty && (
        <section className="container-um py-16 sm:py-20">
          <EmptyState title={t.home.emptyTitle} text={t.home.emptyText} />
        </section>
      )}

      {featuredSites.length > 0 && (
        <section className="container-um py-16 sm:py-20 lg:py-24">
          <SectionHeader index={idx()} title={t.home.featuredSites} text={t.home.featuredSitesText} link={{ href: `/${locale}/map`, label: t.common.viewAll }} />
          <div className="no-scrollbar -mx-4 mt-10 flex snap-x snap-mandatory scroll-px-4 gap-4 overflow-x-auto px-4 sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-6 sm:overflow-visible sm:px-0 lg:grid-cols-4">
            {featuredSites.map((s) => (
              <SiteCard key={s.id} site={s} locale={locale} className="w-[72vw] max-w-[300px] shrink-0 snap-start sm:w-auto sm:max-w-none" />
            ))}
          </div>
        </section>
      )}

      {leadArticle && (
        <section className={featuredSites.length ? "container-um pb-16 sm:pb-20 lg:pb-24" : "container-um py-16 sm:py-20 lg:py-24"}>
          <SectionHeader index={idx()} title={t.home.latestArticles} link={{ href: `/${locale}/articles`, label: t.common.viewAll }} />
          <div className="mt-10 grid gap-12 lg:grid-cols-12 lg:gap-10">
            <ArticleCard article={leadArticle} locale={locale} size="lg" className={moreArticles.length ? "lg:col-span-7" : "lg:col-span-8"} />
            {moreArticles.length > 0 && (
              <div className="grid gap-12 sm:grid-cols-2 lg:col-span-5 lg:grid-cols-1 lg:gap-0 lg:divide-y lg:divide-line">
                {moreArticles.slice(0, 3).map((a) => (
                  <article key={a.id} className="group relative grid gap-4 lg:grid-cols-[140px_1fr] lg:py-6 lg:first:pt-0">
                    <Photo media={a.cover} locale={locale} aspect="aspect-[4/3]" sizes="(min-width: 1024px) 140px, (min-width: 640px) 45vw, 100vw" className="img-zoom" />
                    <div>
                      <p className="eyebrow text-olive">{t.labels.category[a.category] ?? a.category}</p>
                      <h3 className="display mt-2 text-xl">
                        <Link href={`/${locale}/articles/${a.slug}`} className="link-underline after:absolute after:inset-0">
                          {tr(a.title, locale)}
                        </Link>
                      </h3>
                      {a.published_at && <p className="mt-2 text-xs text-faint">{formatDate(a.published_at, locale)}</p>}
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {(latestPub || featuredProject) && (
        <section className="bg-paper-2">
          <div className="container-um grid gap-16 py-16 sm:py-20 lg:grid-cols-2 lg:gap-12 lg:py-24">
            {latestPub && (
              <div>
                <SectionHeader index={idx()} title={t.home.latestPublication} link={{ href: `/${locale}/publications`, label: t.common.viewAll }} />
                <div className="mt-10 grid items-start gap-8 sm:grid-cols-[200px_1fr]">
                  <Link href={`/${locale}/publications/${latestPub.slug}`} className="mx-auto block w-48 sm:w-full">
                    <PublicationCover pub={latestPub} locale={locale} sizes="200px" className="text-[0.95rem] transition-transform duration-500 hover:-translate-y-1" />
                  </Link>
                  <div>
                    {tr(latestPub.kind, locale) && <p className="eyebrow text-olive">{tr(latestPub.kind, locale)}</p>}
                    <h3 className="display mt-2 text-[1.75rem]">
                      <Link href={`/${locale}/publications/${latestPub.slug}`} className="link-underline">
                        {tr(latestPub.title, locale)}
                      </Link>
                    </h3>
                    {tr(latestPub.subtitle, locale) && <p className="mt-2 text-sm text-muted">{tr(latestPub.subtitle, locale)}</p>}
                    <dl className="mt-5 grid grid-cols-[auto_1fr] gap-x-5 gap-y-1.5 border-t hairline pt-4 text-sm">
                      {tr(latestPub.authors, locale) && (
                        <>
                          <dt className="text-faint">{t.publications.authors}</dt>
                          <dd>{tr(latestPub.authors, locale)}</dd>
                        </>
                      )}
                      {latestPub.published_at && (
                        <>
                          <dt className="text-faint">{t.publications.date}</dt>
                          <dd>{formatDate(latestPub.published_at, locale, "month")}</dd>
                        </>
                      )}
                      {latestPub.pages && (
                        <>
                          <dt className="text-faint">{t.publications.pages}</dt>
                          <dd>{latestPub.pages}</dd>
                        </>
                      )}
                    </dl>
                    <Link href={`/${locale}/publications/${latestPub.slug}`} className="btn btn-outline group mt-6">
                      {t.common.readMore} <ArrowIcon size={16} className="arrow" />
                    </Link>
                  </div>
                </div>
              </div>
            )}
            {featuredProject && (
              <div>
                <SectionHeader index={idx()} title={t.home.featuredProject} link={{ href: `/${locale}/projects`, label: t.common.viewAll }} />
                <article className="group relative mt-10">
                  <Photo media={featuredProject.cover} locale={locale} aspect="aspect-[16/10]" sizes="(min-width: 1024px) 45vw, 100vw" className="img-zoom" />
                  <div className="mt-5 flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="display text-[1.75rem] sm:text-3xl">
                      <Link href={`/${locale}/projects/${featuredProject.slug}`} className="link-underline after:absolute after:inset-0">
                        {tr(featuredProject.title, locale)}
                      </Link>
                    </h3>
                    <span className="text-sm text-muted">
                      {tr(featuredProject.location_text, locale)} {featuredProject.years && <span dir="ltr">· {featuredProject.years}</span>}
                    </span>
                  </div>
                  {tr(featuredProject.summary, locale) && <p className="mt-3 max-w-xl text-[0.9375rem] leading-relaxed text-muted">{tr(featuredProject.summary, locale)}</p>}
                </article>
              </div>
            )}
          </div>
        </section>
      )}

      {/* Map preview — the map itself is live OpenStreetMap data */}
      <section className="bg-ink text-paper">
        <div className="container-um grid items-center gap-10 py-16 sm:py-20 lg:grid-cols-[5fr_7fr] lg:gap-16 lg:py-24">
          <div>
            <SectionHeader index={idx()} title={t.home.mapTitle} text={t.home.mapText} dark />
            {sites.length > 0 && (
              <dl className="mt-10 grid grid-cols-3 gap-4 border-t border-paper/15 pt-6">
                {[
                  [sites.length, t.home.mapStats.sites],
                  [governorateCount, t.home.mapStats.governorates],
                  [periodCount, t.home.mapStats.periods],
                ].map(([value, label]) => (
                  <div key={String(label)}>
                    <dt className="sr-only">{label}</dt>
                    <dd>
                      <span className="display block text-4xl sm:text-5xl">{value}</span>
                      <span className="mt-1 block text-xs text-paper/60">{label}</span>
                    </dd>
                  </div>
                ))}
              </dl>
            )}
            <Link href={`/${locale}/map`} className="btn btn-light group mt-10">
              {t.home.openMap} <ArrowIcon size={16} className="arrow" />
            </Link>
          </div>
          <div className="relative h-[420px] overflow-hidden border border-paper/15 sm:h-[520px]">
            <MapPreview locale={locale} sites={mapSites} />
          </div>
        </div>
      </section>

      {/* About */}
      <section className="container-um py-16 sm:py-20 lg:py-28">
        <div className="max-w-3xl">
          <p className="eyebrow text-olive">{t.home.aboutKicker}</p>
          <h2 className="display mt-4 text-[2.25rem] sm:text-5xl">{t.home.aboutTitle}</h2>
          <p className="mt-6 max-w-2xl text-base leading-relaxed text-muted sm:text-lg">{t.home.aboutText}</p>
          <blockquote className="mt-8 border-s-2 border-sand ps-5 font-serif text-xl leading-snug text-ink-2 sm:text-2xl">“{t.home.quote}”</blockquote>
          <Link href={`/${locale}/about`} className="btn btn-dark group mt-10">
            {t.home.aboutCta} <ArrowIcon size={16} className="arrow" />
          </Link>
        </div>
      </section>
    </>
  );
}
