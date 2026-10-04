import Link from "next/link";
import type { Article, Block, L10n, Locale, Media } from "@/types/content";
import type { Related } from "@/lib/content/repository";
import type { MapSite } from "@/lib/map/types";
import { formatDate, getDictionary, tr } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import Photo from "@/components/ui/Photo";
import Gallery from "@/components/ui/Gallery";
import RelatedContent from "@/components/ui/RelatedContent";
import MapPreview from "@/components/map/MapPreview";
import SpreadToggle from "@/components/articles/SpreadToggle";
import { ArrowIcon, MapIcon } from "@/components/ui/Icons";
import en from "@/lib/i18n/en";
import MapModalButton from "@/components/map/MapModalButton";
import { toMapTag } from "@/lib/map/data-client";
import ar from "@/lib/i18n/ar";

export type ArticleViewProps = {
  locale: Locale;
  article: Article;
  /** Media placed in the body, by id */
  bodyMedia: Record<string, Media>;
  gallery: Media[];
  related: Related;
  mapSites: MapSite[];
};

/** Page margins, like a document's margins. */
export const PAGE_PAD = "px-6 sm:px-12 lg:px-14";
const dict = (lang: Locale) => (lang === "en" ? en : ar);

/** One row across the two pages: the English text on the left page, the Arabic on the right. */
function Row({ value, render, className }: { value: L10n; render: (text: string, lang: Locale) => React.ReactNode; className?: string }) {
  return (
    <div className={cn("grid lg:grid-cols-2 lg:gap-x-6", className)}>
      {(["en", "ar"] as const).map((lang) => (
        <div key={lang} lang={lang} dir={lang === "ar" ? "rtl" : "ltr"} className={cn(`page-${lang} min-w-0`, PAGE_PAD)}>
          {value[lang].trim() ? render(value[lang], lang) : <p className="text-sm italic text-faint">{dict(lang).common.translationPending}</p>}
        </div>
      ))}
    </div>
  );
}

/**
 * The article as visitors see it: two pages side by side, English on the left
 * and Arabic on the right, like a word processor's two-page view. Used by the
 * public page and by the admin preview, so both always look the same.
 */
