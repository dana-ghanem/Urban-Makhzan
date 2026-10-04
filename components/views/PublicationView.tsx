import Link from "next/link";
import { formatDate, getDictionary, has, tr } from "@/lib/i18n";
import PublicationCover from "@/components/cards/PublicationCover";
import RelatedContent from "@/components/ui/RelatedContent";
import { ArrowIcon, DownloadIcon } from "@/components/ui/Icons";
import type { Locale, Publication } from "@/types/content";
import MapModalButton from "@/components/map/MapModalButton";
import { toMapTag } from "@/lib/map/data-client";
import type { Related } from "@/lib/content/repository";

/** The publication page as visitors see it (public page and admin preview). */
export default function PublicationView({ locale, pub, related }: { locale: Locale; pub: Publication; related: Related }) {
  const t = getDictionary(locale);

  const details: [string, string][] = (
    [
      [t.publications.authors, tr(pub.authors, locale)],
      [t.publications.date, pub.published_at ? formatDate(pub.published_at, locale, "month") : ""],
      [t.publications.type, tr(pub.kind, locale)],
      [t.publications.language, tr(pub.language, locale)],
      [t.publications.pages, pub.pages ? String(pub.pages) : ""],
    ] as [string, string][]
  ).filter(([, v]) => v);

  return (
    <article>
      <div className="container-um pt-8 sm:pt-12">
        <Link href={`/${locale}/publications`} className="eyebrow group inline-flex items-center gap-2 text-faint hover:text-ink">
          <ArrowIcon size={14} className="arrow rotate-180" /> {t.publications.title}
        </Link>
      </div>

      <div className="container-um grid gap-10 pb-16 pt-8 sm:pt-12 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-20">
        <div className="mx-auto w-full max-w-sm md:mx-0 md:max-w-none">
          <div className="card relative px-[16%] pb-[14%] pt-[12%] md:sticky md:top-[calc(var(--header-h)+24px)]">
            <PublicationCover pub={pub} locale={locale} sizes="(min-width: 768px) 30vw, 80vw" className="text-[clamp(1rem,2.4vw,1.5rem)]" />
            <span className="absolute inset-x-[8%] bottom-[7%] h-px bg-line-strong" aria-hidden />
          </div>
        </div>

        <div className="min-w-0">
          <p className="eyebrow flex items-center gap-2.5 text-muted">
            <span className="size-1.5 rounded-full bg-red" aria-hidden />
            {tr(pub.kind, locale) || t.nav.publications}
          </p>
          <h1 className="display mt-4 text-[2.4rem] sm:text-5xl lg:text-6xl">{tr(pub.title, locale)}</h1>
          <span className="accent-rule mt-6" />
          {tr(pub.subtitle, locale) && <p className="quote mt-6 text-[1.25rem] text-muted sm:text-[1.5rem]">{tr(pub.subtitle, locale)}</p>}

          <div className="mt-8 flex flex-col gap-3 xs:flex-row xs:flex-wrap">
            {pub.location && (
            <MapModalButton
              locale={locale}
              label={t.common.viewOnMap}
              title={tr(pub.title, locale)}
              closeLabel={t.nav.close}
              fullMapLabel={t.common.fullMap}
              tag={toMapTag("publications", pub, locale) ?? undefined}
              className="w-full justify-center xs:w-auto"
            />
          )}
            {pub.pdf ? (
              <a href={pub.pdf.url} target="_blank" rel="noreferrer" download className="btn btn-accent w-full justify-center xs:w-auto">
                <DownloadIcon size={16} /> {t.common.download}
              </a>
            ) : (
              <span className="btn w-full cursor-not-allowed justify-center border-line-strong text-faint xs:w-auto">{t.common.pdfUnavailable}</span>
            )}
          </div>

          {details.length > 0 && (
            <dl className="mt-10 divide-y divide-line border-y hairline text-sm">
              {details.map(([k, v]) => (
                <div key={k} className="grid grid-cols-[minmax(0,1fr)_minmax(0,2fr)] gap-4 py-3">
                  <dt className="eyebrow pt-0.5 text-faint">{k}</dt>
                  <dd className="text-ink-2">{v}</dd>
                </div>
              ))}
            </dl>
          )}

          {has(pub.abstract) && (
            <section className="mt-12">
              <h2 className="eyebrow text-muted">{t.publications.abstract}</h2>
              <span className="accent-rule mt-4 !w-6" />
              <div className="prose-um mt-5">
                {tr(pub.abstract, locale)
                  .split(/\n{2,}/)
                  .map((p, i) => (
                    <p key={i}>{p}</p>
                  ))}
              </div>
            </section>
          )}
        </div>
      </div>

      <RelatedContent locale={locale} related={related} show={["publications", "articles", "projects", "sites"]} />
    </article>
  );
}
