import Link from "next/link";
import type { Condition, Locale, Project, Publication, Site } from "@/types/content";
import { formatDate, getDictionary, tr } from "@/lib/i18n";
import { DISTRICTS } from "@/lib/map/districts";
import { conditionColor } from "@/components/ui/ConditionBadge";
import Photo from "@/components/ui/Photo";
import PublicationCover from "@/components/cards/PublicationCover";
import { ArrowIcon, DownloadIcon, MapIcon } from "@/components/ui/Icons";

/** Section title with its small label and the long thin rule, as on the home page. */
function Heading({ title, text, link }: { title: string; text?: string; link?: { href: string; label: string } }) {
  return (
    <div>
      <div className="flex items-end justify-between gap-4 border-b-2 border-ink pb-3">
        <h2 className="display text-[1.75rem] sm:text-[2.25rem]">{title}</h2>
        {link && (
          <Link href={link.href} className="nav-link eyebrow shrink-0 py-1">
            {link.label}
          </Link>
        )}
      </div>
      {text && <p className="mt-3 text-sm text-muted">{text}</p>}
    </div>
  );
}

/** Lebanon's 26 districts as small drawings, north to south; each opens on the map. */
export function DistrictStrip({ locale, sites }: { locale: Locale; sites: Site[] }) {
  const t = getDictionary(locale);
  const counts = new Map<string, number>();
  for (const s of sites) counts.set(s.caza, (counts.get(s.caza) ?? 0) + 1);
  const other: Locale = locale === "en" ? "ar" : "en";

  return (
    <section className="container-um pt-20 sm:pt-28">
      <Heading title={t.home.districts} text={t.home.districtsText} />
      <ol className="no-scrollbar -mx-5 mt-6 flex snap-x gap-3 overflow-x-auto px-5 pb-2 sm:-mx-8 sm:px-8 lg:-mx-14 lg:px-14">
        {DISTRICTS.map((d, i) => {
          const n = counts.get(d.key) ?? 0;
          return (
            <li key={d.id} className="w-40 shrink-0 snap-start sm:w-44">
              <Link
                href={`/${locale}/map?at=${d.center[0]},${d.center[1]},${d.zoom}`}
                prefetch={false}
                className="card group flex h-full flex-col p-3.5 transition-colors hover:border-ink"
              >
                <span className="flex items-center justify-between text-[0.625rem] text-faint">
                  <span className="num" dir="ltr">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  {n > 0 && (
                    <span className="flex items-center gap-1 text-red">
                      <span className="size-1.5 rounded-full bg-red" aria-hidden />
                      <span dir="ltr">{n}</span> {t.home.districtPlaces}
                    </span>
                  )}
                </span>
                <svg viewBox="0 0 100 100" className="mx-auto my-2 aspect-square w-full max-w-28" aria-hidden>
                  <path d={d.d} className="fill-paper-2 stroke-ink transition-colors duration-300 group-hover:fill-red/15" strokeWidth="1.3" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
                </svg>
                <span className="mt-auto block font-serif text-[1.125rem] leading-tight">{d.name[locale]}</span>
                <span className="mt-0.5 block text-[0.8125rem] text-muted" lang={other} dir={other === "ar" ? "rtl" : "ltr"}>
                  {d.name[other]}
                </span>
                <span className="eyebrow mt-2 block !text-[0.5625rem] text-faint">{t.labels.governorate[d.governorate as keyof typeof t.labels.governorate]}</span>
              </Link>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

/** The most recently documented place, large: photograph and its record. */
export function FeaturedSite({ locale, site }: { locale: Locale; site: Site }) {
  const t = getDictionary(locale);
  const other: Locale = locale === "en" ? "ar" : "en";
  const facts: [string, string][] = (
    [
      [t.site.type, t.labels.type[site.type] ?? site.type],
      [t.site.period, site.periods.map((p) => t.labels.period[p]).join(", ")],
      [t.site.caza, tr(site.locality, locale) || site.caza],
      [t.site.condition, t.labels.condition[site.condition]],
    ] as [string, string][]
  ).filter(([, v]) => v);
  const href = `/${locale}/sites/${site.slug}`;

  return (
    <section className="container-um pt-16 sm:pt-20">
      <article className="group grid gap-8 md:grid-cols-12 md:items-center lg:gap-14">
        <Link href={href} className="relative block md:col-span-6">
          <Photo media={site.cover} locale={locale} aspect="aspect-[4/3]" sizes="(min-width: 768px) 50vw, 100vw" className="img-zoom bw rounded-[3px]" />
          <span className="absolute end-3 top-3 rounded-[3px] bg-ink px-2 py-1 font-sans text-[0.625rem] tracking-wider text-paper" dir="ltr">
            {site.um_id}
          </span>
          <span className="absolute bottom-3 start-3 flex items-center gap-1.5 rounded-full bg-paper/90 px-2.5 py-1 text-[0.6875rem] text-ink">
            <span className="size-2 rounded-full" style={{ background: conditionColor[site.condition] }} aria-hidden />
            {t.labels.condition[site.condition]}
          </span>
        </Link>
        <div className="md:col-span-6">
          <p className="eyebrow flex items-center gap-2.5 text-muted">
            <span className="size-1.5 rounded-full bg-red" aria-hidden />
            {t.home.featuredPlace}
          </p>
          <h2 className="display mt-4 text-[2.25rem] sm:text-[3rem]">
            <Link href={href} className="link-underline">
              {tr(site.name, locale)}
            </Link>
          </h2>
          {site.name[other] && site.name[other] !== site.name[locale] && (
            <p className="quote mt-1 text-[1.25rem] text-muted" lang={other} dir={other === "ar" ? "rtl" : "ltr"}>
              {site.name[other]}
            </p>
          )}
          {tr(site.summary, locale) && <p className="mt-5 max-w-lg text-[1rem] leading-relaxed text-ink-2">{tr(site.summary, locale)}</p>}
          <dl className="mt-6 grid grid-cols-2 gap-x-6 border-t hairline">
            {facts.map(([k, v]) => (
              <div key={k} className="border-b hairline py-3">
                <dt className="eyebrow !text-[0.5625rem] text-faint">{k}</dt>
                <dd className="mt-1 text-sm text-ink">{v}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-6 flex gap-2">
            <Link href={href} className="btn btn-dark group flex-1 justify-between">
              {t.home.openRecord} <ArrowIcon size={16} className="arrow" />
            </Link>
            <Link href={`/${locale}/map?site=${site.slug}`} className="btn btn-outline !px-4" aria-label={t.common.viewOnMap}>
              <MapIcon size={17} />
            </Link>
          </div>
        </div>
      </article>
    </section>
  );
}

const ORDER: Condition[] = ["good", "restored", "at-risk", "damaged", "destroyed", "unassessed"];

/** One bar showing the condition of every documented place. */
export function ConditionBar({ locale, sites }: { locale: Locale; sites: Site[] }) {
  const t = getDictionary(locale);
  const total = sites.length;
  const parts = ORDER.map((c) => ({ c, n: sites.filter((s) => s.condition === c).length })).filter((p) => p.n > 0);
  return (
    <section className="container-um pt-12 sm:pt-16">
      <div className="card p-5 sm:p-7">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="display text-[1.375rem] sm:text-[1.625rem]">{t.home.stateTitle}</h2>
          <p className="text-sm text-muted">
            {t.home.stateText} · <span dir="ltr">{total}</span>
          </p>
        </div>
        <div className="mt-5 flex h-3 overflow-hidden rounded-full bg-paper-2" role="img" aria-label={parts.map((p) => `${t.labels.condition[p.c]} ${Math.round((p.n / total) * 100)}%`).join(", ")}>
          {parts.map((p) => (
            <span key={p.c} className="h-full transition-[flex-grow] duration-700" style={{ flexGrow: p.n, background: conditionColor[p.c] }} />
          ))}
        </div>
        <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-[0.8125rem] text-ink-2">
          {parts.map((p) => (
            <li key={p.c} className="flex items-center gap-2">
              <span className="size-2.5 rounded-[2px]" style={{ background: conditionColor[p.c] }} aria-hidden />
              {t.labels.condition[p.c]}
              <span className="text-muted" dir="ltr">
                {Math.round((p.n / total) * 100)}%
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/** The latest publication as a row: the book, its title and the PDF. */
export function PublicationRow({ locale, pub }: { locale: Locale; pub: Publication }) {
  const t = getDictionary(locale);
  const href = `/${locale}/publications/${pub.slug}`;
  return (
    <section className="container-um pt-16 sm:pt-20">
      <Heading title={t.home.latestPublication} link={{ href: `/${locale}/publications`, label: t.common.viewAll }} />
      <article className="group mt-6 flex items-center gap-5 sm:gap-8">
        <Link href={href} className="w-24 shrink-0 sm:w-32">
          <PublicationCover pub={pub} locale={locale} sizes="128px" className="text-[0.6rem] sm:text-[0.75rem]" />
        </Link>
        <div className="min-w-0">
          {tr(pub.kind, locale) && <p className="eyebrow text-muted">{tr(pub.kind, locale)}</p>}
          <h3 className="display mt-2 text-[1.5rem] sm:text-[2rem]">
            <Link href={href} className="link-underline">
              {tr(pub.title, locale)}
            </Link>
          </h3>
          <p className="mt-1.5 text-sm text-muted">{[tr(pub.authors, locale), pub.published_at ? formatDate(pub.published_at, locale, "month") : "", pub.pages ? `${pub.pages} ${t.common.pages}` : ""].filter(Boolean).join(" · ")}</p>
          {pub.pdf && (
            <a href={pub.pdf.url} target="_blank" rel="noreferrer" download className="btn btn-outline mt-4 !min-h-9 !py-1.5 text-[0.8125rem]">
              <DownloadIcon size={15} /> {t.common.download}
            </a>
          )}
        </div>
      </article>
    </section>
  );
}

/** Projects as a simple list of rows. */
export function ProjectRows({ locale, projects }: { locale: Locale; projects: Project[] }) {
  const t = getDictionary(locale);
  return (
    <section className="container-um pt-16 sm:pt-20">
      <Heading title={t.nav.projects} link={{ href: `/${locale}/projects`, label: t.common.viewAll }} />
      <ul>
        {projects.map((p) => (
          <li key={p.id}>
            <Link href={`/${locale}/projects/${p.slug}`} className="group flex items-center justify-between gap-6 border-b hairline py-5">
              <span className="min-w-0">
                <span className="eyebrow block text-faint">{[tr(p.location_text, locale), p.years, tr(p.phase, locale)].filter(Boolean).join(" · ")}</span>
                <span className="link-underline mt-1.5 inline font-serif text-[1.375rem] sm:text-[1.625rem]">{tr(p.title, locale)}</span>
              </span>
              <span className="arrow-circle shrink-0">
                <ArrowIcon size={14} className="arrow" />
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
