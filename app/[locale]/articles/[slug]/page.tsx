import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Block, L10n, Locale, Media } from "@/types/content";
import { isLocale } from "@/lib/i18n/config";
import { formatDate, getDictionary, tr } from "@/lib/i18n";
import { getArticle, getAttachedMedia, getMediaByIds, getRelated } from "@/lib/content/repository";
import { toMapSite } from "@/lib/map/data";
import type { MapSite } from "@/lib/map/types";
import { cn } from "@/lib/utils";
import Photo from "@/components/ui/Photo";
import Gallery from "@/components/ui/Gallery";
import RelatedContent from "@/components/ui/RelatedContent";
import MapPreview from "@/components/map/MapPreview";
import SpreadToggle from "@/components/articles/SpreadToggle";
import { ArrowIcon, MapIcon } from "@/components/ui/Icons";
import en from "@/lib/i18n/en";
import ar from "@/lib/i18n/ar";

export async function generateMetadata({ params }: PageProps<"/[locale]/articles/[slug]">): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!isLocale(locale)) return {};
  const a = await getArticle(slug);
  return a ? { title: tr(a.title, locale), description: tr(a.excerpt, locale) } : {};
}

const pageClass = {
  en: "page-en min-w-0 lg:pe-12 xl:pe-16",
  ar: "page-ar min-w-0 lg:ps-12 xl:ps-16",
};

/** One row of the spread: the English page cell and the Arabic page cell, side by side. */
function Row({ value, render, className }: { value: L10n; render: (text: string, lang: Locale) => React.ReactNode; className?: string }) {
  return (
    <div className={cn("grid lg:grid-cols-2", className)}>
      {(["en", "ar"] as const).map((lang) => (
        <div key={lang} lang={lang} dir={lang === "ar" ? "rtl" : "ltr"} className={pageClass[lang]}>
          {value[lang].trim() ? render(value[lang], lang) : <p className="text-sm italic text-faint">{(lang === "en" ? en : ar).common.translationPending}</p>}
        </div>
      ))}
    </div>
  );
}

export default async function ArticlePage({ params }: PageProps<"/[locale]/articles/[slug]">) {
  const { locale, slug } = await params;
  if (!isLocale(locale)) notFound();
  const article = await getArticle(slug);
  if (!article) notFound();
  const t = getDictionary(locale);

  const bodyMediaIds = article.body.flatMap((b) => (b.type === "image" ? [b.media_id] : []));
  const [bodyMedia, attached, related] = await Promise.all([getMediaByIds(bodyMediaIds), getAttachedMedia("articles", article.id), getRelated("articles", article.id)]);
  const gallery = attached.filter((m) => !bodyMediaIds.includes(m.id) && m.id !== article.cover?.id);
  const mapSites = related.sites.map((s) => toMapSite(s, locale)).filter((s): s is MapSite => s !== null);

  return (
    <article>
      <div className="container-um pt-8 sm:pt-12">
        <Link href={`/${locale}/articles`} className="eyebrow group inline-flex items-center gap-2 text-faint hover:text-ink">
          <ArrowIcon size={14} className="arrow rotate-180" /> {t.articles.title}
        </Link>
      </div>

      <SpreadToggleWrapper locale={locale} label={t.common.readIn}>
        {/* Title spread */}
        <Row
          value={article.title}
          className="pt-6 sm:pt-10"
          render={(text, lang) => (
            <>
              <p className="eyebrow text-olive">{(lang === "en" ? en : ar).labels.category[article.category] ?? article.category}</p>
              <h1 className="display mt-4 text-[2.4rem] sm:text-5xl xl:text-6xl">{text}</h1>
            </>
          )}
        />
        <Row value={article.excerpt} className="mt-5" render={(text) => <p className="max-w-xl text-lg leading-relaxed text-muted">{text}</p>} />
        <Row
          value={article.author}
          className="mt-6 border-b hairline pb-8"
          render={(text, lang) => (
            <p className="text-sm text-ink-2">
              {(lang === "en" ? en : ar).common.by} <span className="font-semibold">{text}</span>
              {article.published_at && <span className="text-faint"> · {formatDate(article.published_at, lang)}</span>}
            </p>
          )}
        />

        {article.cover && (
          <div className="relative z-10 my-10">
            <SharedFigure media={article.cover} sizes="(min-width: 1320px) 1240px, 100vw" aspect="aspect-[4/3] sm:aspect-[16/8]" preload />
          </div>
        )}

        {/* Body: text blocks pair both languages; images are shared by both pages */}
        <div className="space-y-6 pb-16">
          {article.body.map((block, i) => (
            <BodyBlock key={i} block={block} media={block.type === "image" ? bodyMedia.get(block.media_id) : undefined} />
          ))}
        </div>
      </SpreadToggleWrapper>

      {(mapSites.length > 0 || gallery.length > 0) && (
        <section className="border-t hairline bg-paper-2">
          <div className="container-um grid gap-12 py-14 lg:grid-cols-2">
            {mapSites.length > 0 && (
              <div>
                <h2 className="eyebrow border-b border-ink pb-3 text-ink">{t.articles.inThisArticle}</h2>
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
                <h2 className="eyebrow mb-5 border-b border-ink pb-3 text-ink">{t.common.gallery}</h2>
                <Gallery items={gallery} locale={locale} labels={{ close: t.nav.close, previous: t.common.previous, next: t.common.next }} />
              </div>
            )}
          </div>
        </section>
      )}

      {related.articles.length + related.publications.length + related.projects.length > 0 && (
        <section className="container-um py-14">
          <RelatedContent locale={locale} related={related} show={["articles", "publications", "projects"]} />
        </section>
      )}
    </article>
  );
}