export default function ArticleView({ locale, article, bodyMedia, gallery, related, mapSites }: ArticleViewProps) {
  const t = getDictionary(locale);
  return (
    <article>
      <div className="container-um pt-8 sm:pt-12">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link href={`/${locale}/articles`} className="eyebrow group inline-flex items-center gap-2 text-faint hover:text-ink">
            <ArrowIcon size={14} className="arrow rotate-180" /> {t.articles.title}
          </Link>
          {article.location && (
            <MapModalButton
              locale={locale}
              label={t.common.viewOnMap}
              title={tr(article.title, locale)}
              closeLabel={t.nav.close}
              fullMapLabel={t.common.fullMap}
              tag={toMapTag("articles", article, locale) ?? undefined}
              className="!min-h-10 !py-2"
            />
          )}
        </div>
      </div>

      <div className="doc-canvas mt-6 py-6 sm:mt-8 sm:py-10 lg:py-12">
        <div className="container-um">
          <SpreadToggle initial={locale} label={t.common.readIn}>
            <div className="doc-pages mx-auto max-w-[1180px] pb-14 pt-10 sm:pb-16 sm:pt-14 lg:min-h-[52rem]">
              <Row
                value={article.title}
                render={(text, lang) => (
                  <>
                    <p className="eyebrow flex items-center gap-2.5 text-muted">
                      <span className="size-1.5 rounded-full bg-red" aria-hidden />
                      {dict(lang).labels.category[article.category] ?? article.category}
                    </p>
                    <h1 className="display mt-4 text-[2.25rem] sm:text-5xl">{text}</h1>
                    <span className="accent-rule mt-5" />
                  </>
                )}
              />
              <Row
                value={article.author}
                className="mt-5"
                render={(text, lang) => (
                  <p className="text-sm text-ink-2">
                    {dict(lang).common.by} <span className="font-semibold">{text}</span>
                    {article.published_at && <span className="text-faint"> · {formatDate(article.published_at, lang)}</span>}
                  </p>
                )}
              />
              <Row value={article.excerpt} className="mt-5" render={(text) => <p className="quote text-[1.25rem] text-muted">{text}</p>} />

              {/* The cover, unless it is already placed in the text */}
              {article.cover && !article.body.some((b) => b.type === "image" && b.media_id === article.cover!.id) && <FigureRow media={article.cover} className="mt-10" preload />}

              <div className="mt-8 space-y-5">
                {article.body.map((block, i) => (
                  <BodyBlock key={i} block={block} media={block.type === "image" ? bodyMedia[block.media_id] : undefined} />
                ))}
              </div>
            </div>
          </SpreadToggle>
        </div>
      </div>

      {article.keywords.length > 0 && (
        <div className="container-um flex flex-wrap items-center gap-2 py-8">
          <span className="eyebrow me-2 text-muted">{t.common.keywords}</span>
          {article.keywords.map((k) => (
            <Link key={k} href={`/${locale}/articles?keyword=${encodeURIComponent(k)}`} className="chip transition-colors hover:border-ink hover:bg-ink hover:text-paper">
              # {k}
            </Link>
          ))}
        </div>
      )}

      {(mapSites.length > 0 || gallery.length > 0) && (
        <section className="border-t hairline bg-paper-2">
          <div className="container-um grid gap-12 py-14 lg:grid-cols-2">
            {mapSites.length > 0 && (
              <div>
                <h2 className="eyebrow border-b hairline pb-3 text-muted">{t.articles.inThisArticle}</h2>
                <div className="relative mt-5 h-80 border hairline">
                  <MapPreview locale={locale} sites={mapSites} focusId={mapSites.length === 1 ? mapSites[0].id : undefined} />
                </div>
                <ul className="mt-4 flex flex-wrap gap-2">
                  {mapSites.map((s) => (
                    <li key={s.id}>
                      <Link href={`/${locale}/map?site=${s.slug}`} className="btn btn-outline !px-3 !py-2">
                        <MapIcon size={15} /> {s.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {gallery.length > 0 && (
              <div>
                <h2 className="eyebrow mb-5 border-b hairline pb-3 text-muted">{t.common.gallery}</h2>
                <Gallery items={gallery} locale={locale} labels={{ close: t.nav.close, previous: t.common.previous, next: t.common.next }} />
              </div>
            )}
          </div>
        </section>
      )}

      <RelatedContent locale={locale} related={related} show={["articles", "publications", "projects", "sites"]} />
    </article>
  );
}

function BodyBlock({ block, media }: { block: Block; media?: Media }) {
  if (block.type === "image") return media ? <FigureRow media={media} className="py-3" /> : null;
  const value = { en: block.en, ar: block.ar };
  if (block.type === "h2") return <Row value={value} className="pt-5" render={(text) => <h2 className="display text-[1.75rem] sm:text-3xl">{text}</h2>} />;
  if (block.type === "quote")
    return (
      <Row
        value={value}
        className="py-3"
        render={(text, lang) => (
          <blockquote className="quote border-s-2 border-red ps-5 text-[1.375rem] text-ink-2 sm:text-2xl">{lang === "ar" ? `«${text}»` : `“${text}”`}</blockquote>
        )}
      />
    );
  return (
    <Row
      value={value}
      render={(text) => (
        <div className="prose-um">
          {text.split(/\n{2,}/).map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </div>
      )}
    />
  );
}

/** A photo or video uploaded once and shown on both pages, each with its caption in that page's language. */
function FigureRow({ media, className, preload }: { media: Media; className?: string; preload?: boolean }) {
  return (
    <div className={cn("grid lg:grid-cols-2 lg:gap-x-6", className)}>
      {(["en", "ar"] as const).map((lang) => (
        <figure key={lang} lang={lang} dir={lang === "ar" ? "rtl" : "ltr"} className={cn(`page-${lang} min-w-0`, PAGE_PAD)}>
          {media.type === "video" ? (
            <video src={media.url} controls playsInline preload="metadata" className="w-full bg-ink" />
          ) : (
            <Photo media={media} locale={lang} sizes="(min-width: 1024px) 540px, 100vw" aspect="aspect-[4/3]" preload={preload && lang === "en"} />
          )}
          {(media.caption[lang] || media.credit) && (
            <figcaption className="mt-2 text-[0.8125rem] text-muted">
              {media.caption[lang]}
              {media.credit && <span className="ms-2 text-xs text-faint">© {media.credit}</span>}
            </figcaption>
          )}
        </figure>
      ))}
    </div>
  );
}
