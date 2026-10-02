import Link from "next/link";
import type { Article, Locale } from "@/types/content";
import { formatDate, getDictionary, tr } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import Photo from "@/components/ui/Photo";

export default function ArticleCard({ article, locale, size = "md", className }: { article: Article; locale: Locale; size?: "md" | "lg"; className?: string }) {
  const t = getDictionary(locale);
  return (
    <article className={cn("group relative flex flex-col", className)}>
      <Photo
        media={article.cover}
        locale={locale}
        aspect={size === "lg" ? "aspect-[16/10]" : "aspect-[4/3]"}
        sizes={size === "lg" ? "(min-width: 1024px) 60vw, 100vw" : "(min-width: 1024px) 30vw, (min-width: 640px) 50vw, 100vw"}
        className="img-zoom"
      />
      <div className="mt-4 flex flex-wrap items-center gap-3 text-xs text-muted">
        <span className="eyebrow text-olive">{t.labels.category[article.category] ?? article.category}</span>
        {article.published_at && (
          <>
            <span className="h-px w-4 bg-line-strong" />
            <time dateTime={article.published_at}>{formatDate(article.published_at, locale)}</time>
          </>
        )}
      </div>
      <h3 className={cn("display mt-2.5", size === "lg" ? "text-[1.75rem] sm:text-[2.25rem]" : "text-[1.375rem] sm:text-2xl")}>
        <Link href={`/${locale}/articles/${article.slug}`} className="link-underline after:absolute after:inset-0">
          {tr(article.title, locale)}
        </Link>
      </h3>
      {tr(article.excerpt, locale) && <p className="mt-2.5 line-clamp-3 text-[0.9375rem] leading-relaxed text-muted">{tr(article.excerpt, locale)}</p>}
      {tr(article.author, locale) && (
        <p className="mt-3 text-xs text-faint">
          {t.common.by} {tr(article.author, locale)}
        </p>
      )}
    </article>
  );
}