function SpreadToggleWrapper({ locale, label, children }: { locale: Locale; label: string; children: React.ReactNode }) {
  return (
    <div className="container-um">
      <SpreadToggle initial={locale} label={label}>
        {children}
      </SpreadToggle>
    </div>
  );
}

function BodyBlock({ block, media }: { block: Block; media?: Media }) {
  if (block.type === "image") {
    if (!media) return null;
    return (
      <div className="relative z-10 py-4">
        <SharedFigure media={media} sizes="(min-width: 1320px) 1240px, 100vw" />
      </div>
    );
  }
  const value = { en: block.en, ar: block.ar };
  if (block.type === "h2") return <Row value={value} className="pt-6" render={(text) => <h2 className="display text-[1.75rem] sm:text-3xl">{text}</h2>} />;
  if (block.type === "quote")
    return (
      <Row
        value={value}
        className="py-4"
        render={(text) => <blockquote className="border-s-2 border-sand ps-5 font-serif text-[1.375rem] leading-snug text-ink-2 sm:text-2xl">“{text}”</blockquote>}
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

/** A photo or video shared by both pages, with its caption in each language beneath its page. */
function SharedFigure({ media, sizes, aspect = "aspect-[16/9]", preload }: { media: Media; sizes: string; aspect?: string; preload?: boolean }) {
  return (
    <figure>
      {media.type === "video" ? (
        <video src={media.url} controls playsInline preload="metadata" className="w-full bg-ink" />
      ) : (
        <Photo media={media} locale="en" sizes={sizes} aspect={aspect} preload={preload} />
      )}
      {(media.caption.en || media.caption.ar || media.credit) && (
        <figcaption className="mt-2.5 grid gap-1 text-[0.8125rem] text-muted lg:grid-cols-2">
          <span className="page-en lg:pe-12" lang="en">
            {media.caption.en}
            {media.credit && <span className="ms-2 text-xs text-faint">© {media.credit}</span>}
          </span>
          <span className="page-ar lg:ps-12" lang="ar" dir="rtl">
            {media.caption.ar}
          </span>
        </figcaption>
      )}
    </figure>
  );
}
