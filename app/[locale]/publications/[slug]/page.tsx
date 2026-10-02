import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { isLocale } from "@/lib/i18n/config";
import { formatDate, getDictionary, has, tr } from "@/lib/i18n";
import { getPublication, getRelated } from "@/lib/content/repository";
import PublicationCover from "@/components/cards/PublicationCover";
import RelatedContent from "@/components/ui/RelatedContent";
import { ArrowIcon, DownloadIcon } from "@/components/ui/Icons";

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
  const t = getDictionary(locale);
  const related = await getRelated("publications", pub.id);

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
          <div className="bg-paper-2 px-[14%] py-[12%] md:sticky md:top-[calc(var(--header-h)+24px)]">
            <PublicationCover pub={pub} locale={locale} sizes="(min-width: 768px) 30vw, 80vw" className="text-[clamp(1rem,2.4vw,1.5rem)]" />
          </div>
        </div>

        <div className="min-w-0">
          {tr(pub.kind, locale) && <p className="eyebrow text-olive">{tr(pub.kind, locale)}</p>}
          <h1 className="display mt-3 text-[2.4rem] sm:text-5xl lg:text-6xl">{tr(pub.title, locale)}</h1>
          {tr(pub.subtitle, locale) && <p className="mt-4 text-lg text-muted sm:text-xl">{tr(pub.subtitle, locale)}</p>}

          <div className="mt-8">
            {pub.pdf ? (
              <a href={pub.pdf.url} target="_blank" rel="noreferrer" download className="btn btn-dark w-full justify-center xs:w-auto">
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
                  <dt className="text-faint">{k}</dt>
                  <dd className="text-ink-2">{v}</dd>
                </div>
              ))}
            </dl>
          )}

          {has(pub.abstract) && (
            <section className="mt-12">
              <h2 className="display text-[1.75rem] sm:text-3xl">{t.publications.abstract}</h2>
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

      {related.sites.length + related.projects.length + related.articles.length > 0 && (
        <section className="bg-paper-2">
          <div className="container-um py-14">
            <RelatedContent locale={locale} related={related} show={["sites", "projects", "articles"]} />
          </div>
        </section>
      )}
    </article>
  );
}
