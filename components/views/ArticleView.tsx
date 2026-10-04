import Link from "next/link";
import type { Article, Block, Locale, Media } from "@/types/content";
import type { Related } from "@/lib/content/repository";
import type { MapSite } from "@/lib/map/types";
import { formatDate, getDictionary, tr } from "@/lib/i18n";
import Photo from "@/components/ui/Photo";
import RelatedContent from "@/components/ui/RelatedContent";
import MapPreview from "@/components/map/MapPreview";
import MapModalButton from "@/components/map/MapModalButton";
import { toMapTag } from "@/lib/map/data-client";
import { ArrowIcon, MapIcon } from "@/components/ui/Icons";

export type ArticleViewProps = {
  locale: Locale;
  article: Article;
  /** Media placed in the body, by id */
  bodyMedia: Record<string, Media>;
  related: Related;
  mapSites: MapSite[];
  /** Latest other articles, shown as "More articles" when nothing is related yet */
  more?: Article[];
};

/**
 * The article as visitors read it: one language at a time, like any news or
 * magazine site, with a button to read the same article in the other language.
 * (Admins write both languages side by side in the editor.) Also used by the
 * admin preview, so both always look the same.
 */
export default function ArticleView({
  locale,
  article,
  bodyMedia,
  related,
  mapSites,
  more = [],
}: ArticleViewProps) {
  const t = getDictionary(locale);
  const other: Locale = locale === "en" ? "ar" : "en";
  const otherT = getDictionary(other);
  // The other version exists when the admin wrote its title or text.
  const hasOther = Boolean(
    article.title[other].trim() ||
    article.body.some((b) => b.type !== "image" && b[other].trim()),
  );
  const coverInText = article.cover
    ? article.body.some(
        (b) => b.type === "image" && b.media_id === article.cover!.id,
      )
    : false;
  const excerpt = tr(article.excerpt, locale);

  return (
    <article>
      <div className="container-um flex flex-wrap items-center justify-between gap-3 pt-8 sm:pt-10">
        <Link
          href={`/${locale}/articles`}
          className="eyebrow group inline-flex items-center gap-2 text-faint hover:text-ink"
        >
          <ArrowIcon size={14} className="arrow rotate-180" />{" "}
          {t.articles.title}
        </Link>
        {hasOther && (
          <a
            href={`/${other}/articles/${article.slug}`}
            hrefLang={other}
            lang={other}
            className="btn btn-outline !min-h-9 !py-1.5 text-[0.875rem]"
          >
            {other === "ar" ? "اقرأ بالعربية" : "Read in English"}
          </a>
        )}
      </div>

      {/* Header */}
      <header className="container-um">
        <div className="mx-auto max-w-[760px] pt-10 sm:pt-14">
          {article.category && (
            <p className="eyebrow flex items-center gap-2.5 text-muted">
              <span className="size-1.5 rounded-full bg-red" aria-hidden />
              {t.labels.category[article.category]}
            </p>
          )}
          <h1 className="display mt-5 text-[2.25rem] sm:text-[3.25rem] lg:text-[3.75rem]">
            {tr(article.title, locale)}
          </h1>
          <span className="accent-rule mt-6" />
          {excerpt && (
            <p className="quote mt-6 text-[1.25rem] text-ink-2 sm:text-[1.5rem]">
              {excerpt}
            </p>
          )}
          <div className="mt-7 flex flex-wrap items-center justify-between gap-4 border-y hairline py-4 text-sm">
            <p className="text-ink-2">
              {tr(article.author, locale) && (
                <>
                  {t.common.by}{" "}
                  <span className="font-semibold">
                    {tr(article.author, locale)}
                  </span>
                </>
              )}
              {article.published_at && (
                <span className="text-muted">
                  {tr(article.author, locale) ? " · " : ""}
                  {formatDate(article.published_at, locale)}
                </span>
              )}
            </p>
            {article.location && (
              <MapModalButton
                locale={locale}
                label={t.common.viewOnMap}
                title={tr(article.title, locale)}
                closeLabel={t.nav.close}
                fullMapLabel={t.common.fullMap}
                tag={toMapTag("articles", article, locale) ?? undefined}
                className="!min-h-9 !py-1.5"
              />
            )}
          </div>
        </div>
      </header>

      {/* Cover, unless the admin placed it in the text */}
      {article.cover && !coverInText && (
        <div className="container-um mt-10">
          <div className="mx-auto max-w-[1000px]">
            <Photo
              media={article.cover}
              locale={locale}
              sizes="(min-width: 1100px) 1000px, 100vw"
              aspect="aspect-[16/9]"
              className="rounded-[3px]"
              preload
              caption
            />
          </div>
        </div>
      )}

      {/* Text */}
      <div className="container-um">
        <div className="mx-auto max-w-[760px] space-y-6 pb-10 pt-10">
          {article.body.map((block, i) => (
            <BodyBlock
              key={i}
              block={block}
              locale={locale}
              media={
                block.type === "image" ? bodyMedia[block.media_id] : undefined
              }
              pendingLabel={otherT.common.translationPending}
            />
          ))}
        </div>
      </div>

      {/* Keywords and the other language */}
      {(article.keywords.length > 0 || hasOther) && (
        <div className="container-um">
          <div className="mx-auto flex max-w-[760px] flex-wrap items-center justify-between gap-4 border-t hairline py-8">
            {article.keywords.length > 0 ? (
              <div className="flex flex-wrap items-center gap-2">
                <span className="eyebrow me-1 text-muted">
                  {t.common.keywords}
                </span>
                {article.keywords.map((k) => (
                  <Link
                    key={k}
                    href={`/${locale}/articles?keyword=${encodeURIComponent(k)}`}
                    className="chip transition-colors hover:border-ink hover:bg-ink hover:text-paper"
                  >
                    # {k}
                  </Link>
                ))}
              </div>
            ) : (
              <span />
            )}
            {hasOther && (
              <a
                href={`/${other}/articles/${article.slug}`}
                hrefLang={other}
                lang={other}
                className="nav-link eyebrow py-1"
              >
                {other === "ar"
                  ? "اقرأ هذا المقال بالعربية"
                  : "Read this article in English"}
              </a>
            )}
          </div>
        </div>
      )}

      {/* Places in this article */}
      {mapSites.length > 0 && (
        <section className="border-t hairline bg-paper-2/60">
          <div className="container-um py-14">
            <h2 className="eyebrow border-b hairline pb-3 text-muted">
              {t.articles.inThisArticle}
            </h2>
            <div className="relative mt-5 h-80 overflow-hidden rounded-md border hairline">
              <MapPreview
                locale={locale}
                sites={mapSites}
                focusId={mapSites.length === 1 ? mapSites[0].id : undefined}
              />
            </div>
            <ul className="mt-4 flex flex-wrap gap-2">
              {mapSites.map((s) => (
                <li key={s.id}>
                  <Link
                    href={`/${locale}/map?site=${s.slug}`}
                    className="btn btn-outline !px-3 !py-2"
                  >
                    <MapIcon size={15} /> {s.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      <RelatedContent
        locale={locale}
        related={related}
        show={["articles", "publications", "projects", "sites"]}
      />
      {related.articles.length === 0 && more.length > 0 && (
        <RelatedContent
          locale={locale}
          related={{ sites: [], articles: more, publications: [], projects: [] }}
          show={["articles"]}
          titleOverrides={{ articles: t.common.moreArticles }}
        />
      )}
    </article>
  );
}

/** One block of the article in the reader's language (falls back to the other language if not translated yet). */
function BodyBlock({
  block,
  locale,
  media,
  pendingLabel,
}: {
  block: Block;
  locale: Locale;
  media?: Media;
  pendingLabel: string;
}) {
  if (block.type === "image") {
    if (!media) return null;
    return (
      <figure className="py-4">
        {media.type === "video" ? (
          <video
            src={media.url}
            controls
            playsInline
            preload="metadata"
            className="w-full rounded-[3px] bg-ink"
          />
        ) : (
          <Photo
            media={media}
            locale={locale}
            sizes="(min-width: 800px) 760px, 100vw"
            aspect="aspect-[3/2]"
            className="rounded-[3px]"
          />
        )}
        {(tr(media.caption, locale) || media.credit) && (
          <figcaption className="mt-2.5 flex flex-wrap justify-between gap-x-4 text-[0.8125rem] text-muted">
            <span>{tr(media.caption, locale)}</span>
            {media.credit && (
              <span className="text-xs text-faint">© {media.credit}</span>
            )}
          </figcaption>
        )}
      </figure>
    );
  }
  const other: Locale = locale === "en" ? "ar" : "en";
  const own = block[locale].trim();
  const text = own || block[other].trim();
  if (!text) return null;
  // Not translated yet: show the original, marked with its own language.
  const langProps = own
    ? {}
    : { lang: other, dir: other === "ar" ? "rtl" : "ltr", title: pendingLabel };

  if (block.type === "h2") {
    return (
      <h2 className="display pt-6 text-[1.75rem] sm:text-[2rem]" {...langProps}>
        {text}
      </h2>
    );
  }
  if (block.type === "quote") {
    return (
      <blockquote
        className="quote my-4 border-s-2 border-red ps-6 text-[1.375rem] text-ink-2 sm:text-[1.625rem]"
        {...langProps}
      >
        {locale === "ar" ? `«${text}»` : `“${text}”`}
      </blockquote>
    );
  }
  return (
    <div className="prose-um" {...langProps}>
      {/* Each line break starts a new paragraph (pasted text often uses single line breaks) */}
      {text
        .split(/\n+/)
        .filter((p) => p.trim())
        .map((p, i) => (
          <p key={i}>{p}</p>
        ))}
    </div>
  );
}
