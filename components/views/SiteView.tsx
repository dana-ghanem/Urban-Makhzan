import Link from "next/link";
import type { L10n, Locale, Media, Site } from "@/types/content";
import type { Related } from "@/lib/content/repository";
import type { MapSite } from "@/lib/map/types";
import { formatDate, getDictionary, has, tr } from "@/lib/i18n";
import { cazas } from "@/lib/content/geography";
import Photo from "@/components/ui/Photo";
import Gallery from "@/components/ui/Gallery";
import ConditionBadge, { ConditionDot } from "@/components/ui/ConditionBadge";
import RelatedContent from "@/components/ui/RelatedContent";
import MapPreview from "@/components/map/MapPreview";
import MapModalButton from "@/components/map/MapModalButton";
import { ArrowIcon } from "@/components/ui/Icons";

export type SiteViewProps = {
  locale: Locale;
  site: Site;
  media: Media[];
  related: Related;
  nearby: { s: Site; d: number }[];
  mapSite: MapSite | null;
};

/** The heritage profile as visitors see it (public page and admin preview). */
export default function SiteView({ locale, site, media, related, nearby, mapSite }: SiteViewProps) {
  const t = getDictionary(locale);
  const other: Locale = locale === "en" ? "ar" : "en";

  const sections: { id: string; title: string; body: L10n; extra?: React.ReactNode }[] = [
    { id: "overview", title: t.site.tabs.overview, body: site.summary },
    { id: "history", title: t.site.tabs.history, body: site.history },
    { id: "architecture", title: t.site.tabs.architecture, body: site.architecture },
    { id: "documentation", title: t.site.tabs.documentation, body: site.documentation },
    {
      id: "condition",
      title: t.site.tabs.condition,
      body: site.condition_notes,
      extra: <ConditionBadge condition={site.condition} label={t.labels.condition[site.condition]} className="mb-4" />,
    },
  ];

  const identity: [string, React.ReactNode][] = [
    [t.site.reference, <span key="r" dir="ltr" className="font-mono text-sm">{site.um_id}</span>],
    [t.site.type, t.labels.type[site.type] ?? site.type],
    ...(site.periods.length ? ([[t.site.period, site.periods.map((p) => t.labels.period[p] ?? p).join(" · ")]] as [string, React.ReactNode][]) : []),
    [
      t.site.condition,
      <span key="c" className="inline-flex items-center gap-2">
        <ConditionDot condition={site.condition} />
        {t.labels.condition[site.condition]}
      </span>,
    ],
    [t.site.governorate, t.labels.governorate[site.governorate] ?? site.governorate],
    ...(site.caza ? ([[t.site.caza, cazas[site.caza] ? tr(cazas[site.caza].name, locale) : site.caza]] as [string, React.ReactNode][]) : []),
    [t.common.updated, formatDate(site.updated_at, locale)],
  ];

  return (
    <article>
      <header className="container-um pb-8 pt-8 sm:pt-12">
        <Link href={`/${locale}/map?site=${site.slug}`} className="eyebrow group inline-flex items-center gap-2 text-faint hover:text-ink">
          <ArrowIcon size={14} className="arrow rotate-180" /> {t.common.backToMap}
        </Link>
        <p className="eyebrow mt-6 text-olive">
          {t.labels.type[site.type] ?? site.type} · <span dir="ltr">{site.um_id}</span>
        </p>
        <h1 className="display mt-3 text-[2.6rem] sm:text-6xl lg:text-7xl">{tr(site.name, locale)}</h1>
        {site.name[other] && site.name[other] !== site.name[locale] && (
          <p className="mt-2 font-serif text-xl text-muted sm:text-2xl" lang={other} dir={other === "ar" ? "rtl" : "ltr"}>
            {site.name[other]}
          </p>
        )}
        <div className="mt-5 flex flex-wrap items-center gap-2">
          {tr(site.locality, locale) && <span className="me-2 text-muted">{tr(site.locality, locale)}</span>}
          <ConditionBadge condition={site.condition} label={t.labels.condition[site.condition]} />
          {site.periods.map((p) => (
            <span key={p} className="chip">
              {t.labels.period[p] ?? p}
            </span>
          ))}
        </div>
      </header>

      {site.cover && (
        <div className="container-um">
          <Photo media={site.cover} locale={locale} sizes="(min-width: 1320px) 1240px, 100vw" aspect="aspect-[4/3] sm:aspect-[16/8]" preload caption />
        </div>
      )}

      <div className="container-um grid gap-12 py-10 sm:py-14 lg:grid-cols-12 lg:gap-14">
        <div className="min-w-0 lg:col-span-8">
          {/* Section tabs — scroll horizontally on small screens */}
          <nav className="no-scrollbar sticky top-[var(--header-h)] z-20 -mx-4 flex gap-1 overflow-x-auto border-b hairline bg-paper/95 px-4 backdrop-blur sm:mx-0 sm:px-0" aria-label={t.site.identity}>
            {sections.map((s) => (
              <a key={s.id} href={`#${s.id}`} className="eyebrow shrink-0 border-b-2 border-transparent px-3 py-3.5 text-muted transition-colors first:ps-0 hover:border-ink hover:text-ink">
                {s.title}
              </a>
            ))}
          </nav>

          {sections.map((s) => (
            <section key={s.id} id={s.id} className="scroll-mt-[calc(var(--header-h)+56px)] border-b hairline py-9 last:border-0">
              <h2 className="display text-[1.75rem] sm:text-3xl">{s.title}</h2>
              <div className="mt-4">
                {s.extra}
                {has(s.body) ? (
                  <div className="prose-um max-w-2xl">
                    {tr(s.body, locale)
                      .split(/\n{2,}/)
                      .map((p, i) => (
                        <p key={i}>{p}</p>
                      ))}
                    {!s.body[locale] && <p className="text-sm text-faint">({t.common.translationPending})</p>}
                  </div>
                ) : (
                  <p className="text-muted">{t.common.notYetDocumented}</p>
                )}
              </div>
            </section>
          ))}

          {media.length > 0 && (
            <section className="py-9">
              <h2 className="display mb-6 text-[1.75rem] sm:text-3xl">{t.common.gallery}</h2>
              <Gallery items={media} locale={locale} labels={{ close: t.nav.close, previous: t.common.previous, next: t.common.next }} />
            </section>
          )}

          {site.sources.length > 0 && (
            <section className="border-t hairline py-9">
              <h2 className="eyebrow text-ink">{t.common.sources}</h2>
              <ol className="mt-4 list-decimal space-y-2 ps-5 text-sm text-muted marker:text-faint">
                {site.sources.map((src, i) => (
                  <li key={i}>
                    {src.url ? (
                      <a href={src.url} target="_blank" rel="noreferrer" className="link-underline text-ink-2">
                        {src.label || src.url}
                      </a>
                    ) : (
                      src.label
                    )}
                  </li>
                ))}
              </ol>
            </section>
          )}
        </div>

        <aside className="lg:col-span-4">
          <div className="space-y-8 lg:sticky lg:top-[calc(var(--header-h)+24px)]">
            <div className="border hairline">
              {mapSite ? (
                <>
                  <div className="relative h-64 sm:h-72">
                    <MapPreview locale={locale} sites={[mapSite]} focusId={mapSite.id} />
                  </div>
                  <div className="flex items-center justify-between gap-3 border-t hairline p-3">
                    <span className="text-xs text-muted">
                      {t.site.approximate} · {t.labels.geometry[mapSite.geometry.type]}
                    </span>
                    <MapModalButton locale={locale} label={t.common.viewOnMap} title={tr(site.name, locale)} closeLabel={t.nav.close} fullMapLabel={t.common.fullMap} site={mapSite} className="shrink-0 !min-h-10 !py-2" />
                  </div>
                </>
              ) : (
                <p className="hatch p-6 text-sm text-muted">{t.site.notOnMap}</p>
              )}
            </div>

            <div>
              <h2 className="eyebrow border-b hairline pb-3 text-muted">{t.site.identity}</h2>
              <dl className="divide-y divide-line text-sm">
                {identity.map(([k, v]) => (
                  <div key={k} className="grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-4 py-2.5">
                    <dt className="text-faint">{k}</dt>
                    <dd className="text-ink-2">{v}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </aside>
      </div>

      {(related.articles.length + related.publications.length + related.projects.length + related.sites.length > 0 || nearby.length > 0) && (
        <section className="bg-paper-2">
          <div className="container-um space-y-12 py-14 sm:py-16">
            <RelatedContent locale={locale} related={related} />
            {nearby.length > 0 && (
              <div>
                <h2 className="eyebrow border-b hairline pb-3 text-muted">{t.common.nearby}</h2>
                <ul className="mt-2 grid gap-x-8 sm:grid-cols-2 lg:grid-cols-4">
                  {nearby.map(({ s, d }) => (
                    <li key={s.id}>
                      <Link href={`/${locale}/sites/${s.slug}`} className="group flex items-center gap-3 border-b hairline py-3.5">
                        <Photo media={s.cover} locale={locale} sizes="56px" aspect="aspect-square" className="w-14 shrink-0" />
                        <span className="min-w-0">
                          <span className="link-underline block truncate font-serif text-lg">{tr(s.name, locale)}</span>
                          <span className="text-xs text-muted">
                            {d < 1 ? "<1" : Math.round(d)} {t.common.km}
                          </span>
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </section>
      )}
    </article>
  );
}
