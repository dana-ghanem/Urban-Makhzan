import Link from "next/link";
import type { Article, Locale } from "@/types/content";
import { formatDate, getDictionary, tr } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import Photo from "@/components/ui/Photo";

export default function ArticleCard({ article, locale, size = "md", className }: { article: Article; locale: Locale; size?: "md" | "lg"; className?: string }) {
  const t = getDictionary(locale);
  const lg = size === "lg";
  return (
    <article className={cn("group relative flex flex-col", className)}>
      <Photo
        media={article.cover}
        locale={locale}
        aspect={lg ? "aspect-[16/10]" : "aspect-[4/3]"}
        sizes={lg ? "(min-width: 1024px) 60vw, 100vw" : "(min-width: 1024px) 30vw, (min-width: 640px) 50vw, 100vw"}
        className="img-zoom"
      />
      <p className="mt-4 flex flex-wrap items-center gap-x-2 text-sm text-muted">
        <span>{t.labels.category[article.category] ?? article.category}</span>
        {article.published_at && (
          <>
            <span aria-hidden>·</span>
            <time dateTime={article.published_at}>{formatDate(article.published_at, locale)}</time>
          </>
        )}
      </p>
      <h3 className={cn("mt-1.5 font-medium leading-snug tracking-tight", lg ? "text-[1.75rem] sm:text-[2.25rem]" : "text-[1.25rem]")}>
        <Link href={`/${locale}/articles/${article.slug}`} className="link-underline after:absolute after:inset-0">
          {tr(article.title, locale)}
        </Link>
      </h3>
      {tr(article.excerpt, locale) && <p className={cn("mt-2 line-clamp-3 leading-relaxed text-muted", lg ? "max-w-2xl text-[1.0625rem]" : "text-[0.9375rem]")}>{tr(article.excerpt, locale)}</p>}
    </article>
  );
}
