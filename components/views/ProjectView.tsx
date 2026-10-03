import Link from "next/link";
import { getDictionary, has, tr } from "@/lib/i18n";
import type { MapSite } from "@/lib/map/types";
import Photo from "@/components/ui/Photo";
import Gallery from "@/components/ui/Gallery";
import RelatedContent from "@/components/ui/RelatedContent";
import MapPreview from "@/components/map/MapPreview";
import { ArrowIcon, PinIcon } from "@/components/ui/Icons";
import type { Locale, Media, Project } from "@/types/content";
import MapModalButton from "@/components/map/MapModalButton";
import { toMapTag } from "@/lib/map/data-client";
import type { Related } from "@/lib/content/repository";

/** The project page as visitors see it (public page and admin preview). */
export default function ProjectView({ locale, project, media, related, mapSites }: { locale: Locale; project: Project; media: Media[]; related: Related; mapSites: MapSite[] }) {
  const t = getDictionary(locale);
  const photos = media.filter((m) => (m.type === "photo" || m.type === "video") && m.id !== project.cover?.id);
  const drawings = media.filter((m) => m.type === "drawing");
  const labels = { close: t.nav.close, previous: t.common.previous, next: t.common.next };

  const text = (value: typeof project.context) =>
    tr(value, locale)
      .split(/\n{2,}/)
      .map((p, i) => <p key={i}>{p}</p>);

  return (
    <article>
      <header className="container-um pb-8 pt-8 sm:pt-12">
        <Link href={`/${locale}/projects`} className="eyebrow group inline-flex items-center gap-2 text-faint hover:text-ink">
          <ArrowIcon size={14} className="arrow rotate-180" /> {t.projects.title}
        </Link>
        <h1 className="display mt-6 max-w-4xl text-[2.6rem] sm:text-6xl lg:text-7xl">{tr(project.title, locale)}</h1>
        <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-muted">
          {tr(project.location_text, locale) && (
            <span className="inline-flex items-center gap-1.5">
              <PinIcon size={16} /> {tr(project.location_text, locale)}
            </span>
          )}
          {project.years && <span dir="ltr">{project.years}</span>}
          {tr(project.phase, locale) && <span className="chip">{tr(project.phase, locale)}</span>}
          {project.location && (
            <MapModalButton
              locale={locale}
              label={t.common.viewOnMap}
              title={tr(project.title, locale)}
              closeLabel={t.nav.close}
              fullMapLabel={t.common.fullMap}
              tag={toMapTag("projects", project, locale) ?? undefined}
              className="!min-h-10 !py-2"
            />
          )}
        </div>
      </header>

      {project.cover && (
        <div className="container-um">
          <Photo media={project.cover} locale={locale} sizes="(min-width: 1320px) 1240px, 100vw" aspect="aspect-[4/3] sm:aspect-[16/8]" preload caption />
        </div>
      )}

      <div className="container-um grid gap-12 py-12 sm:py-16 lg:grid-cols-12 lg:gap-14">
        <div className="min-w-0 space-y-12 lg:col-span-8">
          {has(project.summary) && <p className="font-serif text-2xl leading-snug text-ink-2 sm:text-[1.75rem]">{tr(project.summary, locale)}</p>}
          {has(project.context) && (
            <section>
              <h2 className="eyebrow border-b hairline pb-3 text-muted">{t.projects.context}</h2>
              <div className="prose-um mt-5">{text(project.context)}</div>
            </section>
          )}
          {has(project.concept) && (
            <section>
              <h2 className="eyebrow border-b hairline pb-3 text-muted">{t.projects.concept}</h2>
              <div className="prose-um mt-5">{text(project.concept)}</div>
            </section>
          )}
          {drawings.length > 0 && (
            <section>
              <h2 className="eyebrow mb-5 border-b hairline pb-3 text-muted">{t.projects.drawings}</h2>
              <Gallery items={drawings} locale={locale} labels={labels} />
            </section>
          )}
          {photos.length > 0 && (
            <section>
              <h2 className="eyebrow mb-5 border-b hairline pb-3 text-muted">{t.projects.photos}</h2>
              <Gallery items={photos} locale={locale} labels={labels} />
            </section>
          )}
        </div>

        <aside className="space-y-10 lg:col-span-4">
          {project.team.length > 0 && (
            <section>
              <h2 className="eyebrow border-b hairline pb-3 text-muted">{t.projects.team}</h2>
              <ul className="divide-y divide-line">
                {project.team.map((m, i) => (
                  <li key={i} className="py-3">
                    <p className="font-serif text-lg">{tr(m.name, locale)}</p>
                    {tr(m.role, locale) && <p className="text-sm text-muted">{tr(m.role, locale)}</p>}
                  </li>
                ))}
              </ul>
            </section>
          )}
          {mapSites.length > 0 && (
            <section>
              <h2 className="eyebrow border-b hairline pb-3 text-muted">{t.common.location}</h2>
              <div className="relative mt-4 h-64 border hairline">
                <MapPreview locale={locale} sites={mapSites} focusId={mapSites.length === 1 ? mapSites[0].id : undefined} />
              </div>
              <MapModalButton locale={locale} label={t.common.viewOnMap} title={mapSites[0].name} closeLabel={t.nav.close} fullMapLabel={t.common.fullMap} site={mapSites[0]} className="mt-3 w-full justify-center" />
            </section>
          )}
        </aside>
      </div>

      {related.sites.length + related.publications.length + related.articles.length > 0 && (
        <section className="bg-paper-2">
          <div className="container-um py-14">
            <RelatedContent locale={locale} related={related} show={["sites", "publications", "articles"]} />
          </div>
        </section>
      )}
    </article>
  );
}
